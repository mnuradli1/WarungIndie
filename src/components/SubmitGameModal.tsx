import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Globe, Package, UploadCloud, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const SubmitGameModal: React.FC = () => {
  const { submitModalOpen, setSubmitModalOpen, showToast } = useStore();
  const [title, setTitle] = useState('');
  const [studio, setStudio] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [enableOnSiteBuy, setEnableOnSiteBuy] = useState(true);
  const [format, setFormat] = useState<'web' | 'external' | 'desktop'>('external');
  const [submitted, setSubmitted] = useState(false);

  if (!submitModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitted(true);
    showToast(`Pengajuan "${title}" diterima oleh WarungIndie Works!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-lg border border-black/60 bg-[#1b2838] shadow-2xl">
        <div className="flex items-center justify-between bg-[#171a21] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 text-[#66c0f4]" />
            <h2 className="text-[14px] font-semibold tracking-wider text-white uppercase">
              WARUNGINDIE WORKS — PUBLISH GAME PARTNER
            </h2>
          </div>
          <button
            onClick={() => {
              setSubmitted(false);
              setSubmitModalOpen(false);
            }}
            className="p-1 text-[#8f98a0] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {submitted ? (
            <div className="bg-[#16202d] p-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#59bf40]" />
              <h3 className="mt-3 text-[18px] font-semibold text-white">Pengajuan Diterima!</h3>
              <p className="mt-1.5 text-[12px] text-[#c7d5e0]">
                Game <strong>{title}</strong> ({studio || 'Indie Partner'}) masuk antrean kurasi
                WarungIndie Works.{' '}
                {format === 'external'
                  ? `Tombol Play akan mengarah ke ${externalUrl || 'website developer'}${
                      enableOnSiteBuy ? ' + opsi Beli di WarungIndie aktif' : ''
                    }.`
                  : 'Siap diaktifkan di etalase warungindie.com.'}
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setTitle('');
                  setStudio('');
                  setExternalUrl('');
                  setSubmitModalOpen(false);
                }}
                className="steam-btn-blue mt-5 rounded-[2px] px-5 py-2 text-[12px] font-semibold"
              >
                Tutup
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-[12px] leading-relaxed text-[#acb2b8]">
                Daftarkan game dari studimu ke direktori <strong>warungindie.com</strong>: bisa
                host langsung di Web Arcade, arahkan tombol Play ke website developer-mu, dan/atau
                buka opsi jual langsung di WarungIndie.
              </p>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                  Judul Game
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Misteri Pos Kamling 03:00"
                  className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[13px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                  Nama Developer / Publisher
                </label>
                <input
                  value={studio}
                  onChange={(e) => setStudio(e.target.value)}
                  placeholder="Contoh: Studio Angkringan"
                  className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[13px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                />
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

              {format === 'external' && (
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                    URL Game di Website Developer (Saat Klik Play)
                  </label>
                  <input
                    type="url"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder="https://game.studiodomain.com"
                    className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[13px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                  />
                </div>
              )}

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
                className="steam-btn-green w-full rounded-[2px] py-2.5 text-[13px] font-semibold"
              >
                Kirim Pengajuan Partner ke WarungIndie
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
