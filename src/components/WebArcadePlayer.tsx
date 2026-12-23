import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ChevronRight,
  Clock,
  ExternalLink,
  Gamepad2,
  Headphones,
  HelpCircle,
  Keyboard,
  Lock,
  Maximize,
  Menu,
  Monitor,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShoppingCart,
  Smartphone,
  Sun,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';
import { trackEvent } from '../lib/analytics';
import { playStereoAudioCheck, shareGameChallenge } from '../lib/communityApi';

type SidebarTab = 'panduan' | 'pencapaian' | 'episode';

export const WebArcadePlayer: React.FC = () => {
  const {
    games,
    activePlayerGameId,
    closeWebGame,
    launchWebGame,
    incrementPlaytime,
    addToCart,
    isOwnedPaid,
    openGameDetail,
    liveTelemetry,
    unlockedAchievements,
    getGameAchievementProgress,
    isMobileDevice,
    showToast,
  } = useStore();

  const playableGames = games.filter((g) => Boolean(g.playUrl));
  const game = games.find((g) => g.id === activePlayerGameId);

  const [viewport, setViewport] = useState<'mobile' | 'theater'>('mobile');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('panduan');
  const [lightsOff, setLightsOff] = useState(false);
  const [gamma, setGamma] = useState<number>(1);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [cheatsheetOpen, setCheatsheetOpen] = useState(false);
  const [immersiveMobile, setImmersiveMobile] = useState(false);
  const [dismissedDesktopWarn, setDismissedDesktopWarn] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setSessionSeconds(0);
    setReloadKey(0);
    setGamma(1);
    setCheatsheetOpen(false);
    setDismissedDesktopWarn(false);
    const nextGame = games.find((g) => g.id === activePlayerGameId);
    if (nextGame) {
      setViewport(nextGame.preferredViewport === 'desktop' ? 'theater' : 'mobile');
      setImmersiveMobile(isMobileDevice && nextGame.deviceOptimization === 'mobile');
    }
  }, [activePlayerGameId, games, isMobileDevice]);

  useEffect(() => {
    if (!activePlayerGameId) return;
    let buffered = 0;
    const interval = setInterval(() => {
      setSessionSeconds((s) => s + 1);
      incrementPlaytime(activePlayerGameId, 1);
      buffered += 1;
      if (buffered >= 30) {
        trackEvent('playtime', { gameId: activePlayerGameId, valueNum: buffered });
        buffered = 0;
      }
    }, 1000);
    return () => {
      clearInterval(interval);
      if (buffered >= 5) {
        trackEvent('playtime', { gameId: activePlayerGameId, valueNum: buffered });
      }
    };
  }, [activePlayerGameId]);

  useEffect(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { target: 'warungindie-bridge', type: 'WI_SET_GAMMA', value: gamma },
        '*'
      );
    } catch {
      // ignore
    }
  }, [gamma, reloadKey, activePlayerGameId]);

  useEffect(() => {
    if (!activePlayerGameId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWebGame();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePlayerGameId, closeWebGame]);

  if (!game || !game.playUrl) return null;

  const currentIdx = playableGames.findIndex((g) => g.id === game.id);
  const nextEpisode = playableGames[(currentIdx + 1) % playableGames.length];
  const mins = String(Math.floor(sessionSeconds / 60)).padStart(2, '0');
  const secs = String(sessionSeconds % 60).padStart(2, '0');
  const ownedPaid = isOwnedPaid(game.id);
  const achProg = getGameAchievementProgress(game.id);
  const telemetry = liveTelemetry?.gameId === game.id ? liveTelemetry : null;

  const cycleGamma = () => {
    setGamma((g) => (g === 1 ? 1.18 : g === 1.18 ? 1.35 : 1));
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const handleAudioCheck = () => {
    const ok = playStereoAudioCheck();
    showToast(
      ok
        ? '🎧 Tes Stereo: Nada Kiri → Kanan → Tengah berbunyi!'
        : 'Audio browser belum aktif, klik layar dulu.'
    );
  };

  const handleShareSession = async () => {
    const mode = await shareGameChallenge({
      title: game.title,
      slug: game.slug,
      playtimeMinutes: Math.max(1, Math.floor(sessionSeconds / 60)),
    });
    showToast(
      mode === 'shared'
        ? 'Tantangan dibagikan ke temanmu!'
        : `Teks tantangan & link ${game.title} disalin ke clipboard!`
    );
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col transition-colors duration-300 ${
        lightsOff ? 'bg-black' : 'bg-[#0e141b]'
      }`}
    >
      {/* Floating minimal pill in Fullscreen Immersive Mobile Mode */}
      {immersiveMobile ? (
        <div className="fixed top-2 right-2 z-50 flex items-center gap-1.5">
          <button
            onClick={() => setCheatsheetOpen((v) => !v)}
            className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#66c0f4]/40 bg-[#171a21]/85 text-[#66c0f4] backdrop-blur"
            title="Panduan Kontrol"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          <button
            onClick={() => setImmersiveMobile(false)}
            className="inline-flex h-8 items-center gap-1 rounded-[2px] border border-[#f5a623]/50 bg-[#171a21]/85 px-2.5 text-[11px] font-semibold text-white backdrop-blur"
          >
            <Menu className="h-3.5 w-3.5 text-[#f5a623]" />
            Menu
          </button>
          <button
            onClick={closeWebGame}
            className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#b33939]/90 text-white"
            title="Keluar Game"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        /* Top Steam In-Game Overlay Bar (#171a21) */
        <header
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 sm:px-4 transition-opacity duration-300 ${
            lightsOff
              ? 'border-black bg-black/95 opacity-55 hover:opacity-100'
              : 'border-black/70 bg-[#171a21]'
          }`}
        >
        <div className="flex items-center gap-2.5">
          <button
            onClick={closeWebGame}
            className="inline-flex items-center gap-1 rounded-[2px] bg-[#2a333f] px-3 py-1.5 text-[12px] font-semibold text-[#c7d5e0] transition hover:bg-[#b33939] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            Keluar
          </button>

          <div className="hidden h-5 w-px bg-white/10 sm:block" />

          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#59bf40]" />
            <h2 className="text-[14px] font-semibold text-white">{game.title}</h2>
            <span
              className={`hidden rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase sm:inline ${
                game.deviceOptimization === 'desktop'
                  ? 'bg-[#2a475e] text-[#66c0f4]'
                  : 'bg-[#163326] text-[#7ee868]'
              }`}
            >
              {game.deviceOptimization === 'desktop' ? '🖥️ Desktop Opt' : '📱 Mobile Opt'}
            </span>
          </div>

          {telemetry && (
            <div className="hidden items-center gap-2 rounded-[2px] bg-[#0f1922] px-2.5 py-1 font-mono-tech text-[11px] xl:inline-flex">
              <Activity className="h-3.5 w-3.5 text-[#f5a623]" />
              <span className="text-white">{telemetry.clock}</span>
              <span className="text-[#3d4450]">|</span>
              <span className="text-[#8f98a0]">
                {telemetry.primaryLabel}:{' '}
                <strong className="text-[#f5a623]">{telemetry.primaryValue}</strong>
              </span>
              <span className="text-[#3d4450]">|</span>
              <span className="text-[#8f98a0]">
                {telemetry.secondaryLabel}:{' '}
                <strong className="text-[#66c0f4]">{telemetry.secondaryValue}</strong>
              </span>
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="hidden items-center gap-1.5 rounded-[2px] bg-[#232a35] px-2 py-1 text-[12px] md:flex">
            <Gamepad2 className="h-3.5 w-3.5 text-[#f5a623]" />
            <select
              value={game.id}
              onChange={(e) => launchWebGame(e.target.value)}
              className="bg-transparent text-[12px] text-[#c7d5e0] focus:outline-none"
            >
              {playableGames.map((pg) => (
                <option key={pg.id} value={pg.id} className="bg-[#171a21]">
                  {pg.episodeCode ? `${pg.episodeCode.split('/')[0]} — ` : ''}
                  {pg.title}
                </option>
              ))}
            </select>
          </div>

          {nextEpisode && (
            <button
              onClick={() => launchWebGame(nextEpisode.id)}
              title={`Lanjut Marathon: ${nextEpisode.title}`}
              className="hidden items-center gap-1 rounded-[2px] bg-[#2a475e] px-2.5 py-1.5 text-[11px] font-semibold text-[#66c0f4] transition hover:bg-[#3a6384] hover:text-white sm:inline-flex"
            >
              Ep. Berikutnya
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}

          <div className="inline-flex items-center gap-1 rounded-[2px] bg-[#0f1922] px-2 py-1.5 font-mono-tech text-[11px] text-[#59bf40]">
            <Clock className="h-3.5 w-3.5" />
            {mins}:{secs}
          </div>

          <button
            onClick={() => {
              setLightsOff((v) => !v);
              if (!lightsOff) setSidebarOpen(false);
            }}
            title="Mode Gelap Total"
            className={`inline-flex h-8 items-center gap-1 rounded-[2px] px-2 text-[11px] font-semibold transition ${
              lightsOff
                ? 'bg-[#f5a623] text-[#171a21]'
                : 'bg-[#232a35] text-[#c7d5e0] hover:bg-[#2f3947]'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">{lightsOff ? 'Lampu Mati' : 'Gelap'}</span>
          </button>

          <button
            onClick={cycleGamma}
            title="Atur Gamma Layar"
            className={`inline-flex h-8 items-center gap-1 rounded-[2px] px-2 font-mono-tech text-[11px] font-semibold transition ${
              gamma > 1
                ? 'bg-[#2a475e] text-[#66c0f4]'
                : 'bg-[#232a35] text-[#c7d5e0] hover:bg-[#2f3947]'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            {Math.round(gamma * 100)}%
          </button>

          <div className="flex items-center rounded-[2px] bg-[#0f1922] p-0.5">
            <button
              onClick={() => setViewport('mobile')}
              title="Mode HP"
              className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-1 text-[11px] font-semibold ${
                viewport === 'mobile'
                  ? 'bg-[#66c0f4] text-[#171a21]'
                  : 'text-[#8f98a0] hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">HP</span>
            </button>
            <button
              onClick={() => setViewport('theater')}
              title="Mode Lebar"
              className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-1 text-[11px] font-semibold ${
                viewport === 'theater'
                  ? 'bg-[#66c0f4] text-[#171a21]'
                  : 'text-[#8f98a0] hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lebar</span>
            </button>
          </div>

          <button
            onClick={() => setCheatsheetOpen((v) => !v)}
            title="Panduan Kontrol & Cek Headphone"
            className={`inline-flex h-8 items-center gap-1 rounded-[2px] px-2 text-[11px] font-semibold transition ${
              cheatsheetOpen
                ? 'bg-[#66c0f4] text-[#171a21]'
                : 'bg-[#232a35] text-[#c7d5e0] hover:bg-[#2f3947] hover:text-white'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kontrol</span>
          </button>

          <button
            onClick={handleAudioCheck}
            title="Tes Stereo Headphone (Kiri → Kanan)"
            className="hidden h-8 items-center gap-1 rounded-[2px] bg-[#232a35] px-2 text-[11px] font-semibold text-[#f5a623] hover:bg-[#2f3947] sm:inline-flex"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Tes Audio</span>
          </button>

          <button
            onClick={handleShareSession}
            title="Bagikan / Tantang Teman"
            className="hidden h-8 items-center gap-1 rounded-[2px] bg-[#232a35] px-2 text-[11px] font-semibold text-[#66c0f4] hover:bg-[#2f3947] md:inline-flex"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>

          {isMobileDevice && (
            <button
              onClick={() => setImmersiveMobile(true)}
              title="Layar Penuh HP (Sembunyikan Bar Atas)"
              className="inline-flex h-8 items-center gap-1 rounded-[2px] bg-[#4c6b22] px-2 text-[11px] font-semibold text-[#beee11]"
            >
              <Smartphone className="h-3.5 w-3.5" />
              Penuh
            </button>
          )}

          <button
            onClick={() => setReloadKey((k) => k + 1)}
            title="Muat Ulang"
            className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#232a35] text-[#c7d5e0] hover:bg-[#2f3947] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={handleFullscreen}
            title="Layar Penuh"
            className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#232a35] text-[#c7d5e0] hover:bg-[#2f3947] hover:text-white"
          >
            <Maximize className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="hidden h-8 items-center gap-1 rounded-[2px] bg-[#232a35] px-2.5 text-[11px] font-semibold text-[#c7d5e0] hover:bg-[#2f3947] hover:text-white lg:inline-flex"
          >
            {sidebarOpen ? (
              <PanelRightClose className="h-3.5 w-3.5" />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5" />
            )}
            Overlay
          </button>
        </div>
      </header>
      )}

      {/* Subtle warning when playing a Desktop-Optimized 3D game on a Mobile screen */}
      {isMobileDevice && game.deviceOptimization === 'desktop' && !dismissedDesktopWarn && (
        <div className="flex items-center justify-between gap-2 border-b border-[#f5a623]/40 bg-[#2a1f10] px-3 py-2 text-[11px] text-[#ffd584]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#f5a623]" />
            <span>
              <strong>Info Perangkat:</strong> {game.title} optimal di PC (Mouse &amp; Keyboard).
              Kamu tetap bisa mencobanya di sini atau putar HP ke mode landscape.
            </span>
          </div>
          <button
            onClick={() => setDismissedDesktopWarn(true)}
            className="shrink-0 rounded-[2px] bg-[#f5a623]/20 px-2 py-0.5 text-[10px] font-bold text-[#f5a623]"
          >
            Mengerti
          </button>
        </div>
      )}

      {/* Main Play Stage + Steam Overlay Right Sidebar */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div
          ref={stageRef}
          onClick={() => iframeRef.current?.focus()}
          className={`relative flex flex-1 items-center justify-center overflow-auto ${
            immersiveMobile ? 'p-0' : 'p-2 sm:p-4'
          } ${lightsOff ? 'bg-black' : 'bg-[#0b1016]'}`}
        >
          <div
            className={`relative overflow-hidden bg-black shadow-2xl transition-all duration-300 ${
              immersiveMobile
                ? 'h-full w-full border-0'
                : viewport === 'mobile'
                  ? 'h-full max-h-[820px] w-full max-w-[430px] border-2 border-[#2a475e]'
                  : 'h-full w-full max-w-5xl border border-[#2a475e]'
            }`}
          >
            <iframe
              ref={iframeRef}
              key={`${game.id}-${reloadKey}`}
              src={game.playUrl}
              title={`Main ${game.title} di WarungIndie`}
              className="h-full w-full border-0"
              allow="autoplay; fullscreen; pointer-lock; microphone"
            />
          </div>

          {/* Quick In-Game Control Cheatsheet + Stereo Headphone Test Modal */}
          {cheatsheetOpen && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setCheatsheetOpen(false);
              }}
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md border border-[#3a6e8c] bg-[#1b2838] p-4 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Keyboard className="h-4 w-4 text-[#66c0f4]" />
                    <h3 className="text-[14px] font-semibold text-white">
                      Panduan Cepat — {game.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => setCheatsheetOpen(false)}
                    className="p-1 text-[#8f98a0] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {game.keymaps.map((km, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 bg-[#121b26] px-2.5 py-2 text-[12px]"
                    >
                      <kbd className="shrink-0 rounded-[2px] border border-[#2a475e] bg-[#1b2838] px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#66c0f4]">
                        {km.key}
                      </kbd>
                      <span className="text-[#c7d5e0]">{km.action}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <button
                    onClick={handleAudioCheck}
                    className="steam-btn-blue flex flex-1 items-center justify-center gap-1.5 rounded-[2px] py-2 text-[12px] font-semibold"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Tes Stereo Headphone
                  </button>
                  <button
                    onClick={handleShareSession}
                    className="wi-btn-instant flex flex-1 items-center justify-center gap-1.5 rounded-[2px] py-2 text-[12px] font-extrabold"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Tantang Teman
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Steam Shift+Tab Style Right Overlay */}
        {sidebarOpen && (
          <aside className="hidden w-80 shrink-0 flex-col justify-between overflow-y-auto border-l border-black/60 bg-[#171d25] p-3.5 lg:flex">
            <div className="space-y-3.5">
              {/* Tab Bar */}
              <div className="grid grid-cols-3 bg-[#0f141a] p-0.5 text-[11px] font-semibold">
                <button
                  onClick={() => setSidebarTab('panduan')}
                  className={`py-1.5 transition ${
                    sidebarTab === 'panduan'
                      ? 'bg-[#2a475e] text-white'
                      : 'text-[#8f98a0] hover:text-white'
                  }`}
                >
                  Panduan
                </button>
                <button
                  onClick={() => setSidebarTab('pencapaian')}
                  className={`py-1.5 transition ${
                    sidebarTab === 'pencapaian'
                      ? 'bg-[#2a475e] text-white'
                      : 'text-[#8f98a0] hover:text-white'
                  }`}
                >
                  Trofi ({achProg.unlocked}/{achProg.total})
                </button>
                <button
                  onClick={() => setSidebarTab('episode')}
                  className={`py-1.5 transition ${
                    sidebarTab === 'episode'
                      ? 'bg-[#2a475e] text-white'
                      : 'text-[#8f98a0] hover:text-white'
                  }`}
                >
                  {playableGames.length} Game
                </button>
              </div>

              {sidebarTab === 'panduan' && (
                <>
                  {telemetry && (
                    <div className="bg-[#1b2838] p-3">
                      <div className="flex items-center justify-between font-mono-tech text-[10px] font-bold text-[#66c0f4]">
                        <span className="inline-flex items-center gap-1">
                          <Activity className="h-3 w-3 text-[#59bf40]" />
                          TELEMETRI BRIDGE LIVE
                        </span>
                        <span className="uppercase text-[#59bf40]">{telemetry.status}</span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-1.5 font-mono-tech">
                        <div className="bg-black/40 px-2.5 py-1.5">
                          <div className="text-[9px] uppercase text-[#8f98a0]">JAM</div>
                          <div className="text-xs font-bold text-white">{telemetry.clock}</div>
                        </div>
                        <div className="bg-black/40 px-2.5 py-1.5">
                          <div className="text-[9px] uppercase text-[#8f98a0]">
                            {telemetry.primaryLabel}
                          </div>
                          <div className="text-xs font-bold text-[#f5a623]">
                            {telemetry.primaryValue}
                          </div>
                        </div>
                        <div className="col-span-2 flex items-center justify-between bg-black/40 px-2.5 py-1.5">
                          <span className="text-[9px] uppercase text-[#8f98a0]">
                            {telemetry.secondaryLabel}
                          </span>
                          <span className="text-xs font-bold text-[#66c0f4]">
                            {telemetry.secondaryValue}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2 bg-[#1b2838] p-2.5 text-[11px] text-[#c7d5e0]">
                    <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-[#f5a623]" />
                    <div>
                      <strong className="text-white">Audio:</strong> {game.specs.audio}
                    </div>
                  </div>

                  <div className="border-l-2 border-[#f5a623] bg-[#131920] p-3">
                    <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold text-[#f5a623]">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      PANTANGAN UTAMA
                    </div>
                    <ul className="mt-2 space-y-1.5 text-[12px] leading-snug text-[#c7d5e0]">
                      {game.rulesOrFeatures.map((rule, idx) => (
                        <li key={idx} className="flex gap-1.5">
                          <span className="font-mono-tech font-bold text-[#66c0f4]">
                            {idx + 1}.
                          </span>
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#131920] p-3">
                    <div className="mb-2 flex items-center gap-1.5 font-mono-tech text-[10px] font-bold text-[#66c0f4]">
                      <Keyboard className="h-3.5 w-3.5" />
                      KONTROL CEPAT
                    </div>
                    <div className="space-y-1.5">
                      {game.keymaps.map((km, i) => (
                        <div key={i} className="flex items-start gap-2 text-[11px]">
                          <kbd className="shrink-0 rounded-[2px] border border-[#2a475e] bg-[#1b2838] px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#66c0f4]">
                            {km.key}
                          </kbd>
                          <span className="text-[#c7d5e0]">{km.action}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {sidebarTab === 'pencapaian' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                      <Trophy className="h-4 w-4 text-[#66c0f4]" />
                      Pencapaian Game Ini
                    </span>
                    <span className="font-mono-tech text-[#8f98a0]">
                      {achProg.unlocked}/{achProg.total}
                    </span>
                  </div>
                  {game.achievements.map((ach) => {
                    const unlocked = Boolean(unlockedAchievements[ach.id]);
                    return (
                      <div
                        key={ach.id}
                        className={`flex items-start gap-2.5 p-2.5 ${
                          unlocked ? 'bg-[#21374a]' : 'bg-[#12171e] opacity-70'
                        }`}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/10 bg-[#171a21] text-base">
                          {unlocked ? ach.icon : <Lock className="h-3.5 w-3.5 text-[#556772]" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[12px] font-semibold text-white">{ach.title}</div>
                          <div className="mt-0.5 text-[11px] leading-snug text-[#8f98a0]">
                            {ach.description}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {sidebarTab === 'episode' && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold tracking-wider text-[#8f98a0] uppercase">
                    Semua Game Web Live ({playableGames.length})
                  </div>
                  {playableGames.map((pg) => {
                    const p = getGameAchievementProgress(pg.id);
                    return (
                      <button
                        key={pg.id}
                        onClick={() => launchWebGame(pg.id)}
                        className={`flex w-full items-center gap-2.5 p-2 text-left transition ${
                          pg.id === game.id
                            ? 'bg-[#2a475e] text-white'
                            : 'bg-[#12171e] text-[#aeb5be] hover:bg-[#1e2936] hover:text-white'
                        }`}
                      >
                        <img
                          src={pg.coverImage}
                          alt={pg.title}
                          className="h-9 w-16 shrink-0 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[12px] font-semibold">{pg.title}</div>
                          <div className="mt-0.5 flex items-center justify-between font-mono-tech text-[10px]">
                            <span className="text-[#66c0f4]">{pg.episodeCode?.split('/')[0]}</span>
                            <span className="text-[#f5a623]">
                              🏆 {p.unlocked}/{p.total}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
              {!ownedPaid && (
                <button
                  onClick={() => {
                    closeWebGame();
                    addToCart({
                      id: game.id,
                      type: 'game',
                      title: `${game.title} (Supporter Pack)`,
                      priceIdr: game.priceIdr,
                      originalPriceIdr: game.originalPriceIdr,
                      coverImage: game.coverImage,
                      subtitle: game.subtitle,
                    });
                  }}
                  className="steam-btn-green flex w-full items-center justify-center gap-1.5 rounded-[2px] py-2 text-[12px] font-semibold"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Beli Supporter Pack — {formatIdr(game.priceIdr)}
                </button>
              )}
              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    closeWebGame();
                    openGameDetail(game.slug);
                  }}
                  className="flex-1 rounded-[2px] bg-[#232a35] py-1.5 text-[11px] font-semibold text-[#c7d5e0] hover:bg-[#2f3947] hover:text-white"
                >
                  Halaman Toko
                </button>
                <a
                  href={game.playUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1 rounded-[2px] bg-[#232a35] px-2.5 py-1.5 text-[11px] text-[#8f98a0] hover:text-white"
                >
                  <ExternalLink className="h-3 w-3" />
                  Tab Baru
                </a>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
