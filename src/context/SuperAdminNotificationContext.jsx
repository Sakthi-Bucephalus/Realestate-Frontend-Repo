import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { notification as antdNotification } from 'antd';
import superAdminApi from '../services/superAdminApi';
import { useSuperAdminAuth } from './SuperAdminAuthContext';
import {
  playNotificationSound,
  unlockAudioPlayback,
  isAudioPlaybackUnlocked,
} from '../utils/notificationSound';

const SuperAdminNotificationContext = createContext(null);

const DEFAULT_PREFS = {
  soundEnabled: true,
  paymentNotification: true,
  registrationNotification: true,
  subscriptionNotification: true,
  systemAlertNotification: true,
  volume: 0.7,
};

export const SuperAdminNotificationProvider = ({ children }) => {
  const { isAuthenticated, token } = useSuperAdminAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingPaymentsCount, setPendingPaymentsCount] = useState(0);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [soundPrefs, setSoundPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem('levoralead_sa_sound_prefs');
      return saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });

  const eventSourceRef = useRef(null);
  const lastFetchedAtRef = useRef(new Date().toISOString());
  const soundPrefsRef = useRef(soundPrefs);

  useEffect(() => {
    soundPrefsRef.current = soundPrefs;
    try {
      localStorage.setItem('levoralead_sa_sound_prefs', JSON.stringify(soundPrefs));
    } catch {
      // Ignore storage errors
    }
  }, [soundPrefs]);

  // Listen for first user interaction to unlock Web Audio API cleanly
  useEffect(() => {
    if (!isAuthenticated) return;
    const handleInteraction = async () => {
      const ok = await unlockAudioPlayback();
      if (ok) {
        setAudioUnlocked(true);
      }
    };
    window.addEventListener('pointerdown', handleInteraction, { passive: true });
    window.addEventListener('keydown', handleInteraction, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [isAuthenticated]);

  const shouldPlayForCategory = (category, prefs) => {
    if (!prefs.soundEnabled) return false;
    if (category === 'payment_request' || category === 'payment_approved' || category === 'payment_rejected') {
      return prefs.paymentNotification !== false;
    }
    if (category === 'registration' || category === 'onboarding') {
      return prefs.registrationNotification !== false;
    }
    if (category === 'subscription_expiry' || category === 'subscription_renewal') {
      return prefs.subscriptionNotification !== false;
    }
    return prefs.systemAlertNotification !== false;
  };

  const fetchPendingPaymentsCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await superAdminApi.get('/payments?status=pending&limit=1');
      if (res.data.success) {
        setPendingPaymentsCount(res.data.counts?.pending ?? 0);
      }
    } catch {
      // Ignore transient polling errors without playing failure sounds
    }
  }, [isAuthenticated]);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await superAdminApi.get('/notifications?limit=25');
      if (res.data.success) {
        setNotifications(res.data.data || []);
        setUnreadCount(res.data.unreadCount || 0);
        lastFetchedAtRef.current = new Date().toISOString();
      }
    } catch {
      // Ignore transient errors
    }
  }, [isAuthenticated]);

  const fetchMissedNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const since = encodeURIComponent(lastFetchedAtRef.current);
      const res = await superAdminApi.get(`/notifications?since=${since}&limit=25`);
      if (res.data.success) {
        const missed = res.data.data || [];
        if (missed.length > 0) {
          setNotifications((prev) => {
            const existingIds = new Set(prev.map((n) => n._id));
            const uniqueNew = missed.filter((n) => !existingIds.has(n._id));
            return [...uniqueNew, ...prev].slice(0, 50);
          });
          setUnreadCount(res.data.unreadCount || 0);
        }
        lastFetchedAtRef.current = new Date().toISOString();
      }
    } catch {
      // Ignore
    }
  }, [isAuthenticated]);

  const loadSettingsPrefs = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await superAdminApi.get('/settings');
      if (res.data.success && res.data.data?.notificationPreferences) {
        setSoundPrefs((prev) => ({
          ...prev,
          ...res.data.data.notificationPreferences,
        }));
      }
    } catch {
      // Ignore
    }
  }, [isAuthenticated]);

  // Single SSE connection with reconnect catch-up
  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      return undefined;
    }

    fetchNotifications();
    fetchPendingPaymentsCount();
    loadSettingsPrefs();

    // Gentle fallback polling for pending payment badge count (never plays sound during polling)
    const pendingPollTimer = setInterval(() => {
      fetchPendingPaymentsCount();
    }, 60000);

    const streamUrl = `${superAdminApi.defaults.baseURL}/notifications/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(streamUrl);
    eventSourceRef.current = es;

    let hasConnectedOnce = false;
    es.addEventListener('connected', () => {
      if (hasConnectedOnce) {
        fetchMissedNotifications();
      }
      hasConnectedOnce = true;
    });

    es.addEventListener('superadmin_notification', (event) => {
      try {
        const payload = JSON.parse(event.data);
        setNotifications((prev) => {
          if (prev.some((n) => n._id === payload._id)) return prev;
          return [payload, ...prev].slice(0, 50);
        });
        setUnreadCount((c) => c + 1);
        lastFetchedAtRef.current = new Date().toISOString();

        if (
          payload.category === 'payment_request' ||
          payload.category === 'payment_approved' ||
          payload.category === 'payment_rejected'
        ) {
          fetchPendingPaymentsCount();
        }

        antdNotification.info({
          message: payload.title,
          description: payload.message,
          placement: 'topRight',
          duration: 4.5,
        });

        const prefs = soundPrefsRef.current;
        if (shouldPlayForCategory(payload.category, prefs) && payload.soundType !== 'none') {
          const resolvedSound =
            payload.category === 'payment_rejected' || payload.soundType === 'alert'
              ? 'failure'
              : 'success';
          playNotificationSound({
            soundType: resolvedSound,
            volume: prefs.volume,
            eventId: payload._id,
          });
        }
      } catch {
        // Ignore malformed event
      }
    });

    return () => {
      clearInterval(pendingPollTimer);
      es.close();
      eventSourceRef.current = null;
    };
  }, [isAuthenticated, token, fetchNotifications, fetchPendingPaymentsCount, fetchMissedNotifications, loadSettingsPrefs]);

  const unlockAudio = async () => {
    const ok = await unlockAudioPlayback();
    setAudioUnlocked(ok || isAudioPlaybackUnlocked());
    return ok;
  };

  const previewSound = async (soundType = 'payment', customVolume = null) => {
    await unlockAudio();
    return playNotificationSound({
      soundType,
      volume: customVolume !== null ? customVolume : soundPrefs.volume,
      forcePreview: true,
    });
  };

  const updatePreferences = async (nextPrefs) => {
    const merged = { ...soundPrefs, ...nextPrefs };
    setSoundPrefs(merged);
    const res = await superAdminApi.put('/settings/notifications', merged);
    if (res.data.success && res.data.data) {
      setSoundPrefs((prev) => ({ ...prev, ...res.data.data }));
    }
    return res.data;
  };

  const markAsRead = async (id) => {
    const res = await superAdminApi.patch(`/notifications/${id}/read`);
    if (res.data.success) {
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount(res.data.unreadCount ?? 0);
    }
  };

  const markAllAsRead = async () => {
    const res = await superAdminApi.post('/notifications/mark-all-read');
    if (res.data.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    }
  };

  return (
    <SuperAdminNotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        pendingPaymentsCount,
        soundPrefs,
        audioUnlocked,
        unlockAudio,
        previewSound,
        updatePreferences,
        markAsRead,
        markAllAsRead,
        refreshNotifications: fetchNotifications,
        refreshPendingPaymentsCount: fetchPendingPaymentsCount,
      }}
    >
      {children}
    </SuperAdminNotificationContext.Provider>
  );
};

export const useSuperAdminNotifications = () => {
  const ctx = useContext(SuperAdminNotificationContext);
  if (!ctx) {
    throw new Error('useSuperAdminNotifications must be used inside SuperAdminNotificationProvider');
  }
  return ctx;
};
