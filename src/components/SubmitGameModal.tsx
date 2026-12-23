import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Monitor,
  Package,
  Smartphone,
  UploadCloud,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitPartnerGame } from '../lib/communityApi';

export const SubmitGameModal: React.FC = () => {
  const { submitModalOpen, setSubmitModalOpen, showToast } = useStore();
  const [title, setTitle] = useState('');
  const [studio, setStudio] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [pitch, setPitch] = useState('');
  const [deviceOpt, setDeviceOpt] = useState<'desktop' | 'mobile'>('desktop');
  const [enableOnSiteBuy, setEnableOnSiteBuy] = useState(true);
  const [format, setFormat] = useState<'web' | 'external' | 'desktop'>('external');
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    id: number;
    source: 'cloudflare-d1' | 'local';
  } | null>(null);

  if (!submitModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    const res = await submitPartnerGame({
      title: title.trim(),
      studio: studio.trim() || 'Indie Partner',
      contactEmail: contactEmail.trim(),
      distributionMode: format,
      deviceOptimization: deviceOpt,
      externalUrl: externalUrl.trim(),
      enableOnSiteBuy,
      pitch: pitch.trim(),
    });
    setSubmitting(false);
    setSubmittedInfo({ id: res.submission.id, source: res.source });
    showToast(`Pengajuan "${title}" tersimpan (#${res.submission.id}) di WarungIndie Works!`);
  };

  const resetAndClose = () => {
    setSubmittedInfo(null);
    setTitle('');
    setStudio('');
    setContactEmail('');
    setExternalUrl('');
    setPitch('');
    setSubmitModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto border border-black/60 bg-[#1b2838] shadow-2xl">
        <div className="flex items-center justify-between bg-[#171a21] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-[#66c0f4]" />
            <h2 className="text-[14px] font-semibold tracking-wider text-white uppercase">
              WARUNGINDIE WORKS — PUBLISH GAME PARTNER
            </h2>
          </div>
          <button onClick={resetAndClose} className="p-1 text-[#8f98a0] hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {submittedInfo ? (
            <div className="bg-[#16202d] p-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#59bf40]" />
              <h3 className="mt-3 text-[18px] font-semibold text-white">
                Pengajuan Tersimpan (#{submittedInfo.id})
              </h3>
              <span className="mt-1 inline-block rounded-[2px] bg-[#4c6b22] px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#beee11]">
                {submittedInfo.source === 'cloudflare-d1'
                  ? '● MASUK DATABASE CLOUDFLARE D1'
                  : 'TERSIMPAN LOKAL'}
              </span>
              <p className="mt-2 text-[12px] text-[#c7d5e0]">
                Game <strong>{title}</strong> ({studio || 'Indie Partner'}) masuk ke Inbox Kurasi
                WarungIndie Works (bisa dicek di tab <strong>Analitik → Inbox Partner</strong>).
              </p>
              <button
                onClick={resetAndClose}
                className="steam-btn-blue mt-5 rounded-[2px] px-5 py-2 text-[12px] font-semibold"
              >
                Tutup
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <p className="text-[12px] leading-relaxed text-[#acb2b8]">
                Daftarkan game dari studimu ke direktori <strong>warungindie.com</strong>: host
                langsung di Web Arcade, arahkan tombol Play ke website developer-mu, dan/atau buka
                opsi jual langsung di WarungIndie.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                    Judul Game *
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Pos Kamling 03:00"
                    className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[13px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                    Nama Studio / Developer
                  </label>
                  <input
                    value={studio}
                    onChange={(e) => setStudio(e.target.value)}
                    placeholder="Contoh: Studio Angkringan"
                    className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[13px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                    Email / Kontak Developer
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="halo@studiokamu.com"
                    className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[13px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                    Optimalisasi Perangkat
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setDeviceOpt('desktop')}
                      className={`inline-flex items-center justify-center gap-1 py-2 font-semibold ${
                        deviceOpt === 'desktop'
                          ? 'bg-[#66c0f4] text-[#171a21]'
                          : 'bg-[#16202d] text-[#8f98a0]'
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                      Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceOpt('mobile')}
                      className={`inline-flex items-center justify-center gap-1 py-2 font-semibold ${
                        deviceOpt === 'mobile'
                          ? 'bg-[#7ee868] text-[#171a21]'
                          : 'bg-[#16202d] text-[#8f98a0]'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      Mobile
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                  Model Distribusi &amp; Tombol Play
                </label>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setFormat('external')}
                    className={`flex flex-col items-center gap-1 p-2.5 text-center font-semibold transition ${
                      format === 'external'
                        ? 'bg-[#66c0f4] text-[#171a21]'
                        : 'bg-[#16202d] text-[#8f98a0] hover:text-white'
                    }`}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Link Situs Dev
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('web')}
                    className={`flex flex-col items-center gap-1 p-2.5 text-center font-semibold transition ${
                      format === 'web'
                        ? 'bg-[#f5a623] text-[#171a21]'
                        : 'bg-[#16202d] text-[#8f98a0] hover:text-white'
                    }`}
                  >
                    <Globe className="h-4 w-4" />
                    Host Web Arcade
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('desktop')}
                    className={`flex flex-col items-center gap-1 p-2.5 text-center font-semibold transition ${
                      format === 'desktop'
                        ? 'bg-[#59bf40] text-[#171a21]'
                        : 'bg-[#16202d] text-[#8f98a0] hover:text-white'
                    }`}
                  >
                    <Package className="h-4 w-4" />
                    Jual Build Unduh
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                  URL Game / Demo / Website Studio
                </label>
                <input
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://game.studiodomain.com"
                  className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[13px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                  Deskripsi Singkat &amp; Genre
                </label>
                <textarea
                  rows={2}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="Ceritakan keunikan game kamu dalam 1–2 kalimat..."
                  className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[12px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 bg-[#16202d] p-2.5 text-[12px] text-[#c7d5e0]">
                <input
                  type="checkbox"
                  checked={enableOnSiteBuy}
                  onChange={(e) => setEnableOnSiteBuy(e.target.checked)}
                  className="h-4 w-4 accent-[#66c0f4]"
                />
                <span>Aktifkan juga opsi beli / supporter pack langsung di WarungIndie</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="steam-btn-green w-full rounded-[2px] py-2.5 text-[13px] font-semibold disabled:opacity-50"
              >
                {submitting ? 'Mengirim ke WarungIndie D1...' : 'Kirim Pengajuan Partner ke WarungIndie'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
