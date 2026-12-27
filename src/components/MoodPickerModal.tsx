import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Monitor, Play, RefreshCw, Smartphone, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { gameSummary } from '../data/gamesEn';
import { matchCatalogFilter } from '../lib/collections';
import { thumb } from '../lib/thumb';
import { useFocusTrap } from '../lib/useFocusTrap';
import { maxMinutes, suitsDevice, type Game } from '../types/game';

interface Props {
  open: boolean;
  onClose: () => void;
}

type DevicePick = 'mobile' | 'desktop' | 'any';
type TimePick = 'short' | 'long' | 'any';
type VibePick = '3d' | 'cctv' | 'story' | 'scary';

export const MoodPickerModal: React.FC<Props> = ({ open, onClose }) => {
  const { games, isMobileDevice, launchWebGame, openGameDetail, lang, t } = useStore();
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);
  const [step, setStep] = useState(0);
  const [device, setDevice] = useState<DevicePick>(isMobileDevice ? 'mobile' : 'desktop');
  const [duration, setDuration] = useState<TimePick>('any');
  const [vibe, setVibe] = useState<VibePick>('3d');
  const [pickIndex, setPickIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setPickIndex(0);
    setDevice(isMobileDevice ? 'mobile' : 'desktop');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, isMobileDevice, onClose]);

  const ranked = useMemo(() => {
    const scored = games.map((g) => {
      let score = 0;
      if (device !== 'any' && suitsDevice(g, device)) score += 6;
      const mins = maxMinutes(g) ?? 25;
      if (duration === 'short' && mins <= 20) score += 4;
      if (duration === 'long' && mins > 20) score += 4;
      if (vibe === '3d' && matchCatalogFilter('3d', g)) score += 5;
      if (vibe === 'cctv' && matchCatalogFilter('cctv', g)) score += 5;
      if (vibe === 'story' && matchCatalogFilter('story', g)) score += 5;
      if (vibe === 'scary') score += g.scareLevel * 1.5;
      return { game: g, score };
    });
    return scored.sort((a, b) => b.score - a.score).map((x) => x.game);
  }, [games, device, duration, vibe]);

  if (!open) return null;

  const pick: Game | undefined = ranked[pickIndex % Math.max(1, Math.min(8, ranked.length))];

  const reasonText = () => {
    const parts: string[] = [];
    if (device === 'mobile') parts.push(t('nyaman di HP', 'mobile-friendly'));
    else if (device === 'desktop') parts.push(t('optimal di PC', 'great on PC'));
    if (duration === 'short') parts.push(t('durasi ringkas', 'quick session'));
    else if (duration === 'long') parts.push(t('eksplorasi mendalam', 'deep session'));
    if (vibe === '3d') parts.push(t('atmosfer 3D', '3D atmosphere'));
    else if (vibe === 'cctv') parts.push(t('ketegangan pantau CCTV', 'CCTV tension'));
    else if (vibe === 'story') parts.push(t('cerita & audio kuat', 'strong story & audio'));
    else parts.push(t('tingkat seram tinggi', 'high scare level'));
    return parts.join(' · ');
  };

  const optionBtn =
    'flex w-full items-center justify-between rounded-xl bg-panel px-4 py-3.5 text-left text-[15px] font-semibold text-krem transition hover:bg-panel2 hover:text-lampu';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('Cari game sesuai mood', 'Find a game by mood')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-garis/60 bg-malam shadow-2xl"
      >
        <div className="flex items-center justify-between bg-kayu px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-[15px] font-bold text-krem">
            <Sparkles className="h-4 w-4 text-lampu" />
            {t('Pilihkan sesuai mood', 'Pick by mood')}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Tutup', 'Close')}
            className="flex h-10 w-10 items-center justify-center rounded-full text-redup hover:bg-panel hover:text-krem"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {step === 0 && (
            <div className="space-y-3">
              <p className="text-[13px] font-bold text-lampu uppercase">{t('Langkah 1 dari 3', 'Step 1 of 3')}</p>
              <h3 className="font-papan text-[26px] leading-tight text-krem">
                {t('Kamu main pakai apa sekarang?', 'What device are you playing on?')}
              </h3>
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDevice('mobile');
                    setStep(1);
                  }}
                  className={optionBtn}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Smartphone className="h-5 w-5 text-lampu" />
                    {t('HP / Layar sentuh', 'Phone / Touch screen')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDevice('desktop');
                    setStep(1);
                  }}
                  className={optionBtn}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Monitor className="h-5 w-5 text-lampu" />
                    {t('PC / Laptop (Mouse & Keyboard)', 'PC / Laptop (Mouse & Keyboard)')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDevice('any');
                    setStep(1);
                  }}
                  className={optionBtn}
                >
                  {t('Bebas apa saja', 'Any device')}
                </button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <p className="text-[13px] font-bold text-lampu uppercase">{t('Langkah 2 dari 3', 'Step 2 of 3')}</p>
              <h3 className="font-papan text-[26px] leading-tight text-krem">
                {t('Punya waktu berapa lama?', 'How much time do you have?')}
              </h3>
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDuration('short');
                    setStep(2);
                  }}
                  className={optionBtn}
                >
                  {t('Singkat saja (≤ 20 menit)', 'Quick session (≤ 20 min)')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDuration('long');
                    setStep(2);
                  }}
                  className={optionBtn}
                >
                  {t('Santai / petualangan panjang', 'Longer deep adventure')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDuration('any');
                    setStep(2);
                  }}
                  className={optionBtn}
                >
                  {t('Bebas, yang penting seru', 'Any length, just make it good')}
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="text-[13px] font-bold text-lampu uppercase">{t('Langkah 3 dari 3', 'Step 3 of 3')}</p>
              <h3 className="font-papan text-[26px] leading-tight text-krem">
                {t('Lagi pengen horor gaya apa?', 'What kind of horror vibe?')}
              </h3>
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setVibe('3d');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  {t('3D Eksplorasi & Bertahan Hidup', '3D Exploration & Survival')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVibe('cctv');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  {t('CCTV, Pos Ronda & Tangkap Anomali', 'CCTV, Night Watch & Anomalies')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVibe('story');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  {t('Cerita, Chat HP & Teror Audio', 'Story, Phone Chat & Audio Terror')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVibe('scary');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  {t('Yang paling bikin merinding!', 'Give me the scariest one!')}
                </button>
              </div>
            </div>
          )}

          {step === 3 && pick && (
            <div className="space-y-4">
              <div>
                <p className="text-[12px] font-bold tracking-wide text-lampu uppercase">
                  {t('Paling cocok buat kamu malam ini', 'Best match for you tonight')}
                </p>
                <p className="mt-0.5 text-[13px] text-redup">{reasonText()}</p>
              </div>
              <div className="overflow-hidden rounded-xl bg-panel">
                <img src={thumb(pick.coverImage)} alt="" className="aspect-video w-full object-cover" />
                <div className="p-4">
                  <h3 className="font-papan text-[26px] leading-tight text-krem">{pick.title}</h3>
                  <p className="mt-1.5 line-clamp-3 text-[14px] leading-relaxed text-teks">
                    {gameSummary(pick, lang)}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    launchWebGame(pick.id);
                  }}
                  className="btn-main inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full text-[15px] font-bold"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {t('Main sekarang', 'Play now')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openGameDetail(pick.slug);
                  }}
                  className="btn-2 inline-flex h-12 items-center justify-center rounded-full px-5 text-[14px] font-semibold"
                >
                  {t('Detail', 'Details')}
                </button>
              </div>
              <div className="flex items-center justify-between pt-1 text-[13px]">
                <button
                  type="button"
                  onClick={() => setPickIndex((i) => i + 1)}
                  className="inline-flex h-10 items-center gap-1.5 font-semibold text-lampu hover:underline"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t('Coba pilihan lain', 'Try another match')}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="inline-flex h-10 items-center text-redup hover:text-krem"
                >
                  {t('Ulangi kuis', 'Start over')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
