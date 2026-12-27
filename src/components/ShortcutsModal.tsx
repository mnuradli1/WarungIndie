import React, { useEffect, useRef } from 'react';
import { Compass, Gamepad2, Keyboard, Play, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useFocusTrap } from '../lib/useFocusTrap';

export interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

interface ShortcutRow {
  /** Each inner array is a key chord joined by `+`; multiple chords are separated by `/` */
  chords: string[][];
  labelId: string;
  labelEn: string;
}

const STOREFRONT_SHORTCUTS: ShortcutRow[] = [
  {
    chords: [['Ctrl', 'K'], ['⌘', 'K']],
    labelId: 'Buka Command Palette / Quick Launcher',
    labelEn: 'Open Command Palette / Quick Launcher',
  },
  {
    chords: [['/']],
    labelId: 'Fokus kotak pencarian',
    labelEn: 'Focus search box',
  },
  {
    chords: [['?']],
    labelId: 'Tampilkan daftar pintasan ini',
    labelEn: 'Show this shortcuts list',
  },
  {
    chords: [['Esc']],
    labelId: 'Tutup modal / kembali',
    labelEn: 'Close modal / go back',
  },
];

const PLAYER_SHORTCUTS: ShortcutRow[] = [
  {
    chords: [['Alt', 'G']],
    labelId: 'Ganti Game Cepat 1-ketuk',
    labelEn: '1-tap Quick Game Switcher',
  },
  {
    chords: [['Alt', 'M']],
    labelId: 'Bisukan / Nyalakan suara',
    labelEn: 'Mute / Unmute audio',
  },
  {
    chords: [['Alt', 'F']],
    labelId: 'Layar penuh',
    labelEn: 'Toggle fullscreen',
  },
  {
    chords: [['Alt', 'S']],
    labelId: 'Jepret momen PNG',
    labelEn: 'Capture PNG snapshot',
  },
  {
    chords: [['Alt', 'H']],
    labelId: 'Bantuan & Kontrol',
    labelEn: 'Help & Controls',
  },
  {
    chords: [['Esc']],
    labelId: 'Keluar dari game',
    labelEn: 'Exit game',
  },
];

const GAMEPAD_SHORTCUTS: ShortcutRow[] = [
  {
    chords: [['D-Pad'], ['Stick']],
    labelId: 'Pindah fokus kartu',
    labelEn: 'Move card focus',
  },
  {
    chords: [['A'], ['Cross']],
    labelId: 'Pilih / Main',
    labelEn: 'Select / Play',
  },
  {
    chords: [['B'], ['Circle']],
    labelId: 'Kembali / Tutup',
    labelEn: 'Back / Close',
  },
];

const Keycap: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className="inline-flex items-center whitespace-nowrap rounded-md border border-garis bg-kayu px-2 py-0.5 font-mono text-[12px] font-bold text-lampu shadow-xs">
    {children}
  </kbd>
);

const KeyCombo: React.FC<{ chords: string[][] }> = ({ chords }) => (
  <span className="inline-flex shrink-0 flex-wrap items-center justify-end gap-1">
    {chords.map((chord, cIdx) => (
      <React.Fragment key={cIdx}>
        {cIdx > 0 && (
          <span aria-hidden="true" className="px-0.5 text-[11px] font-semibold text-redup">
            /
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          {chord.map((key, kIdx) => (
            <React.Fragment key={kIdx}>
              {kIdx > 0 && (
                <span aria-hidden="true" className="text-[11px] font-bold text-redup">
                  +
                </span>
              )}
              <Keycap>{key}</Keycap>
            </React.Fragment>
          ))}
        </span>
      </React.Fragment>
    ))}
  </span>
);

const ShortcutSection: React.FC<{
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  rows: ShortcutRow[];
  t: (idText: string, enText: string) => string;
}> = ({ title, subtitle, icon: Icon, rows, t }) => (
  <section className="rounded-xl border border-garis/60 bg-panel/80 p-3.5 sm:p-4">
    <div className="mb-3 flex items-center gap-2.5 border-b border-garis/50 pb-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-lampu/30 bg-lampu/10 text-lampu">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <h3 className="truncate text-[14px] font-bold text-krem">{title}</h3>
        <p className="truncate text-[11px] text-redup">{subtitle}</p>
      </div>
    </div>

    <ul className="divide-y divide-garis/35">
      {rows.map((row, idx) => (
        <li
          key={idx}
          className="flex items-center justify-between gap-3 py-2 first:pt-0.5 last:pb-0.5"
        >
          <span className="min-w-0 text-[13px] leading-snug text-teks">
            {t(row.labelId, row.labelEn)}
          </span>
          <KeyCombo chords={row.chords} />
        </li>
      ))}
    </ul>
  </section>
);

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ open, onClose }) => {
  const { t } = useStore();
  const panelRef = useRef<HTMLDivElement>(null);

  useFocusTrap(panelRef, open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-md sm:p-4"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="wi-pop-in flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-garis/80 bg-malam shadow-[0_28px_80px_-14px_rgba(0,0,0,0.9)] ring-1 ring-lampu/15"
      >
        {/* Warm studio top filament */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full shrink-0 bg-linear-to-r from-transparent via-lampu/75 to-transparent"
        />

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-garis/60 bg-kayu/95 px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lampu/35 bg-lampu/12 text-lampu">
              <Keyboard className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="shortcuts-modal-title"
                className="font-papan truncate text-[20px] tracking-wide text-krem sm:text-[22px]"
              >
                {t('Pintasan Keyboard & Kontroler', 'Keyboard & Controller Shortcuts')}
              </h2>
              <p className="truncate text-[12px] text-redup">
                {t(
                  'Navigasi WarungIndie secepat konsol di PC maupun gamepad.',
                  'Navigate WarungIndie at console speed on desktop or gamepad.'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('Tutup daftar pintasan', 'Close shortcuts modal')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-garis/60 bg-panel text-redup transition hover:border-lampu/40 hover:bg-panel2 hover:text-krem"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 2-Column Grouped Cheat-Sheet */}
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-5">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Column 1: Storefront + Gamepad */}
            <div className="flex min-w-0 flex-col gap-4">
              <ShortcutSection
                title={t('Etalase & Navigasi', 'Storefront & Navigation')}
                subtitle={t('Berlaku di seluruh halaman toko', 'Available across the store')}
                icon={Compass}
                rows={STOREFRONT_SHORTCUTS}
                t={t}
              />

              <ShortcutSection
                title={t('Kontroler / Gamepad', 'Controller / Gamepad')}
                subtitle={t(
                  'Otomatis aktif saat Xbox / DualSense tersambung',
                  'Activates automatically with Xbox / DualSense'
                )}
                icon={Gamepad2}
                rows={GAMEPAD_SHORTCUTS}
                t={t}
              />
            </div>

            {/* Column 2: Arcade Player + Pro Tip */}
            <div className="flex min-w-0 flex-col gap-4">
              <ShortcutSection
                title={t('Di Dalam Pemutar Game', 'Inside Arcade Player')}
                subtitle={t(
                  'Kontrol cepat tanpa keluar dari game',
                  'Quick controls without leaving the game'
                )}
                icon={Play}
                rows={PLAYER_SHORTCUTS}
                t={t}
              />

              <div className="flex items-start gap-3 rounded-xl border border-lampu/25 bg-lampu/8 px-3.5 py-3 text-[12px] leading-relaxed text-teks">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-lampu" />
                <p className="min-w-0">
                  {t(
                    'Tips cepat: Di dalam Command Palette, tekan ',
                    'Pro tip: Inside the Command Palette, press '
                  )}
                  <span className="mx-0.5 inline-flex items-center gap-1 align-middle">
                    <Keycap>Shift</Keycap>
                    <span className="text-[11px] font-bold text-redup">+</span>
                    <Keycap>Enter</Keycap>
                  </span>
                  {t(
                    ' pada game yang disorot untuk langsung meluncurkannya tanpa membuka halaman detail.',
                    ' on any highlighted game to launch it immediately without opening its detail page.'
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-garis/60 bg-kayu/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
          <span className="inline-flex items-center gap-1.5 text-[12px] text-redup">
            <span>{t('Tekan', 'Press')}</span>
            <Keycap>Esc</Keycap>
            <span>{t('untuk menutup kapan saja', 'to close anytime')}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-2 inline-flex min-h-[40px] items-center justify-center rounded-xl border border-garis/70 px-4 text-[13px] font-semibold"
          >
            {t('Tutup', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
};
