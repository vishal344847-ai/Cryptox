export type StoredUser = {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  role?: string;
  status?: string;
  kycStatus?: string;
  securitySettings?: {
    twoFactorEnabled: boolean;
    loginAlerts: boolean;
    withdrawalLock: boolean;
    withdrawalPinEnabled?: boolean;
    otpVerifiedAt?: string | null;
  };
  createdAt: string;
};

export type StoredSession = {
  token: string;
  user: StoredUser;
};

const SESSION_KEY = "pakcrypto-session";

export function saveSession(session: StoredSession) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function readSession() {
  if (typeof window === "undefined") {
    return null;
  }

  const value = window.localStorage.getItem(SESSION_KEY);

  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as StoredSession;
  } catch {
    return null;
  }
}

export function clearSession() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(SESSION_KEY);
}

export function updateStoredUser(user: StoredUser) {
  if (typeof window === "undefined") {
    return;
  }

  const session = readSession();

  if (!session) {
    return;
  }

  saveSession({
    ...session,
    user,
  });
}
