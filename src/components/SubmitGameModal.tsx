import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  ImageOff,
  Monitor,
  Smartphone,
  Tag,
  UploadCloud,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitPartnerGame } from '../lib/communityApi';
import { useFocusTrap } from '../lib/useFocusTrap';

const GENRE_OPTIONS: Array<{ value: string; id: string; en: string }> = [
  { value: 'Horor', id: 'Horor', en: 'Horror' },
  { value: 'Aksi', id: 'Aksi', en: 'Action' },
  { value: 'Balap', id: 'Balap', en: 'Racing' },
  { value: 'Strategi', id: 'Strategi', en: 'Strategy' },
  { value: 'Petualangan', id: 'Petualangan', en: 'Adventure' },
  { value: 'Puzzle / Simulasi', id: 'Puzzle / Simulasi', en: 'Puzzle / Sim' },
  { value: 'Lainnya', id: 'Lainnya', en: 'Other' },
];

const PRICE_PRESETS: Array<{ value: string; id: string; en: string }> = [
  { value: 'Gratis', id: 'Gratis', en: 'Free' },
  { value: 'Gratis + Donasi', id: 'Gratis + Donasi', en: 'Free + Tip' },
];

export const SubmitGameModal: React.FC = () => {
  const { submitModalOpen, setSubmitModalOpen, showToast, t } = useStore();
  const [title, setTitle] = useState('');
  const [studio, setStudio] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [genre, setGenre] = useState('Horor');
  const [coverUrl, setCoverUrl] = useState('');
  const [coverBroken, setCoverBroken] = useState(false);
  const [priceLabel, setPriceLabel] = useState('Gratis');
  const [externalUrl, setExternalUrl] = useState('');
  const [supportUrl, setSupportUrl] = useState('');
  const [pitch, setPitch] = useState('');
  const [website, setWebsite] = useState('');
  const [deviceOpt, setDeviceOpt] = useState<'desktop' | 'mobile'>('desktop');
  const [format, setFormat] = useState<'web' | 'external'>('external');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, submitModalOpen);

  const resetAndClose = () => {
    setSubmittedId(null);
    setTitle('');
    setStudio('');
    setContactEmail('');
    setGenre('Horor');
    setCoverUrl('');
    setCoverBroken(false);
    setPriceLabel('Gratis');
    setExternalUrl('');
    setSupportUrl('');
    setPitch('');
    setWebsite('');
    setDeviceOpt('desktop');
    setFormat('external');
    setError('');
    setSubmitModalOpen(false);
  };

  useEffect(() => {
    if (!submitModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') resetAndClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitModalOpen]);

  if (!submitModalOpen) return null;

  const trimmedCover = coverUrl.trim();
  const hasHttpCover = /^https?:\/\//i.test(trimmedCover);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    if (trimmedCover && !hasHttpCover) {
      setError(
        t(
          'URL gambar cover harus diawali https:// atau http://',
          'Cover image URL must start with https:// or http://'
        )
      );
      return;
    }
    setSubmitting(true);
    setError('');
    const res = await submitPartnerGame({
      title: title.trim(),
      studio: studio.trim() || 'Indie Partner',
      contactEmail: contactEmail.trim(),
      distributionMode: format,
      deviceOptimization: deviceOpt,
      externalUrl: externalUrl.trim(),
      supportUrl: supportUrl.trim(),
      coverUrl: trimmedCover,
      genre: genre || 'Indie',
      priceLabel: priceLabel.trim() || 'Gratis',
      enableOnSiteBuy: Boolean(supportUrl.trim()),
      pitch: pitch.trim(),
      website,
    });
    setSubmitting(false);
    if ('error' in res) {
      setError(res.error);
      return;
    }
    setSubmittedId(res.id);
    showToast(t(`"${title}" terkirim.`, `"${title}" submitted.`));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('Kirim game kamu', 'Submit your game')}
      onClick={resetAndClose}
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-4 [@media(max-height:500px)]:p-2"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="wi-pop-in max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-garis/60 bg-malam shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-garis/40 bg-kayu px-5 py-3.5">
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-lampu" />
            <h2 className="text-[16px] font-semibold text-krem">
              {t('Kirim game kamu', 'Submit your game')}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={t('Tutup', 'Close')}
            className="flex h-10 w-10 items-center justify-center rounded-full text-redup hover:bg-panel hover:text-krem"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-5">
          {submittedId !== null ? (
            <div className="rounded-xl bg-panel p-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#59bf40]" />
              <h3 className="mt-3 text-[18px] font-semibold text-krem">
                {t('Game sudah masuk', 'Submission received')}
                {submittedId > 0 ? ` (#${submittedId})` : ''}
              </h3>
              <p className="mt-2 text-[14px] text-teks">
                <strong>{title}</strong>{' '}
                {t(
                  'sudah masuk daftar kurasi kami. Kalau cocok tayang di WarungIndie, kami kabari lewat email.',
                  'is in our review queue. We will email you if it is a fit for WarungIndie.'
                )}
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="btn-2 mt-5 h-10 rounded-full px-5 text-[14px] font-semibold"
              >
                {t('Tutup', 'Close')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <p className="text-[13px] leading-relaxed text-teks">
                {t(
                  'Punya game buatan sendiri? Kirim ke sini. Kalau cocok, kami pasang di etalase WarungIndie lengkap dengan cover, profil studio, dan tautan dukunganmu.',
                  'Made an indie game? Send it our way. If it fits, we will list it on WarungIndie with your cover art, studio page, and support link.'
                )}
              </p>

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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    {t('Judul Game *', 'Game Title *')}
                  </label>
                  <input
                    required
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t('Contoh: Pos Kamling 03:00', 'e.g. Night Watch 03:00')}
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    {t('Nama Studio / Pembuat', 'Studio or solo dev name')}
                  </label>
                  <input
                    maxLength={100}
                    value={studio}
                    onChange={(e) => setStudio(e.target.value)}
                    placeholder={t('Contoh: Studio Angkringan', 'e.g. Studio Angkringan')}
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
              </div>

              {/* Genre pills */}
              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-redup">
                  {t('Genre Game', 'Game Genre')}
                </span>
                <div
                  role="radiogroup"
                  aria-label={t('Pilih genre game', 'Select game genre')}
                  className="flex flex-wrap gap-1.5"
                >
                  {GENRE_OPTIONS.map((opt) => {
                    const active = genre === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setGenre(opt.value)}
                        className={`min-h-[40px] rounded-full border px-3.5 text-[13px] font-semibold transition sm:min-h-[34px] ${
                          active
                            ? 'border-lampu bg-lampu text-[#1c1305]'
                            : 'border-garis/50 bg-panel text-teks hover:border-lampu/50 hover:text-krem'
                        }`}
                      >
                        {t(opt.id, opt.en)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    {t('Email / Kontak Developer', 'Developer Email / Contact')}
                  </label>
                  <input
                    type="email"
                    maxLength={120}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="halo@studiokamu.com"
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    {t('Enak dimainkan di', 'Plays best on')}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setDeviceOpt('desktop')}
                      className={`inline-flex h-10 items-center justify-center gap-1 rounded-lg font-semibold ${
                        deviceOpt === 'desktop'
                          ? 'bg-lampu text-[#1c1305]'
                          : 'bg-panel text-redup hover:text-krem'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceOpt('mobile')}
                      className={`inline-flex h-10 items-center justify-center gap-1 rounded-lg font-semibold ${
                        deviceOpt === 'mobile'
                          ? 'bg-[#7ee868] text-kayu'
                          : 'bg-panel text-redup hover:text-krem'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      Mobile
                    </button>
                  </div>
                </div>
              </div>

              {/* Distribution mode & Price Label */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    {t('Game dimainkan di mana?', 'Where is it played?')}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setFormat('external')}
                      className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg font-semibold transition ${
                        format === 'external'
                          ? 'bg-lampu text-[#1c1305]'
                          : 'bg-panel text-redup hover:text-krem'
                      }`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t('Di situsku', 'My site')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormat('web')}
                      className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg font-semibold transition ${
                        format === 'web'
                          ? 'bg-lampu text-[#1c1305]'
                          : 'bg-panel text-redup hover:text-krem'
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      WarungIndie
                    </button>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5">
                    <label className="inline-flex items-center gap-1 text-[13px] font-semibold text-redup">
                      <Tag className="h-3.5 w-3.5 text-lampu" />
                      {t('Harga atau dukungan', 'Price or support')}
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {PRICE_PRESETS.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() => setPriceLabel(preset.value)}
                          className="rounded-md bg-panel px-2 py-0.5 text-[11px] font-semibold text-redup hover:bg-panel2 hover:text-krem"
                        >
                          {t(preset.id, preset.en)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    maxLength={40}
                    value={priceLabel}
                    onChange={(e) => setPriceLabel(e.target.value)}
                    placeholder={t('Gratis / Rp 29.000 di Itch.io', 'Free / $4 on Itch.io')}
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    {t('Tautan game / situs studio', 'Game or studio link')}
                  </label>
                  <input
                    type="url"
                    maxLength={300}
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder="https://game.studiodomain.com"
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    {t('Tautan dukungan / beli (opsional)', 'Tip or store link (optional)')}
                  </label>
                  <input
                    type="url"
                    maxLength={300}
                    value={supportUrl}
                    onChange={(e) => setSupportUrl(e.target.value)}
                    placeholder="Saweria / Trakteer / Itch / Steam"
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
              </div>

              {/* Cover URL + live 16:9 thumbnail preview */}
              <div>
                <label className="mb-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-redup">
                  <ImageIcon className="h-3.5 w-3.5 text-lampu" />
                  {t('Tautan gambar cover (opsional, 16:9)', 'Cover image URL (optional, 16:9)')}
                </label>
                <input
                  type="url"
                  maxLength={320}
                  value={coverUrl}
                  onChange={(e) => {
                    setCoverUrl(e.target.value);
                    setCoverBroken(false);
                  }}
                  placeholder="https://cdn.studiokamu.com/cover-16x9.jpg"
                  className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                />
                {trimmedCover && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-garis/60 bg-kayu">
                    {hasHttpCover && !coverBroken ? (
                      <div className="relative aspect-video max-h-40 w-full overflow-hidden">
                        <img
                          src={trimmedCover}
                          alt={t('Pratinjau cover game', 'Game cover preview')}
                          referrerPolicy="no-referrer"
                          onError={() => setCoverBroken(true)}
                          className="h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-kayu/80 to-transparent" />
                        <span className="pointer-events-none absolute top-2 left-2 rounded-full border border-garis/60 bg-kayu/85 px-2.5 py-0.5 text-[11px] font-semibold text-krem backdrop-blur-xs">
                          {genre || 'Indie'}
                        </span>
                        <span className="pointer-events-none absolute top-2 right-2 rounded-full bg-panel/90 px-2.5 py-0.5 text-[11px] font-bold text-lampu backdrop-blur-xs">
                          {priceLabel.trim() || 'Gratis'}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 bg-gradient-to-r from-panel to-kayu px-3 py-2.5 text-[12px] text-redup">
                        <ImageOff className="h-4 w-4 shrink-0 text-lampu/80" />
                        <span>
                          {!hasHttpCover
                            ? t(
                                'Tautan cover harus diawali https:// atau http://.',
                                'Cover URL must start with https:// or http://.'
                              )
                            : t(
                                'Gambar tidak bisa dimuat. Pastikan tautannya langsung ke file JPG, PNG, atau WebP.',
                                'Could not load preview. Use a direct link to a JPG, PNG, or WebP file.'
                              )}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-semibold text-redup">
                  {t('Cerita singkat game kamu', 'Short pitch')}
                </label>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder={t(
                    'Mainnya ngapain aja? Tulis singkat dalam 1–2 kalimat...',
                    'What do you do in the game? Keep it to 1–2 sentences...'
                  )}
                  className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-lg bg-[#4a2323] px-3 py-2 text-[13px] text-[#ffd9d2]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-main h-12 w-full rounded-full text-[15px] font-bold disabled:opacity-50"
              >
                {submitting ? t('Mengirim...', 'Submitting...') : t('Kirim game', 'Submit game')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
