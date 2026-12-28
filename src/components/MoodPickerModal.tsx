import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Compass,
  Flag,
  Flame,
  Headphones,
  Monitor,
  Play,
  RefreshCw,
  Smartphone,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { gameSummary } from '../data/gamesEn';
import { isHorrorGame, matchCatalogFilter } from '../lib/collections';
import { thumb } from '../lib/thumb';
import { useFocusTrap } from '../lib/useFocusTrap';
import { maxMinutes, suitsDevice, type Game } from '../types/game';

interface Props {
  open: boolean;
  onClose: () => void;
}

type DevicePick = 'mobile' | 'desktop' | 'any';
type TimePick = 'short' | 'long' | 'any';
type VibePick = 'racing' | 'strategy' | '3d' | 'cctv' | 'story' | 'scary';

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
      const horror = isHorrorGame(g);
      if (device !== 'any' && suitsDevice(g, device)) score += 6;
      const mins = maxMinutes(g) ?? 25;
      if (duration === 'short' && mins <= 20) score += 4;
      if (duration === 'long' && mins > 20) score += 4;

      if (vibe === 'racing') {
        const isRacingOrArcade = g.genres.some((gn) => /Balap|Arkade 3D/i.test(gn));
        const isAction = g.genres.some((gn) => /Aksi/i.test(gn));
        if (isRacingOrArcade) score += 14;
        else if (isAction) score += 8;
        if (!horror && (isRacingOrArcade || isAction)) score += 4;
      } else if (vibe === 'strategy') {
        const isTowerDef = g.genres.some((gn) => /Pertahanan Menara/i.test(gn));
        const isStrategy = g.genres.some((gn) => /Strategi/i.test(gn));
        if (isTowerDef) score += 14;
        else if (isStrategy) score += 9;
        if (!horror && (isTowerDef || isStrategy)) score += 4;
      } else if (vibe === '3d') {
        if (matchCatalogFilter('3d', g)) score += horror ? 10 : 5;
      } else if (vibe === 'cctv') {
        if (matchCatalogFilter('cctv', g)) score += 10;
      } else if (vibe === 'story') {
        if (matchCatalogFilter('story', g)) score += 10;
      } else if (vibe === 'scary') {
        if (horror) score += g.scareLevel * 2.5;
      }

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
    else if (duration === 'long') parts.push(t('sesi lebih dalam', 'deep session'));
    if (vibe === 'racing') parts.push(t('balapan & aksi 3D', '3D racing & action'));
    else if (vibe === 'strategy') parts.push(t('strategi & evolusi zaman', 'strategy & cross-era war'));
    else if (vibe === '3d') parts.push(t('horor 3D & bertahan hidup', '3D horror & survival'));
    else if (vibe === 'cctv') parts.push(t('ketegangan pantau CCTV', 'CCTV tension'));
    else if (vibe === 'story') parts.push(t('cerita & audio kuat', 'strong story & audio'));
    else parts.push(t('tingkat seram tinggi', 'high scare level'));
    return parts.join(' · ');
  };

  const optionBtn =
    'flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl bg-panel px-4 py-3 text-left text-[14.5px] font-semibold text-krem transition hover:bg-panel2 hover:text-lampu sm:text-[15px]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('Cari game sesuai mood', 'Find a game by mood')}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-3 sm:p-4 [@media(max-height:500px)]:p-2"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-garis/60 bg-malam shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between bg-kayu px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-[15px] font-bold text-krem">
            <Sparkles className="h-4 w-4 text-lampu" />
            {t('Pilihkan game sesuai mood', 'Pick an indie game by mood')}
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

        <div className="overflow-y-auto p-5 [@media(max-height:500px)]:p-3.5">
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
                {t('Lagi pengen genre atau gaya apa?', 'What genre or vibe are you in the mood for?')}
              </h3>
              <p className="text-[13px] leading-snug text-redup">
                {t(
                  'Pilih dari balapan satwa, strategi lintas zaman, hingga horor khas Indonesia.',
                  'Pick from animal racing and cross-era strategy to Indonesian horror.'
                )}
              </p>
              <div className="space-y-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setVibe('racing');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Flag className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                    {t('Balapan & Aksi 3D', '3D Racing & Action')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVibe('strategy');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Swords className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                    {t('Strategi & Evolusi Zaman', 'Strategy & Cross-Era War')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVibe('3d');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Compass className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                    {t('Horor 3D Eksplorasi & Bertahan Hidup', '3D Horror Exploration & Survival')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVibe('cctv');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Camera className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                    {t('CCTV, Pos Ronda & Tangkap Anomali', 'CCTV, Night Watch & Anomalies')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVibe('story');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Headphones className="h-4 w-4 shrink-0 text-lampu" aria-hidden="true" />
                    {t('Cerita, Chat HP & Teror Audio', 'Story, Phone Chat & Audio Terror')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVibe('scary');
                    setStep(3);
                  }}
                  className={optionBtn}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Flame className="h-4 w-4 shrink-0 text-[#f0715b]" aria-hidden="true" />
                    {t('Horor paling bikin merinding!', 'Give me the scariest horror!')}
                  </span>
                </button>
              </div>
            </div>
          )}

          {step === 3 && pick && (
            <div className="space-y-4">
              <div>
                <p className="text-[12px] font-bold tracking-wide text-lampu uppercase">
                  {t('Rekomendasi paling pas di WarungIndie', 'Best arcade match for you')}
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
