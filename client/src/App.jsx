import { useCallback, useEffect, useState } from "react";
import GameScreen from "./components/GameScreen";
import RewardedAdModal from "./components/RewardedAdModal";
import { WormPiece } from "./components/Worm/WormRenderer";
import {
  AdminEconomyView,
  AchievementsView,
  AuthScreen,
  DashboardView,
  LeaderboardView,
  RewardCenterView,
  WalletHistoryView,
} from "./components/FullStackViews";
import { GAME_NAME, syncDocumentMetadata } from "./config/gameConfig";
import { WORM_SKINS, getSkinById, getWorldTheme } from "./config/skinsConfig";
import { getAllLevels } from "./game/levelManager";
import { DEFAULT_ECONOMY_CONFIG } from "./economy/economyConfig";
import { getAuthToken } from "./services/apiClient";
import { fetchCurrentPlayer, logoutPlayer } from "./services/authService";
import { fetchPlayerProgress } from "./services/gameService";
import { fetchEconomyConfig } from "./services/rewardService";
import { fetchWalletAndHistory } from "./services/walletService";
import { soundManager } from "./utils/soundManager";

const LAST_LEVEL_KEY = "apple_worm_last_level";
const UNLOCKED_LEVEL_KEY = "apple_worm_unlocked_level";
const COMPLETED_LEVELS_KEY = "apple_worm_completed_levels";
const LOCAL_WALLET_OFFSET_KEY = "aw_local_wallet_offset";

const WORLD_CHAPTERS = [
  {
    id: "all",
    label: "ALL (1–50)",
    title: "ALL WORLD CHAPTERS",
    range: [1, 50],
    badge: "50 LEVELS",
  },
  {
    id: "0",
    label: "1–10 GROVE",
    title: "CHAPTER 1 · THE ENCHANTED GROVE",
    range: [1, 10],
    badge: "TUTORIAL",
  },
  {
    id: "1",
    label: "11–20 CANYON",
    title: "CHAPTER 2 · SUNSET CANYON",
    range: [11, 20],
    badge: "EASY",
  },
  {
    id: "2",
    label: "21–30 CAVERN",
    title: "CHAPTER 3 · CRYSTAL CAVERN",
    range: [21, 30],
    badge: "MEDIUM",
  },
  {
    id: "3",
    label: "31–40 RIDGE",
    title: "CHAPTER 4 · VOLCANIC RIDGE",
    range: [31, 40],
    badge: "HARD",
  },
  {
    id: "4",
    label: "41–50 CITADEL",
    title: "CHAPTER 5 · CELESTIAL CITADEL",
    range: [41, 50],
    badge: "EXPERT",
  },
];

const WOTM_PERKS = {
  azure: {
    title: "Grove Explorer",
    rarity: "STARTER",
    power: "+10% Focus",
    winRate: "94%",
  },
  emerald: {
    title: "Forest Guardian",
    rarity: "POPULAR",
    power: "+15% Agility",
    winRate: "96%",
  },
  candy: {
    title: "Sugar Rush Striker",
    rarity: "RARE",
    power: "+20% Combo",
    winRate: "95%",
  },
  neon: {
    title: "Cyber Viper",
    rarity: "EPIC",
    power: "+25% Reflex",
    winRate: "98%",
  },
  cyborg: {
    title: "Mecha Titan",
    rarity: "MYTHIC",
    power: "+30% Armor",
    winRate: "99%",
  },
  royal: {
    title: "Sovereign Dragon",
    rarity: "LEGENDARY",
    power: "+50% Glory",
    winRate: "100%",
  },
};

const getSavedLevel = () => {
  const level = Number(localStorage.getItem(LAST_LEVEL_KEY));
  return Number.isInteger(level) && level >= 1 && level <= 50 ? level : 1;
};

const getSavedUnlockedLevel = () => {
  const level = Number(localStorage.getItem(UNLOCKED_LEVEL_KEY));
  return Number.isInteger(level) && level >= 1 && level <= 50 ? level : 1;
};

const getSavedCompletedLevels = () => {
  try {
    const levels = JSON.parse(
      localStorage.getItem(COMPLETED_LEVELS_KEY) || "[]",
    );
    return Array.isArray(levels)
      ? levels.filter(
          (level) => Number.isInteger(level) && level >= 1 && level <= 50,
        )
      : [];
  } catch {
    return [];
  }
};

const getSavedWalletOffset = () => {
  const val = Number(localStorage.getItem(LOCAL_WALLET_OFFSET_KEY));
  return Number.isFinite(val) ? val : 0;
};

function AnimatedWormShowcase({ skin, size = "md" }) {
  const tilePx = size === "lg" ? 52 : 42;

  const segments = [
    { type: "tail", connectDir: "right" },
    { type: "straight", orientation: "horizontal" },
    { type: "straight", orientation: "horizontal" },
    { type: "head", direction: "right" },
  ];

  return (
    <div className="relative flex items-center justify-center overflow-hidden py-3">
      <div
        className="pointer-events-none absolute inset-0 rounded-full opacity-35 blur-xl"
        style={{
          background: `radial-gradient(circle, ${skin.headStart}, transparent 70%)`,
        }}
      />
      <div
        className="relative flex items-center justify-center"
        style={{
          animation: "aw-worm-slither-preview 2.2s ease-in-out infinite",
        }}
      >
        {segments.map((segProps, idx) => (
          <div
            key={idx}
            className="shrink-0"
            style={{ width: `${tilePx}px`, height: `${tilePx}px` }}
          >
            <WormPiece
              segmentProps={segProps}
              skinId={skin.id}
              price={skin.price}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const [activePanel, setActivePanel] = useState("home");
  const [chapterFilter, setChapterFilter] = useState("all");

  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(null);
  const [walletData, setWalletData] = useState(null);
  const [economyConfig, setEconomyConfig] = useState(DEFAULT_ECONOMY_CONFIG);

  const [soundEnabled, setSoundEnabled] = useState(
    () => localStorage.getItem("aw_sound") !== "false",
  );
  const [musicEnabled, setMusicEnabled] = useState(
    () => localStorage.getItem("aw_music") !== "false",
  );
  const [vibrationEnabled, setVibrationEnabled] = useState(
    () => localStorage.getItem("aw_vibration") !== "false",
  );

  const [selectedLevel, setSelectedLevel] = useState(getSavedLevel);
  const [unlockedLevel, setUnlockedLevel] = useState(getSavedUnlockedLevel);
  const [completedLevels, setCompletedLevels] = useState(
    getSavedCompletedLevels,
  );

  const [activeSkinId, setActiveSkinId] = useState(
    () => localStorage.getItem("aw_active_skin") || "azure",
  );
  const [ownedSkins, setOwnedSkins] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("aw_owned_skins") || "null",
      );
      return Array.isArray(saved) && saved.length ? saved : ["azure"];
    } catch {
      return ["azure"];
    }
  });
  const [wotmNotice, setWotmNotice] = useState("");
  const [localWalletOffset, setLocalWalletOffset] =
    useState(getSavedWalletOffset);

  useEffect(() => {
    syncDocumentMetadata();
  }, []);

  const syncServerAccount = useCallback(async () => {
    try {
      const cfg = await fetchEconomyConfig();
      if (cfg?.config) setEconomyConfig(cfg.config);
    } catch {
      // Fallback to default config
    }

    if (!getAuthToken()) return;

    try {
      const [meRes, progRes, walRes] = await Promise.all([
        fetchCurrentPlayer(),
        fetchPlayerProgress(),
        fetchWalletAndHistory(),
      ]);
      if (meRes?.user) setUser(meRes.user);
      if (progRes?.progress) {
        setProgress(progRes.progress);
        setUnlockedLevel((prev) =>
          Math.max(prev, progRes.progress.currentLevel || 1),
        );
        const serverDone = (progRes.progress.completedLevels || []).map(
          (l) => l.levelId,
        );
        if (serverDone.length) {
          setCompletedLevels((prev) =>
            Array.from(new Set([...prev, ...serverDone])),
          );
        }
      }
      if (walRes) setWalletData(walRes);
    } catch {
      // Keep local progress if token expired
    }
  }, []);

  useEffect(() => {
    syncServerAccount();
  }, [syncServerAccount]);

  useEffect(() => {
    localStorage.setItem("aw_sound", String(soundEnabled));
    localStorage.setItem("aw_music", String(musicEnabled));
    localStorage.setItem("aw_vibration", String(vibrationEnabled));
    soundManager.setPreferences({
      soundEnabled,
      musicEnabled,
      vibrationEnabled,
    });
  }, [soundEnabled, musicEnabled, vibrationEnabled]);

  useEffect(() => {
    if (activePanel === "play") {
      localStorage.setItem(LAST_LEVEL_KEY, String(selectedLevel));
    }
  }, [activePanel, selectedLevel]);

  useEffect(() => {
    localStorage.setItem(UNLOCKED_LEVEL_KEY, String(unlockedLevel));
  }, [unlockedLevel]);

  useEffect(() => {
    localStorage.setItem(COMPLETED_LEVELS_KEY, JSON.stringify(completedLevels));
  }, [completedLevels]);

  useEffect(() => {
    localStorage.setItem(LOCAL_WALLET_OFFSET_KEY, String(localWalletOffset));
  }, [localWalletOffset]);

  const handleLevelComplete = (completedLevel) => {
    const isFirstTime = !completedLevels.includes(completedLevel);
    setCompletedLevels((previous) =>
      previous.includes(completedLevel)
        ? previous
        : [...previous, completedLevel],
    );
    setUnlockedLevel((previous) =>
      Math.min(50, Math.max(previous, completedLevel + 1)),
    );

    if (!user) {
      const rewardCoins = isFirstTime
        ? (economyConfig?.levelCompletionCoins ?? 25)
        : 10;
      setLocalWalletOffset((prev) => prev + rewardCoins);
    }
  };

  const handleLogout = async () => {
    await logoutPlayer();
    setUser(null);
    setProgress(null);
    setWalletData(null);
    setActivePanel("home");
  };

  const enterPlayMode = (lvl) => {
    soundManager.playClick();
    const targetLevel = typeof lvl === "number" ? lvl : unlockedLevel;
    setSelectedLevel(targetLevel);
    setActivePanel("play");
  };

  const displayCoins = Math.max(
    0,
    (walletData?.balance ?? progress?.coins ?? 0) + localWalletOffset,
  );

  const handleWotmEquipOrUnlock = (skin) => {
    setWotmNotice("");
    if (ownedSkins.includes(skin.id)) {
      soundManager.playClick();
      setActiveSkinId(skin.id);
      localStorage.setItem("aw_active_skin", skin.id);
      setWotmNotice(`Equipped ${skin.name} as your WOTM Champion!`);
      return;
    }
    if (displayCoins < skin.price) {
      soundManager.playFailure();
      setWotmNotice(`Need ${skin.price} Coins to unlock ${skin.name}!`);
      return;
    }
    soundManager.playDoubleReward();
    const updatedOwned = [...ownedSkins, skin.id];
    setOwnedSkins(updatedOwned);
    setActiveSkinId(skin.id);
    setLocalWalletOffset((prev) => prev - skin.price);
    localStorage.setItem("aw_owned_skins", JSON.stringify(updatedOwned));
    localStorage.setItem("aw_active_skin", skin.id);
    setWotmNotice(`Unlocked & Equipped ${skin.name}!`);
  };

  let savedStarsMap = {};
  try {
    savedStarsMap = JSON.parse(localStorage.getItem("aw_level_stars") || "{}");
  } catch {
    savedStarsMap = {};
  }
  const totalEarnedStars = Object.values(savedStarsMap).reduce(
    (sum, val) => sum + Number(val || 0),
    0,
  );

  const activeSkin = getSkinById(activeSkinId);
  const activePerk = WOTM_PERKS[activeSkin.id] || WOTM_PERKS.azure;
  const currentWorld = getWorldTheme(unlockedLevel);

  const menuItems = [
    {
      label: "Level Map (50)",
      sub: "5 World Chapters",
      icon: "🗺️",
      action: "levels",
    },
    {
      label: "WOTM Arena",
      sub: "Skins & Showcase",
      icon: "🐍",
      action: "wotm",
    },
    {
      label: "VELoop Rewards",
      sub: "Daily & Quests",
      icon: "🎁",
      action: "rewards",
    },
    {
      label: "Leaderboard",
      sub: "Global Rankings",
      icon: "🏆",
      action: "leaderboard",
    },
    {
      label: "Player Stats",
      sub: "Dashboard & Badges",
      icon: "📊",
      action: "dashboard",
    },
    {
      label: "Economy Vault",
      sub: "Admin & Wallet",
      icon: "🛡️",
      action: "admin",
    },
  ];

  const panelTitles = {
    wotm: "WOTM · Worm of the Match Arena",
    levels: "Adventure World Map (1–50)",
    dashboard: "Player Command Dashboard",
    rewards: "VELoop Reward Center",
    wallet: "Wallet & Transaction Ledger",
    leaderboard: "Global Hall of Fame",
    achievements: "Player Achievements",
    admin: "Admin Economy & Audit",
    settings: "Game Settings",
    help: "How to Play",
    auth: "Player Account",
  };

  if (activePanel === "play") {
    return (
      <>
        <RewardedAdModal />
        <GameScreen
          key={selectedLevel}
          level={selectedLevel}
          isAuthenticated={Boolean(user)}
          economyConfig={economyConfig}
          coinsBalance={displayCoins}
          onEconomySync={syncServerAccount}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onToggleMusic={() => setMusicEnabled((prev) => !prev)}
          onLevelComplete={handleLevelComplete}
          onNextLevel={(nextLvl) => setSelectedLevel(nextLvl)}
          onBackToLevels={() => setActivePanel("levels")}
          onExitGame={() => setActivePanel("home")}
        />
      </>
    );
  }

  return (
    <main className="relative flex min-h-[100svh] flex-col overflow-x-hidden bg-[#060919] text-white">
      <RewardedAdModal />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(rgba(56, 189, 248, 0.22) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="absolute -right-24 top-28 h-96 w-96 rounded-full bg-indigo-600/25 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-cyan-500/15 blur-[110px]" />
      </div>

      {/* ===== RESPONSIVE HEADER (COMPACT SINGLE-ROW CONTROLS ON MOBILE PORTRAIT) ===== */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl shrink-0 flex-col gap-2.5 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/40 bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 text-xl shadow-lg">
              🍎
            </div>
            <div>
              <div className="text-sm font-black tracking-wider text-emerald-300 sm:text-lg">
                {GAME_NAME}
              </div>
              <div className="text-[10px] font-bold tracking-widest text-cyan-300/75">
                ARCADE PUZZLE EDITION · v2.5
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-black text-amber-300 md:hidden">
            ★ {totalEarnedStars}/150
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center justify-between gap-1.5 md:w-auto md:justify-end md:gap-2">
          <div className="hidden items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs font-black text-amber-300 md:flex">
            ★ {totalEarnedStars}/150
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              style={{
                height: "32px",
                minWidth: "auto",
                padding: "0 10px",
                boxSizing: "border-box",
              }}
              onClick={() => setActivePanel(user ? "wallet" : "wotm")}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-amber-300/40 bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-xs font-black text-amber-200 shadow transition hover:scale-105"
            >
              💰 {displayCoins}
            </button>

            {user ? (
              <button
                type="button"
                style={{
                  height: "32px",
                  minWidth: "auto",
                  padding: "0 10px",
                  boxSizing: "border-box",
                }}
                onClick={handleLogout}
                className="inline-flex items-center whitespace-nowrap rounded-xl border border-white/15 bg-white/10 text-xs font-bold hover:bg-rose-500/30"
              >
                Logout
              </button>
            ) : (
              <button
                type="button"
                style={{
                  height: "32px",
                  minWidth: "auto",
                  padding: "0 10px",
                  boxSizing: "border-box",
                }}
                onClick={() => setActivePanel("auth")}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-emerald-300/40 bg-emerald-500/20 text-xs font-black text-emerald-200 hover:bg-emerald-500/30"
              >
                🔐 Sign In
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              style={{
                width: "32px",
                height: "32px",
                minWidth: "32px",
                maxWidth: "32px",
                flex: "0 0 32px",
                padding: 0,
                boxSizing: "border-box",
              }}
              onClick={() => {
                soundManager.playClick();
                setSoundEnabled((prev) => !prev);
              }}
              aria-label="Toggle Sound"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/10 text-xs transition hover:bg-white/20"
            >
              {soundEnabled ? "🔊" : "🔈"}
            </button>

            <button
              type="button"
              style={{
                width: "32px",
                height: "32px",
                minWidth: "32px",
                maxWidth: "32px",
                flex: "0 0 32px",
                padding: 0,
                boxSizing: "border-box",
              }}
              onClick={() => setActivePanel("help")}
              aria-label="Help"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/10 text-xs transition hover:bg-white/20"
            >
              📖
            </button>

            <button
              type="button"
              style={{
                width: "32px",
                height: "32px",
                minWidth: "32px",
                maxWidth: "32px",
                flex: "0 0 32px",
                padding: 0,
                boxSizing: "border-box",
              }}
              onClick={() => setActivePanel("settings")}
              aria-label="Settings"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/10 text-xs transition hover:bg-white/20"
            >
              ⚙️
            </button>
          </div>
        </div>
      </header>

      {/* ===== MAIN HERO & WOTM SHOWCASE ===== */}
      <section className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-5 px-4 py-3 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:py-4">
        <div className="flex flex-col gap-3.5 lg:col-span-7 lg:gap-4">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-[11px] font-extrabold tracking-widest text-cyan-200">
            <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
            {currentWorld.title} · STAGE {unlockedLevel}/50
          </div>

          <div>
            <h1 className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-2xl font-black leading-tight tracking-tight text-transparent drop-shadow sm:text-4xl lg:text-5xl">
              SLITHER, SOLVE & CONQUER THE GROVE
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Master gravity physics, push ancient stone boulders, unlock
              teleporter portals across 50 handcrafted levels, and customize
              your champion in the WOTM Arena.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
            <button
              type="button"
              onClick={() => enterPlayMode()}
              className="aw-btn-shine aw-animate-glow flex flex-1 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 px-6 py-3.5 text-base font-black tracking-wide text-slate-950 shadow-2xl transition hover:-translate-y-0.5 sm:py-4 sm:text-lg"
            >
              <span className="text-xl">▶</span>
              PLAY LEVEL {unlockedLevel}
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setActivePanel("levels");
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-cyan-300/35 bg-slate-900/80 px-5 py-3.5 text-sm font-black text-cyan-200 shadow-lg transition hover:border-cyan-300 hover:bg-slate-800 sm:py-4"
            >
              🗺️ CHAPTERS ({unlockedLevel}/50)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {menuItems.map((item) => (
              <button
                key={item.action}
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  if (
                    !user &&
                    ["dashboard", "rewards", "admin"].includes(item.action)
                  ) {
                    setActivePanel("auth");
                  } else {
                    setActivePanel(item.action);
                  }
                }}
                className="aw-gaming-card group flex flex-col items-start rounded-2xl p-3 text-left transition duration-200 hover:-translate-y-1 hover:border-emerald-400/50 sm:p-3.5"
              >
                <div className="mb-1 flex w-full items-center justify-between sm:mb-1.5">
                  <span className="text-xl transition-transform group-hover:scale-110 sm:text-2xl">
                    {item.icon}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 group-hover:text-emerald-300">
                    OPEN →
                  </span>
                </div>
                <div className="text-xs font-black text-white sm:text-sm">
                  {item.label}
                </div>
                <div className="text-[10.5px] text-slate-400 sm:text-[11px]">
                  {item.sub}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="aw-gaming-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
            <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-[10px] font-black tracking-widest text-amber-300">
                👑 WOTM · WORM OF THE MATCH
              </span>
              <span className="rounded-lg border border-purple-400/35 bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-black text-purple-200">
                {activePerk.rarity}
              </span>
            </div>

            <div className="aw-animate-float my-2 rounded-2xl border border-white/10 bg-gradient-to-b from-slate-900/90 to-slate-950/95 p-3.5 text-center shadow-inner sm:p-4">
              <AnimatedWormShowcase skin={activeSkin} size="lg" />
              <div className="mt-1.5 text-base font-black tracking-wide text-white sm:mt-2 sm:text-xl">
                {activeSkin.name}
              </div>
              <div className="text-xs font-semibold text-cyan-300">
                “{activePerk.title}” · {activeSkin.expressionLabel || "Classic"}
              </div>
            </div>

            <div className="my-2.5 grid grid-cols-3 gap-2 text-center sm:my-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                <div className="text-[10px] font-bold text-slate-400">PERK</div>
                <div className="text-xs font-black text-emerald-300">
                  {activePerk.power}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                <div className="text-[10px] font-bold text-slate-400">
                  RATING
                </div>
                <div className="text-xs font-black text-amber-300">
                  {activePerk.winRate}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-2">
                <div className="text-[10px] font-bold text-slate-400">
                  SKINS
                </div>
                <div className="text-xs font-black text-cyan-300">
                  {ownedSkins.length}/{WORM_SKINS.length}
                </div>
              </div>
            </div>

            <div className="mb-3 flex items-center justify-center gap-2">
              {WORM_SKINS.map((skin) => {
                const isEquipped = skin.id === activeSkin.id;
                const isOwned = ownedSkins.includes(skin.id);
                return (
                  <button
                    key={skin.id}
                    type="button"
                    title={`${skin.name} (${isOwned ? "Owned" : `${skin.price} Coins`})`}
                    onClick={() => handleWotmEquipOrUnlock(skin)}
                    className={`relative h-8 w-8 shrink-0 rounded-full border-2 transition ${
                      isEquipped
                        ? "scale-115 border-white shadow-[0_0_14px_rgba(255,255,255,0.8)]"
                        : "border-white/25 opacity-75 hover:scale-105 hover:opacity-100"
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${skin.headStart}, ${skin.headEnd})`,
                    }}
                  >
                    {!isOwned && (
                      <span className="absolute -bottom-1 -right-1 rounded-full bg-slate-950 px-1 text-[8px]">
                        🔒
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {wotmNotice && (
              <div className="mb-3 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-center text-xs font-bold text-emerald-200">
                ✦ {wotmNotice}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setActivePanel("wotm");
              }}
              className="w-full rounded-xl border border-purple-300/40 bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 text-xs font-black tracking-wider text-white shadow-lg transition hover:from-purple-500 hover:to-indigo-500"
            >
              🐍 CUSTOMIZE IN WOTM ARENA
            </button>
          </div>
        </div>
      </section>

      <footer className="relative z-10 px-4 py-2.5 text-center text-[10px] font-bold tracking-[0.18em] text-slate-400">
        {user
          ? `PLAYER: ${user.name.toUpperCase()} · VELOOP REWARD ENGINE CONNECTED`
          : "GUEST MODE ACTIVE · SIGN IN TO SYNC CLOUD PROGRESS & LEADERBOARD"}
      </footer>

      {/* ===== MODAL OVERLAYS (PORTRAIT & DESKTOP OPTIMIZED) ===== */}
      {activePanel !== "home" && (
        <div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-md sm:p-5">
          {activePanel === "auth" ? (
            <AuthScreen
              onAuthSuccess={(loggedInUser) => {
                setUser(loggedInUser);
                syncServerAccount();
                setActivePanel("dashboard");
              }}
              onBack={() => setActivePanel("home")}
            />
          ) : (
            <div className="aw-gaming-card relative my-auto max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-3xl p-4 text-center sm:p-7">
              <button
                type="button"
                onClick={() => setActivePanel("home")}
                aria-label="Close popup"
                className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-base font-bold text-white transition hover:bg-rose-500 sm:right-4 sm:top-4"
              >
                ✕
              </button>

              <h2 className="mb-4 pr-10 text-base font-black tracking-wide text-emerald-300 sm:text-2xl">
                {panelTitles[activePanel]}
              </h2>

              {user &&
                [
                  "dashboard",
                  "rewards",
                  "wallet",
                  "leaderboard",
                  "achievements",
                  "admin",
                ].includes(activePanel) && (
                  <div className="mb-4 flex flex-wrap justify-center gap-1.5">
                    {[
                      { id: "dashboard", label: "Dashboard" },
                      { id: "rewards", label: "Reward Center" },
                      { id: "wallet", label: "Wallet" },
                      { id: "leaderboard", label: "Leaderboard" },
                      { id: "achievements", label: "Achievements" },
                      { id: "admin", label: "Admin Economy" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActivePanel(tab.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          activePanel === tab.id
                            ? "bg-emerald-500 text-slate-950"
                            : "bg-white/10 text-indigo-100 hover:bg-white/20"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}

              <div className="mb-5">
                {activePanel === "wotm" && (
                  <div className="text-left">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs">
                      <span className="font-bold text-amber-200">
                        Active Champion: <b>{activeSkin.name}</b> (
                        {activePerk.title})
                      </span>
                      <span className="font-black text-amber-300">
                        Wallet: 💰 {displayCoins} Coins
                      </span>
                    </div>

                    {wotmNotice && (
                      <div className="mb-3 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-center text-xs font-bold text-emerald-200">
                        ✦ {wotmNotice}
                      </div>
                    )}

                    <div className="grid max-h-[54dvh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                      {WORM_SKINS.map((skin) => {
                        const owned = ownedSkins.includes(skin.id);
                        const equipped = activeSkinId === skin.id;
                        const perk = WOTM_PERKS[skin.id] || WOTM_PERKS.azure;

                        return (
                          <div
                            key={skin.id}
                            className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                              equipped
                                ? "border-emerald-400 bg-emerald-500/15 shadow-lg"
                                : "border-white/15 bg-slate-900/80 hover:border-white/30"
                            }`}
                          >
                            <div>
                              <div className="mb-2 flex items-center justify-between">
                                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-black text-cyan-200">
                                  TIER {skin.tier || 1} · {perk.rarity}
                                </span>
                                <span className="text-[11px] font-bold text-emerald-300">
                                  {perk.power}
                                </span>
                              </div>

                              <AnimatedWormShowcase skin={skin} size="md" />

                              <div className="mt-1 text-center">
                                <div className="text-sm font-black text-white">
                                  {skin.name}
                                </div>
                                <div className="text-[11px] font-semibold text-amber-200/90">
                                  {skin.expressionLabel || "Classic Style"}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {perk.title} · Win Rate {perk.winRate}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleWotmEquipOrUnlock(skin)}
                              className={`mt-3 w-full rounded-xl py-2.5 text-xs font-black tracking-wider transition ${
                                equipped
                                  ? "bg-emerald-500 text-slate-950"
                                  : owned
                                    ? "bg-blue-600 text-white hover:bg-blue-500"
                                    : "bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 hover:brightness-110"
                              }`}
                            >
                              {equipped
                                ? "✓ EQUIPPED IN WOTM"
                                : owned
                                  ? "EQUIP CHAMPION"
                                  : `UNLOCK · 💰 ${skin.price}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activePanel === "dashboard" && (
                  <DashboardView
                    user={user}
                    progress={progress}
                    onNavigate={setActivePanel}
                    onPlayLevel={(lvl) => enterPlayMode(lvl)}
                  />
                )}

                {activePanel === "rewards" && (
                  <RewardCenterView
                    walletData={walletData}
                    economyConfig={economyConfig}
                    onRefreshEconomy={syncServerAccount}
                  />
                )}

                {activePanel === "wallet" && (
                  <WalletHistoryView walletData={walletData} />
                )}

                {activePanel === "leaderboard" && <LeaderboardView />}

                {activePanel === "achievements" && (
                  <AchievementsView
                    unlockedIds={progress?.achievements || []}
                  />
                )}

                {activePanel === "admin" && (
                  <AdminEconomyView
                    onConfigUpdated={(cfg) => setEconomyConfig(cfg)}
                  />
                )}

                {activePanel === "settings" && (
                  <div className="space-y-3 text-left">
                    {[
                      {
                        label: "Music",
                        description: "Background synth melody",
                        enabled: musicEnabled,
                        toggle: () => setMusicEnabled((prev) => !prev),
                      },
                      {
                        label: "Sound",
                        description: "13 game action sound effects",
                        enabled: soundEnabled,
                        toggle: () => setSoundEnabled((prev) => !prev),
                      },
                      {
                        label: "Vibration",
                        description: "Mobile haptic feedback",
                        enabled: vibrationEnabled,
                        toggle: () => setVibrationEnabled((prev) => !prev),
                      },
                    ].map((setting) => (
                      <div
                        key={setting.label}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5"
                      >
                        <div>
                          <p className="font-bold text-white">
                            {setting.label}
                          </p>
                          <p className="text-xs text-indigo-200">
                            {setting.description}
                          </p>
                        </div>
                        <button
                          onClick={setting.toggle}
                          type="button"
                          className={`rounded-xl px-4 py-1.5 text-xs font-black ${
                            setting.enabled
                              ? "bg-emerald-500 text-slate-950"
                              : "bg-rose-500/80 text-white"
                          }`}
                        >
                          {setting.enabled ? "ON" : "OFF"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {activePanel === "help" && (
                  <div className="space-y-2.5 text-left text-xs">
                    <div className="rounded-xl bg-white/5 p-3">
                      <b className="text-emerald-300">1. Move & Grow:</b> Use
                      Arrow keys, WASD, D-pad, or Swipe on the board. Every
                      apple grows your worm by 1 segment.
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                      <b className="text-emerald-300">
                        2. Master Obstacles & Gravity:
                      </b>{" "}
                      Push stone blocks into pits, glide on ice tiles, use
                      teleporters, and collect keys before entering the portal.
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                      <b className="text-emerald-300">
                        3. WOTM & VELoop Rewards:
                      </b>{" "}
                      Unlock rare skins in the WOTM Arena and earn VELoop coins
                      across all 50 levels.
                    </div>
                  </div>
                )}

                {activePanel === "levels" &&
                  (() => {
                    const allLevels = getAllLevels();
                    const activeChapter =
                      WORLD_CHAPTERS.find((c) => c.id === chapterFilter) ||
                      WORLD_CHAPTERS[0];
                    const filteredLevels = allLevels.filter(
                      (lvl) =>
                        lvl.id >= activeChapter.range[0] &&
                        lvl.id <= activeChapter.range[1],
                    );

                    return (
                      <div>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-bold text-cyan-200">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{
                                background: `linear-gradient(135deg, ${activeSkin.headStart}, ${activeSkin.headEnd})`,
                              }}
                            />
                            {activeSkin.name}
                          </span>
                          <span className="rounded-full border border-amber-300/30 bg-amber-500/15 px-3 py-1 font-bold text-amber-300">
                            ★ {totalEarnedStars} / 150 Stars
                          </span>
                          <span className="font-bold text-emerald-300">
                            {unlockedLevel} / 50 Unlocked
                          </span>
                        </div>

                        <div className="mb-3 h-2 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                            style={{ width: `${(unlockedLevel / 50) * 100}%` }}
                          />
                        </div>

                        <div className="mb-3 flex flex-wrap justify-center gap-1.5">
                          {WORLD_CHAPTERS.map((ch) => (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => {
                                soundManager.playClick();
                                setChapterFilter(ch.id);
                              }}
                              className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                                chapterFilter === ch.id
                                  ? "bg-emerald-400 text-slate-950 shadow-md"
                                  : "border border-white/15 bg-white/5 text-indigo-200 hover:bg-white/15"
                              }`}
                            >
                              {ch.label}
                            </button>
                          ))}
                        </div>

                        <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[11px]">
                          <span className="font-black tracking-wider text-cyan-200">
                            {activeChapter.title}
                          </span>
                          <span className="rounded-md bg-purple-500/30 px-2 py-0.5 font-extrabold text-purple-200">
                            {activeChapter.badge}
                          </span>
                        </div>

                        <div className="grid max-h-[48dvh] grid-cols-5 gap-2 overflow-y-auto pr-1 sm:gap-2.5">
                          {filteredLevels.map((lvl) => {
                            const levelNum = lvl.id;
                            const unlocked = levelNum <= unlockedLevel;
                            const serverLvl = (
                              progress?.completedLevels || []
                            ).find((item) => item.levelId === levelNum);
                            const stars =
                              serverLvl?.stars ||
                              savedStarsMap[levelNum] ||
                              (completedLevels.includes(levelNum) ? 3 : 0);

                            const featureIcon =
                              lvl.teleporters?.length > 0
                                ? "🌀"
                                : lvl.iceTiles?.length > 0
                                  ? "❄️"
                                  : lvl.breakableBlocks?.length > 0
                                    ? "🧱"
                                    : lvl.blocks?.length > 0
                                      ? "🪨"
                                      : lvl.objective === "key_gate"
                                        ? "🗝️"
                                        : lvl.objective === "rescue"
                                          ? "🧚"
                                          : "🍎";

                            return (
                              <button
                                key={levelNum}
                                type="button"
                                disabled={!unlocked}
                                onClick={() => {
                                  if (unlocked) {
                                    enterPlayMode(levelNum);
                                  }
                                }}
                                className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border font-bold transition ${
                                  unlocked
                                    ? stars > 0
                                      ? "border-amber-300/70 bg-gradient-to-b from-emerald-500 to-emerald-800 text-white shadow-md hover:scale-105"
                                      : "border-emerald-300/60 bg-gradient-to-b from-emerald-400 to-teal-700 text-white hover:scale-105"
                                    : "cursor-not-allowed border-white/10 bg-white/5 text-indigo-300/50"
                                }`}
                              >
                                {unlocked && (
                                  <span className="absolute right-1.5 top-1 text-[10px]">
                                    {featureIcon}
                                  </span>
                                )}
                                <span className="text-base font-black">
                                  {unlocked ? levelNum : "🔒"}
                                </span>
                                <span className="text-[9px] tracking-wider text-amber-200">
                                  {stars > 0
                                    ? "★".repeat(stars) + "☆".repeat(3 - stars)
                                    : unlocked
                                      ? "PLAY"
                                      : "LOCK"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
              </div>

              <button
                onClick={() => setActivePanel("home")}
                className="rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-8 py-2.5 text-xs font-black shadow-lg transition hover:scale-105"
              >
                Back to Main Menu
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default App;
