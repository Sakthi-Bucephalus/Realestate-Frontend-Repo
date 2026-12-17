import api from './api';

export const instagramApi = {
  // Config & Accounts
  getConfig: () => api.get('/instagram/config').then((r) => r.data),
  getAccounts: (includeDisconnected = false) =>
    api
      .get('/instagram/accounts', { params: { includeDisconnected } })
      .then((r) => r.data),
  getConnectUrl: (params = {}) =>
    api.get('/instagram/connect/url', { params }).then((r) => r.data),
  completeConnectCallback: (payload) =>
    api.post('/instagram/connect/callback', payload).then((r) => r.data),
  refreshAccount: (id) =>
    api.post(`/instagram/accounts/${id}/refresh`).then((r) => r.data),
  setDefaultAccount: (id) =>
    api.post(`/instagram/accounts/${id}/default`).then((r) => r.data),
  disconnectAccount: (id) =>
    api.post(`/instagram/accounts/${id}/disconnect`).then((r) => r.data),

  // Overview Dashboard
  getOverview: (params = {}) =>
    api.get('/instagram/overview', { params }).then((r) => r.data),

  // Automations (DM, COMMENT, STORY)
  getAutomations: (params = {}) =>
    api.get('/instagram/automations', { params }).then((r) => r.data),
  getAutomationById: (id) =>
    api.get(`/instagram/automations/${id}`).then((r) => r.data),
  createAutomation: (payload) =>
    api.post('/instagram/automations', payload).then((r) => r.data),
  updateAutomation: (id, payload) =>
    api.put(`/instagram/automations/${id}`, payload).then((r) => r.data),
  toggleAutomation: (id, status) =>
    api
      .patch(`/instagram/automations/${id}/toggle`, status ? { status } : {})
      .then((r) => r.data),
  duplicateAutomation: (id) =>
    api.post(`/instagram/automations/${id}/duplicate`).then((r) => r.data),
  deleteAutomation: (id) =>
    api.delete(`/instagram/automations/${id}`).then((r) => r.data),

  // CTA Validation
  validateCtaButtons: (payload) =>
    api.post('/instagram/cta/validate', payload).then((r) => r.data),

  // Unified Inbox
  getConversations: (params = {}) =>
    api.get('/instagram/inbox/conversations', { params }).then((r) => r.data),
  getConversationThread: (id, params = {}) =>
    api.get(`/instagram/inbox/conversations/${id}`, { params }).then((r) => r.data),
  sendReply: (id, payload) =>
    api.post(`/instagram/inbox/conversations/${id}/reply`, payload).then((r) => r.data),
  updateConversationAction: (id, payload) =>
    api.patch(`/instagram/inbox/conversations/${id}/action`, payload).then((r) => r.data),
  createOrLinkLead: (id, payload) =>
    api.post(`/instagram/inbox/conversations/${id}/lead`, payload).then((r) => r.data),

  // Media, Stories, Publishing & Scheduling
  uploadMediaFile: (file, onUploadProgress) => {
    const isVideo = file.type?.startsWith('video/');
    return api
      .post('/instagram/media/upload', file, {
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'X-File-Name': encodeURIComponent(file.name || 'upload'),
        },
        timeout: isVideo ? 120000 : 30000,
        onUploadProgress,
      })
      .then((r) => r.data);
  },
  syncMedia: (payload) =>
    api.post('/instagram/media/sync', payload).then((r) => r.data),
  getStories: (accountId) =>
    api
      .get('/instagram/stories', { params: { accountId } })
      .then((r) => r.data),
  getMedia: (params = {}) =>
    api.get('/instagram/media', { params }).then((r) => r.data),
  saveMediaDraft: (payload) =>
    api.post('/instagram/media/draft', payload).then((r) => r.data),
  publishMedia: (payload) =>
    api.post('/instagram/media/publish', payload).then((r) => r.data),
  getPublishingJobs: () =>
    api.get('/instagram/media/jobs').then((r) => r.data),
  deleteMedia: (id) =>
    api.delete(`/instagram/media/${id}`).then((r) => r.data),

  // Automation History & Webhook Logs
  getHistory: (params = {}) =>
    api.get('/instagram/history', { params }).then((r) => r.data),
  getWebhookLogs: (params = {}) =>
    api.get('/instagram/webhooks/logs', { params }).then((r) => r.data),

  // Analytics
  getAnalytics: (params = {}) =>
    api.get('/instagram/analytics', { params }).then((r) => r.data),

  // Notifications
  getNotifications: (params = {}) =>
    api.get('/instagram/notifications', { params }).then((r) => r.data),
  markNotificationRead: (id) =>
    api.patch(`/instagram/notifications/${id}/read`).then((r) => r.data),
  markAllNotificationsRead: () =>
    api.post('/instagram/notifications/mark-all-read').then((r) => r.data),

  // Settings & Privacy
  getSettings: () => api.get('/instagram/settings').then((r) => r.data),
  updateSettings: (payload) =>
    api.put('/instagram/settings', payload).then((r) => r.data),
  triggerDataDeletion: (payload) =>
    api.post('/instagram/settings/data-deletion', payload).then((r) => r.data),

  // Supporting CRM Lookups
  getEmployees: () => api.get('/employees').then((r) => r.data),
  getLeads: (params = {}) => api.get('/leads', { params }).then((r) => r.data),
};

export default instagramApi;
