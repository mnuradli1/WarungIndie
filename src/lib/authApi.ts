export const AVATAR_EMOJIS = [
  '🕯️',
  '🔦',
  '👻',
  '📻',
  '📹',
  '🦉',
  '🗝️',
  '🌙',
  '☕',
  '🎭',
  '🐈‍⬛',
  '📼',
] as const;

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  displayName: string;
  avatarEmoji: string;
  createdAt: number;
}

export async function fetchMe(): Promise<{ user: AuthUser | null; cloudUpdatedAt: number | null }> {
  try {
    const res = await fetch('/api/auth/me', { cache: 'no-store' });
    const data = (await res.json()) as {
      ok?: boolean;
      user?: AuthUser | null;
      cloudUpdatedAt?: number | null;
    };
    if (data.ok) {
      return { user: data.user ?? null, cloudUpdatedAt: data.cloudUpdatedAt ?? null };
    }
  } catch {
    // offline or local vite without functions
  }
  return { user: null, cloudUpdatedAt: null };
}

export async function signupUser(payload: {
  username: string;
  email: string;
  password: string;
  displayName?: string;
  avatarEmoji?: string;
  initialSave?: string;
  website?: string;
}): Promise<{ user: AuthUser; cloudUpdatedAt: number | null } | { error: string }> {
  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      user?: AuthUser;
      cloudUpdatedAt?: number | null;
      error?: string;
    };
    if (data.ok && data.user) {
      return { user: data.user, cloudUpdatedAt: data.cloudUpdatedAt ?? null };
    }
    if (data.error) return { error: data.error };
  } catch {
    // fallback below
  }
  return { error: 'Gagal mendaftar. Periksa koneksi internet lalu coba lagi.' };
}

export async function loginUser(payload: {
  identifier: string;
  password: string;
}): Promise<
  { user: AuthUser; cloudSave: string | null; cloudUpdatedAt: number | null } | { error: string }
> {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      user?: AuthUser;
      cloudSave?: string | null;
      cloudUpdatedAt?: number | null;
      error?: string;
    };
    if (data.ok && data.user) {
      return {
        user: data.user,
        cloudSave: data.cloudSave ?? null,
        cloudUpdatedAt: data.cloudUpdatedAt ?? null,
      };
    }
    if (data.error) return { error: data.error };
  } catch {
    // fallback below
  }
  return { error: 'Gagal masuk. Periksa koneksi internet lalu coba lagi.' };
}

export async function logoutUser(): Promise<boolean> {
  try {
    const res = await fetch('/api/auth/logout', { method: 'POST' });
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateUserProfile(payload: {
  displayName?: string;
  avatarEmoji?: string;
  currentPassword?: string;
  newPassword?: string;
}): Promise<{ user: AuthUser } | { error: string }> {
  try {
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok?: boolean; user?: AuthUser; error?: string };
    if (data.ok && data.user) return { user: data.user };
    if (data.error) return { error: data.error };
  } catch {
    // fallback
  }
  return { error: 'Gagal memperbarui profil. Coba lagi sebentar.' };
}

export async function fetchCloudSave(): Promise<{
  payload: string | null;
  updatedAt: number | null;
} | null> {
  try {
    const res = await fetch('/api/auth/sync', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      payload?: string | null;
      updatedAt?: number | null;
    };
    if (data.ok) return { payload: data.payload ?? null, updatedAt: data.updatedAt ?? null };
  } catch {
    // ignore
  }
  return null;
}

export async function pushCloudSave(
  payload: string
): Promise<{ updatedAt: number } | { error: string }> {
  try {
    const res = await fetch('/api/auth/sync', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload }),
    });
    const data = (await res.json()) as { ok?: boolean; updatedAt?: number; error?: string };
    if (data.ok && typeof data.updatedAt === 'number') return { updatedAt: data.updatedAt };
    if (data.error) return { error: data.error };
  } catch {
    // fallback
  }
  return { error: 'Sinkronisasi cloud gagal.' };
}
