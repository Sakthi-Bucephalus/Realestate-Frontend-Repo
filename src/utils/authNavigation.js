export const USER_HAS_ACCOUNT_KEY = 'levoralead_has_account';
export const SUPERADMIN_HAS_ACCOUNT_KEY = 'levoralead_superadmin_has_account';

const PUBLIC_PATHS = [
  '/',
  '/features',
  '/how-it-works',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
  '/data-deletion',
];

export const isPublicPath = (pathname = '') => {
  const clean = String(pathname || '/').split('?')[0].split('#')[0];
  return PUBLIC_PATHS.includes(clean);
};

export const markUserHasAccount = () => {
  try {
    localStorage.setItem(USER_HAS_ACCOUNT_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
};

export const hasUserAccount = () => {
  try {
    return localStorage.getItem(USER_HAS_ACCOUNT_KEY) === 'true';
  } catch {
    return false;
  }
};

export const markSuperAdminHasAccount = () => {
  try {
    localStorage.setItem(SUPERADMIN_HAS_ACCOUNT_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
};

export const hasSuperAdminAccount = () => {
  try {
    return localStorage.getItem(SUPERADMIN_HAS_ACCOUNT_KEY) === 'true';
  } catch {
    return false;
  }
};

/**
 * Safely decode JWT payload without verifying signature (client-side scheduling only).
 */
export const decodeJwtPayload = (token) => {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

/**
 * Returns true if the token is still valid and should be silently rolled forward
 * (e.g., more than 1 day old / less than 29 days remaining on a 30-day session).
 */
export const shouldRefreshToken = (token, thresholdDaysRemaining = 20) => {
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.exp) return false;
  const nowMs = Date.now();
  const expMs = payload.exp * 1000;
  if (expMs <= nowMs) return false;
  const remainingMs = expMs - nowMs;
  return remainingMs < thresholdDaysRemaining * 24 * 60 * 60 * 1000;
};

/**
 * Determines where the Landing Page "Get Started" CTA should navigate:
 * - Already logged-in user -> /dashboard
 * - Already logged-in Super Admin -> /superadmin/dashboard
 * - Existing user who is logged out -> /login
 * - Existing Super Admin who is logged out -> /superadmin/login
 * - Brand new user -> /register
 */
export const getGetStartedTarget = ({ isAuthenticated = false, isSuperAdminAuthenticated = false } = {}) => {
  if (isAuthenticated) return '/dashboard';
  if (isSuperAdminAuthenticated) return '/superadmin/dashboard';
  if (hasUserAccount()) return '/login';
  if (hasSuperAdminAccount()) return '/superadmin/login';
  return '/register';
};
