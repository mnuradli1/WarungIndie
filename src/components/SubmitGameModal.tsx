import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Monitor,
  Smartphone,
  UploadCloud,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitPartnerGame } from '../lib/communityApi';
import { useFocusTrap } from '../lib/useFocusTrap';

export const SubmitGameModal: React.FC = () => {
  const { submitModalOpen, setSubmitModalOpen, showToast, t } = useStore();
  const [title, setTitle] = useState('');
  const [studio, setStudio] = useState('');
  const [contactEmail, setContactEmail] = useState('');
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
    setExternalUrl('');
    setSupportUrl('');
    setPitch('');
    setWebsite('');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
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
    showToast(`"${title}" terkirim.`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kirim game kamu"
      onClick={resetAndClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-4"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-garis/60 bg-malam shadow-2xl"
      >
        <div className="flex items-center justify-between bg-kayu px-5 py-3.5">
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-lampu" />
            <h2 className="text-[16px] font-semibold text-krem">
              {t('Kirim game kamu', 'Submit your game')}
            </h2>
          </div>
          <button
            onClick={resetAndClose}
            aria-label="Tutup"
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
                Game kamu terkirim{submittedId > 0 ? ` (#${submittedId})` : ''}
              </h3>
              <p className="mt-2 text-[14px] text-teks">
                <strong>{title}</strong> sudah tersimpan dan akan kami tinjau. Terima kasih!
              </p>
              <button
                onClick={resetAndClose}
                className="btn-2 mt-5 h-10 rounded-full px-5 text-[14px] font-semibold"
              >
                Tutup
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <p className="text-[13px] leading-relaxed text-teks">
                {t(
                  'Ceritakan game kamu. Kalau cocok, kami tampilkan di WarungIndie beserta halaman studio dan tautan dukunganmu.',
                  'Tell us about your indie game. Approved entries are showcased on WarungIndie with your studio link and support URL.'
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
                    Judul Game *
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Pos Kamling 03:00"
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    Nama Studio / Developer
                  </label>
                  <input
                    value={studio}
                    onChange={(e) => setStudio(e.target.value)}
                    placeholder="Contoh: Studio Angkringan"
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    Email / Kontak Developer
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="halo@studiokamu.com"
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    Optimalisasi Perangkat
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setDeviceOpt('desktop')}
                      className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 font-semibold ${
                        deviceOpt === 'desktop'
                          ? 'bg-lampu text-[#1c1305]'
                          : 'bg-panel text-redup'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceOpt('mobile')}
                      className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 font-semibold ${
                        deviceOpt === 'mobile'
                          ? 'bg-[#7ee868] text-kayu'
                          : 'bg-panel text-redup'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      Mobile
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-semibold text-redup">
                  Game dimainkan di mana?
                </label>
                <div className="grid grid-cols-2 gap-2 text-[13px]">
                  <button
                    type="button"
                    onClick={() => setFormat('external')}
                    className={`flex flex-col items-center gap-1 rounded-xl p-2.5 text-center font-semibold transition ${
                      format === 'external'
                        ? 'bg-lampu text-[#1c1305]'
                        : 'bg-panel text-redup hover:text-krem'
                    }`}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Di situsku
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('web')}
                    className={`flex flex-col items-center gap-1 rounded-xl p-2.5 text-center font-semibold transition ${
                      format === 'web'
                        ? 'bg-lampu text-[#1c1305]'
                        : 'bg-panel text-redup hover:text-krem'
                    }`}
                  >
                    <Globe className="h-4 w-4" />
                    Di WarungIndie
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    URL Game / Website Studio
                  </label>
                  <input
                    type="url"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder="https://game.studiodomain.com"
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13px] font-semibold text-redup">
                    Link Dukungan / Beli (opsional)
                  </label>
                  <input
                    type="url"
                    value={supportUrl}
                    onChange={(e) => setSupportUrl(e.target.value)}
                    placeholder="Saweria / Trakteer / Itch / Steam"
                    className="w-full rounded-lg border border-panel2 bg-kayu px-3 py-2.5 text-[16px] text-krem placeholder-redup focus:border-lampu focus:outline-none sm:text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[13px] font-semibold text-redup">
                  Deskripsi Singkat &amp; Genre
                </label>
                <textarea
                  rows={2}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="Ceritakan keunikan game kamu dalam 1–2 kalimat..."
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
