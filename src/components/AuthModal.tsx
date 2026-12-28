import React, { useEffect, useRef, useState } from 'react';
import { Cloud, Eye, EyeOff, LogIn, UserPlus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AVATAR_EMOJIS, loginUser, signupUser } from '../lib/authApi';
import { buildCloudBundleJson } from '../lib/saveTransfer';
import { useFocusTrap } from '../lib/useFocusTrap';

const INPUT =
  'w-full rounded-xl border border-garis bg-kayu px-3.5 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    completeAuth,
    showToast,
    t,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'signup'>(authModalMode);
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarEmoji, setAvatarEmoji] = useState<string>('🕯️');
  const [showPw, setShowPw] = useState(false);
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);

  useFocusTrap(panelRef, authModalOpen);

  useEffect(() => {
    if (!authModalOpen) return;
    setMode(authModalMode);
    setError('');
    setPassword('');
    setShowPw(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModalOpen, authModalMode, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const res = await loginUser({ identifier: identifier.trim(), password });
    setBusy(false);
    if ('error' in res) {
      setError(res.error);
      return;
    }
    completeAuth(res.user, {
      cloudSave: res.cloudSave,
      cloudUpdatedAt: res.cloudUpdatedAt,
    });
    showToast(
      t(
        `Selamat datang kembali, ${res.user.displayName}!`,
        `Welcome back, ${res.user.displayName}!`
      )
    );
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const res = await signupUser({
      username: username.trim(),
      displayName: displayName.trim() || username.trim(),
      email: email.trim(),
      password,
      avatarEmoji,
      initialSave: buildCloudBundleJson(),
      website,
    });
    setBusy(false);
    if ('error' in res) {
      setError(res.error);
      return;
    }
    completeAuth(res.user, {
      cloudUpdatedAt: res.cloudUpdatedAt,
      fromSignup: true,
    });
    showToast(
      t(
        `Akun ${res.user.displayName} siap! Progresmu tersimpan di cloud.`,
        `Account ${res.user.displayName} created! Your progress is now cloud-synced.`
      )
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? t('Masuk akun', 'Log in') : t('Daftar akun', 'Sign up')}
      onClick={closeAuthModal}
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-4 [@media(max-height:500px)]:p-2"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-garis/70 bg-malam shadow-2xl"
      >
        <div className="flex items-center justify-between bg-kayu px-5 py-3.5">
          <div className="flex items-center gap-2">
            {mode === 'login' ? (
              <LogIn className="h-4 w-4 text-lampu" />
            ) : (
              <UserPlus className="h-4 w-4 text-lampu" />
            )}
            <h2 className="text-[16px] font-bold text-krem">
              {mode === 'login'
                ? t('Masuk ke WarungIndie', 'Log in to WarungIndie')
                : t('Buat Akun WarungIndie', 'Create WarungIndie Account')}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label={t('Tutup', 'Close')}
            className="flex h-10 w-10 items-center justify-center rounded-full text-redup hover:bg-panel hover:text-krem"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] [@media(max-height:500px)]:p-3.5">
          <div role="tablist" className="mb-4 grid grid-cols-2 gap-1.5 rounded-full bg-panel p-1">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`h-10 rounded-full text-[14px] font-bold transition ${
                mode === 'login' ? 'bg-krem text-malam' : 'text-teks hover:text-krem'
              }`}
            >
              {t('Masuk', 'Log in')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`h-10 rounded-full text-[14px] font-bold transition ${
                mode === 'signup' ? 'bg-krem text-malam' : 'text-teks hover:text-krem'
              }`}
            >
              {t('Daftar', 'Sign up')}
            </button>
          </div>

          <p className="mb-4 flex items-start gap-2 rounded-xl bg-panel/70 px-3 py-2.5 text-[13px] leading-relaxed text-teks">
            <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-lampu" />
            <span>
              {t(
                'Main tanpa akun tetap gratis. Dengan akun, waktu main, wishlist, pencapaian, streak & simpanan game otomatis sinkron di HP dan PC.',
                'Guest play is always free. With an account, your playtime, wishlist, achievements, streak & game saves sync automatically across devices.'
              )}
            </span>
          </p>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-redup">
                  {t('Username atau Email', 'Username or Email')}
                </label>
                <input
                  required
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t('penjagamalam atau email@kamu.com', 'username or you@email.com')}
                  className={INPUT}
                />
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-semibold text-redup">
                  {t('Kata sandi', 'Password')}
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${INPUT} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? t('Sembunyikan sandi', 'Hide password') : t('Lihat sandi', 'Show password')}
                    className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-redup hover:text-krem"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-[#4a2323] px-3 py-2 text-[13px] text-[#ffd9d2]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-main h-12 w-full rounded-full text-[15px] font-bold disabled:opacity-50"
              >
                {busy ? t('Memeriksa…', 'Signing in…') : t('Masuk sekarang', 'Log in')}
              </button>

              <p className="text-center text-[13px] text-redup">
                {t('Belum punya akun?', "Don't have an account?")}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className="font-semibold text-lampu hover:underline"
                >
                  {t('Daftar gratis', 'Sign up free')}
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-3">
              {/* Honeypot anti-bot */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-redup">
                  {t('Pilih ikon profil', 'Choose profile icon')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setAvatarEmoji(em)}
                      aria-pressed={avatarEmoji === em}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl text-[18px] transition ${
                        avatarEmoji === em
                          ? 'bg-lampu ring-2 ring-krem'
                          : 'bg-panel hover:bg-panel2'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    Username *
                  </label>
                  <input
                    required
                    minLength={3}
                    maxLength={24}
                    pattern="[a-zA-Z0-9._\-]{3,24}"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="raka_malam"
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    {t('Nama tampilan', 'Display name')}
                  </label>
                  <input
                    maxLength={32}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Raka"
                    className={INPUT}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-semibold text-redup">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="raka@email.com"
                  className={INPUT}
                />
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-semibold text-redup">
                  {t('Kata sandi (minimal 8 karakter)', 'Password (min 8 characters)')} *
                </label>
                <div className="relative">
                  <input
                    required
                    minLength={8}
                    maxLength={128}
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('Minimal 8 karakter', 'At least 8 characters')}
                    className={`${INPUT} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? t('Sembunyikan sandi', 'Hide password') : t('Lihat sandi', 'Show password')}
                    className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-redup hover:text-krem"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-[#4a2323] px-3 py-2 text-[13px] text-[#ffd9d2]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-main h-12 w-full rounded-full text-[15px] font-bold disabled:opacity-50"
              >
                {busy ? t('Mendaftar…', 'Creating account…') : t('Buat akun & simpan progres', 'Create account & sync')}
              </button>

              <p className="text-center text-[13px] text-redup">
                {t('Sudah punya akun?', 'Already have an account?')}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className="font-semibold text-lampu hover:underline"
                >
                  {t('Masuk di sini', 'Log in here')}
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
