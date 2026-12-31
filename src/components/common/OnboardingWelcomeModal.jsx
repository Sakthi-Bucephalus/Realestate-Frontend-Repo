import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import levoraIcon from '../../assets/levoralead-icon.png';
import { FacebookBrandIcon, InstagramBrandIcon } from './BrandIcons';
import { playSuccessSound } from '../../utils/notificationSound';

export const ONBOARDING_WELCOME_STORAGE_KEY = 'levoralead_onboarding_welcome_pending';
const WELCOME_SHOWN_PREFIX = 'levoralead_welcome_seen_';

const CONFETTI_COLORS = [
  '#DEC07A', // Luxury Gold Light
  '#B88A2E', // Luxury Gold
  '#F5EBD3', // Champagne Cream
  '#0F172A', // Midnight Navy
  '#1E293B', // Deep Slate
  '#10B981', // Emerald Accent
];

const ConfettiOverlay = ({ active }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationFrameId;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const isMobile = window.innerWidth < 640;
    const pieceCount = isMobile ? 75 : 130;

    const particles = Array.from({ length: pieceCount }, (_, index) => {
      const fromLeft = index % 2 === 0;
      const startX =
        index < pieceCount * 0.65
          ? fromLeft
            ? window.innerWidth * (0.1 + Math.random() * 0.25)
            : window.innerWidth * (0.65 + Math.random() * 0.25)
          : window.innerWidth * Math.random();

      return {
        x: startX,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 5.2,
        vy: 2.2 + Math.random() * 4.4,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.16,
        opacity: 0.95,
        shape: index % 4 === 0 ? 'circle' : 'rect',
      };
    });

    const startTime = performance.now();
    const durationMs = 4600;

    const render = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let hasVisible = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.vx *= 0.992;
        p.rotation += p.rotationSpeed;

        const fadeProgress = Math.max(0, (elapsed - durationMs * 0.65) / (durationMs * 0.35));
        const alpha = Math.max(0, p.opacity * (1 - fadeProgress));

        if (alpha > 0.02 && p.y < window.innerHeight + 40) {
          hasVisible = true;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
        }
      }

      if (elapsed < durationMs && hasVisible) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[1070]"
    />
  );
};

export const markOnboardingWelcomePending = (userData, extraOrgName) => {
  if (typeof window === 'undefined' || !userData) return;
  try {
    const userId = String(userData._id || userData.id || userData.email || '');
    if (!userId) return;
    localStorage.setItem(
      ONBOARDING_WELCOME_STORAGE_KEY,
      JSON.stringify({
        userId,
        email: userData.email || '',
        fullName:
          userData.fullName ||
          [userData.firstName, userData.lastName].filter(Boolean).join(' ') ||
          '',
        organizationName:
          userData.organizationName ||
          userData.organization?.name ||
          extraOrgName ||
          '',
        createdAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage errors silently
  }
};

export const clearOnboardingWelcomePending = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ONBOARDING_WELCOME_STORAGE_KEY);
  } catch {
    // Ignore storage errors silently
  }
};

export const OnboardingWelcomeModal = ({ user, canAccessLeads = true }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [welcomeMeta, setWelcomeMeta] = useState(null);

  const userIdentifier = useMemo(
    () => String(user?._id || user?.id || user?.email || ''),
    [user]
  );

  useEffect(() => {
    if (!user || !userIdentifier) return;

    try {
      const raw = localStorage.getItem(ONBOARDING_WELCOME_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      const matchesUser =
        (parsed?.userId && parsed.userId === userIdentifier) ||
        (parsed?.email && user.email && parsed.email.toLowerCase() === user.email.toLowerCase());

      // Expire stale flags older than 15 minutes
      const isFresh =
        typeof parsed?.createdAt === 'number' &&
        Date.now() - parsed.createdAt < 15 * 60 * 1000;

      const seenKey = `${WELCOME_SHOWN_PREFIX}${userIdentifier}`;
      const alreadySeen = localStorage.getItem(seenKey) === '1';

      // Always clear the one-time pending flag so subsequent logins never trigger it
      localStorage.removeItem(ONBOARDING_WELCOME_STORAGE_KEY);

      if (matchesUser && isFresh && !alreadySeen) {
        localStorage.setItem(seenKey, '1');
        setWelcomeMeta(parsed);
        setOpen(true);
        playSuccessSound({ eventId: `onboarding-welcome-${userIdentifier}` });
      }
    } catch {
      localStorage.removeItem(ONBOARDING_WELCOME_STORAGE_KEY);
    }
  }, [user, userIdentifier]);

  const displayName = useMemo(() => {
    const raw =
      welcomeMeta?.fullName ||
      user?.fullName ||
      [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
      'Partner';
    return raw.trim().split(/\s+/)[0] || 'Partner';
  }, [user, welcomeMeta]);

  const orgName =
    welcomeMeta?.organizationName ||
    user?.organizationName ||
    user?.organization?.name ||
    '';

  const handleClose = (targetPath) => {
    setOpen(false);
    if (targetPath) {
      navigate(targetPath);
    }
  };

  return (
    <>
      <ConfettiOverlay active={open} />
      <AnimatePresence>
        {open && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="levoralead-welcome-title"
            className="fixed inset-0 z-[1060] flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-full max-w-lg rounded-2xl bg-white border border-[#DEC07A]/60 shadow-[0_24px_60px_rgba(15,23,42,0.35)] overflow-hidden"
            >
              {/* Midnight Navy + Luxury Gold Header */}
              <div className="relative bg-gradient-to-br from-[#0F172A] via-[#182230] to-[#0F172A] px-6 pt-6 pb-5 text-white border-b border-[#DEC07A]/30">
                <button
                  type="button"
                  onClick={() => handleClose()}
                  aria-label="Close welcome dialog"
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X size={18} />
                </button>

                <div className="flex items-center gap-3.5 pr-8">
                  <div className="w-12 h-12 rounded-xl bg-white/10 border border-[#DEC07A]/50 p-2 flex items-center justify-center shadow-sm flex-shrink-0">
                    <img
                      src={levoraIcon}
                      alt="LevoraLead"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#B88A2E]/20 border border-[#DEC07A]/40 text-[#DEC07A] text-[10px] font-bold uppercase tracking-widest">
                      <Sparkles size={11} />
                      Onboarding Complete
                    </span>
                    <h2
                      id="levoralead-welcome-title"
                      className="text-lg sm:text-xl font-extrabold text-white mt-1.5 mb-0 leading-snug"
                    >
                      Welcome to LevoraLead, {displayName}!
                    </h2>
                    {orgName && (
                      <p className="text-xs text-[#DEC07A]/90 font-medium mt-0.5 mb-0 truncate">
                        {orgName} workspace is ready
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-5 bg-white">
                <p className="text-sm text-[#475467] leading-relaxed m-0">
                  Your real estate command center is live. Capture Meta Lead Ads automatically, convert inquiries with Instagram DM &amp; comment automation, and track every site visit and closing from one unified workspace.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-[#E8E2D5] bg-[#FCF8EF]/70 p-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#182230]">
                      <FacebookBrandIcon size={16} />
                      <span>Meta Lead Sync</span>
                    </div>
                    <p className="text-[11px] text-[#667085] mt-1 mb-0 leading-snug">
                      Instant lead capture &amp; team assignment
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E8E2D5] bg-[#FCF8EF]/70 p-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#182230]">
                      <InstagramBrandIcon size={16} />
                      <span>IG Automation</span>
                    </div>
                    <p className="text-[11px] text-[#667085] mt-1 mb-0 leading-snug">
                      Auto-reply to DMs, reels &amp; comments
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E8E2D5] bg-[#FCF8EF]/70 p-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#182230]">
                      <CheckCircle2 size={16} className="text-[#B88A2E] flex-shrink-0" />
                      <span>Deal Pipeline</span>
                    </div>
                    <p className="text-[11px] text-[#667085] mt-1 mb-0 leading-snug">
                      Site visits, follow-ups &amp; analytics
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t border-[#F0ECE1]">
                  {canAccessLeads ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleClose('/connect-meta')}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E8E2D5] bg-white hover:bg-[#FCF8EF] hover:border-[#CCA34A] text-xs font-semibold text-[#262626] transition-colors"
                      >
                        <FacebookBrandIcon size={14} />
                        Connect Meta
                      </button>
                      <button
                        type="button"
                        onClick={() => handleClose('/instagram/connect')}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E8E2D5] bg-white hover:bg-[#FCF8EF] hover:border-[#CCA34A] text-xs font-semibold text-[#262626] transition-colors"
                      >
                        <InstagramBrandIcon size={14} />
                        Connect Instagram
                      </button>
                    </div>
                  ) : (
                    <div />
                  )}

                  <button
                    type="button"
                    onClick={() => handleClose()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B88A2E] to-[#9A7120] hover:from-[#A37824] hover:to-[#876118] text-white text-xs sm:text-sm font-bold shadow-gold-sm transition-all"
                  >
                    Enter LevoraLead
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
