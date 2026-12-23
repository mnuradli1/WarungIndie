import React, { useState } from 'react';
import { CheckCircle2, Globe, Package, UploadCloud, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const SubmitGameModal: React.FC = () => {
  const { submitModalOpen, setSubmitModalOpen, showToast } = useStore();
  const [title, setTitle] = useState('');
  const [studio, setStudio] = useState('');
  const [format, setFormat] = useState<'web' | 'desktop' | 'hybrid'>('web');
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
              WARUNGINDIE WORKS — PUBLISH GAME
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
                Game <strong>{title}</strong> ({studio || 'Indie Creator'}) masuk antrean review
                WarungIndie Works. Build HTML5 akan otomatis tersedia di Arcade Main di Tempat.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setTitle('');
                  setStudio('');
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
                Publikasikan game HTML5 agar bisa dimainkan langsung di tempat pada warungindie.com,
                atau jual build desktop Windows/macOS/Linux kamu seperti di Steam.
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
                  Nama Developer / Studio
                </label>
                <input
                  value={studio}
                  onChange={(e) => setStudio(e.target.value)}
                  placeholder="Contoh: Senju Studio"
                  className="w-full rounded-[2px] border border-[#2a475e] bg-[#0f1922] px-3 py-2 text-[13px] text-white placeholder-[#556772] focus:border-[#66c0f4] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase text-[#8f98a0]">
                  Format Distribusi
                </label>
                <div className="grid grid-cols-3 gap-2 text-[12px]">
                  <button
                    type="button"
                    onClick={() => setFormat('web')}
                    className={`flex flex-col items-center gap-1 p-2.5 font-semibold transition ${
                      format === 'web'
                        ? 'bg-[#f5a623] text-[#171a21]'
                        : 'bg-[#16202d] text-[#8f98a0] hover:text-white'
                    }`}
                  >
                    <Globe className="h-4 w-4" />
                    Web Arcade
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('desktop')}
                    className={`flex flex-col items-center gap-1 p-2.5 font-semibold transition ${
                      format === 'desktop'
                        ? 'bg-[#66c0f4] text-[#171a21]'
                        : 'bg-[#16202d] text-[#8f98a0] hover:text-white'
                    }`}
                  >
                    <Package className="h-4 w-4" />
                    Beli &amp; Unduh
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('hybrid')}
                    className={`flex flex-col items-center gap-1 p-2.5 font-semibold transition ${
                      format === 'hybrid'
                        ? 'bg-[#59bf40] text-[#171a21]'
                        : 'bg-[#16202d] text-[#8f98a0] hover:text-white'
                    }`}
                  >
                    <UploadCloud className="h-4 w-4" />
                    Hybrid
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="steam-btn-green w-full rounded-[2px] py-2.5 text-[13px] font-semibold"
              >
                Kirim Pengajuan ke WarungIndie
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
