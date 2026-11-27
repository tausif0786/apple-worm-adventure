import { useEffect, useState } from "react";
import GameScreen from "./components/GameScreen";

const LAST_LEVEL_KEY = "apple_worm_last_level";
const UNLOCKED_LEVEL_KEY = "apple_worm_unlocked_level";
const COMPLETED_LEVELS_KEY = "apple_worm_completed_levels";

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

function App() {
  const [activePanel, setActivePanel] = useState("home");

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  const [selectedLevel, setSelectedLevel] = useState(getSavedLevel);
  const [unlockedLevel, setUnlockedLevel] = useState(getSavedUnlockedLevel);
  const [completedLevels, setCompletedLevels] = useState(
    getSavedCompletedLevels,
  );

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

  const handleLevelComplete = (completedLevel) => {
    setCompletedLevels((previous) =>
      previous.includes(completedLevel)
        ? previous
        : [...previous, completedLevel],
    );

    setUnlockedLevel((previous) =>
      Math.min(50, Math.max(previous, completedLevel + 1)),
    );
  };

  const handleBackToLevels = () => {
    setActivePanel("levels");
  };

  const menuItems = [
    { label: "Play Adventure", icon: "▶", action: "play" },
    { label: "Level Selection", icon: "🗺️", action: "levels" },
    { label: "Settings", icon: "⚙️", action: "settings" },
    { label: "How to Play", icon: "📖", action: "help" },
  ];

  const panelTitles = {
    play: "Your Adventure Awaits!",
    levels: "Choose Your Adventure",
    settings: "Game Settings",
    help: "How to Play",
  };

  const panelDescriptions = {
    play: "Get ready to collect apples, overcome obstacles and discover magical portals!",
    levels:
      "Your level selection and progression system will be available here.",
    settings:
      "Game audio, music and other preferences will be configured here.",
    help: "Guide your worm using the movement controls. Collect apples to grow, avoid walls and spikes, and reach the magical portal to complete the level.",
  };

  if (activePanel === "play") {
    return (
      <GameScreen
        level={selectedLevel}
        onLevelComplete={handleLevelComplete}
        onBackToLevels={handleBackToLevels}
      />
    );
  }

  return (
    <main className="relative flex min-h-[100svh] flex-col overflow-hidden bg-gradient-to-b from-[#101b45] via-[#151b43] to-[#080d24] text-white md:h-[100svh] md:min-h-0">
      {/* Magical background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-purple-600/20 blur-[100px]" />
        <div className="absolute -right-20 top-40 h-80 w-80 rounded-full bg-cyan-500/20 blur-[100px]" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-green-500/10 blur-[100px]" />
      </div>

      {/* Decorative elements */}
      <div className="pointer-events-none absolute left-5 top-24 text-3xl opacity-70 sm:left-8 sm:text-4xl">
        ✨
      </div>

      <div className="pointer-events-none absolute right-5 top-32 text-2xl opacity-70 sm:right-12 sm:top-40 sm:text-3xl">
        🌟
      </div>

      <div className="pointer-events-none absolute bottom-24 left-5 text-2xl opacity-60 sm:bottom-32 sm:left-16 sm:text-3xl">
        🍄
      </div>

      <div className="pointer-events-none absolute bottom-20 right-5 text-3xl opacity-60 sm:bottom-24 sm:right-20 sm:text-4xl">
        💎
      </div>

      {/* Header */}
      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between px-4 sm:px-8">
        <div className="text-base font-black tracking-wide text-green-300 sm:text-xl">
          🍃 ADVENTURE WORLD
        </div>

        <div className="flex gap-2 sm:gap-3">
          <button
            onClick={() => setActivePanel("settings")}
            aria-label="Settings"
            className="rounded-xl border border-white/20 bg-white/10 p-2 text-lg transition hover:bg-white/20 sm:p-3 sm:text-xl"
          >
            ⚙️
          </button>

          <button
            onClick={() => setSoundEnabled((previous) => !previous)}
            aria-label={soundEnabled ? "Mute sound" : "Enable sound"}
            className="rounded-xl border border-white/20 bg-white/10 p-2 text-lg transition hover:bg-white/20 sm:p-3 sm:text-xl"
          >
            {soundEnabled ? "🔊" : "🔇"}
          </button>
        </div>
      </header>

      {/* Main content */}
      <section className="relative z-10 mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col items-center justify-center gap-2 px-4 py-2 sm:gap-3 sm:px-6 md:py-1">
        {/* Game title */}
        <div className="shrink-0 text-center">
          <div className="mb-0 text-4xl drop-shadow-[0_0_20px_rgba(163,230,53,0.5)] sm:text-5xl">
            🍎
          </div>

          <h1 className="text-3xl font-black leading-tight tracking-wide sm:text-5xl">
            <span className="text-green-300 drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]">
              APPLE WORM
            </span>
            <br />
            <span className="text-amber-300 drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]">
              ADVENTURE
            </span>
          </h1>

          <p className="mt-1 text-[10px] tracking-[0.2em] text-cyan-200 sm:text-sm sm:tracking-[0.25em]">
            EXPLORE THE MAGICAL FOREST
          </p>
        </div>

        {/* Game world preview */}
        <div className="relative h-24 w-full max-w-2xl shrink-0 sm:h-32">
          <div className="absolute bottom-0 h-8 w-full rounded-2xl border border-green-300/30 bg-gradient-to-b from-green-500/30 to-green-950/70 shadow-[0_0_40px_rgba(34,197,94,0.2)] sm:h-10" />

          <div className="absolute bottom-8 left-[8%] h-10 w-20 rounded-t-xl border-t-4 border-green-300 bg-gradient-to-b from-amber-700 to-amber-950 shadow-lg sm:h-14 sm:w-28 sm:border-t-8" />

          <div className="absolute bottom-8 right-[8%] h-12 w-24 rounded-t-xl border-t-4 border-green-300 bg-gradient-to-b from-amber-700 to-amber-950 shadow-lg sm:h-20 sm:w-32 sm:border-t-8" />

          <div className="absolute bottom-9 right-[13%] text-4xl drop-shadow-[0_0_18px_rgba(34,211,238,0.9)] sm:bottom-10 sm:text-5xl">
            🌀
          </div>

          <div className="absolute bottom-9 left-[30%] flex items-center gap-1 text-2xl drop-shadow-lg sm:bottom-10 sm:text-3xl">
            <span>🐛</span>
            <span>🍎</span>
          </div>

          <div className="absolute bottom-1 left-[20%] text-xl sm:text-2xl">
            🍄
          </div>

          <div className="absolute bottom-1 right-[24%] text-xl sm:text-2xl">
            ✨
          </div>
        </div>

        {/* Menu buttons */}
        <div className="flex w-full max-w-sm shrink-0 flex-col gap-2 sm:gap-2.5">
          {menuItems.map((item, index) => (
            <button
              key={item.action}
              onClick={() => setActivePanel(item.action)}
              className={`group flex min-h-12 items-center justify-center gap-3 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-bold shadow-xl transition duration-200 hover:-translate-y-1 hover:scale-[1.02] active:scale-95 sm:min-h-14 sm:rounded-2xl sm:text-lg ${
                index === 0
                  ? "bg-gradient-to-r from-green-500 to-emerald-600 shadow-green-500/20 hover:from-green-400 hover:to-emerald-500"
                  : "bg-gradient-to-r from-[#39275f] to-[#202c58] hover:from-purple-600 hover:to-indigo-600"
              }`}
            >
              <span className="text-xl sm:text-2xl">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* Footer */}
        <p className="shrink-0 pt-1 text-[10px] tracking-widest text-indigo-200/60 sm:text-xs">
          A MAGICAL ADVENTURE BEGINS
        </p>
      </section>

      {/* Interactive popup */}
      {activePanel !== "home" && (
        <div className="fixed inset-0 z-20 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:p-5">
          <div className="relative my-auto w-full max-w-md rounded-3xl border border-purple-300/30 bg-gradient-to-b from-[#252653] to-[#11152f] p-6 text-center shadow-2xl sm:p-7">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActivePanel("home")}
              aria-label="Close popup"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xl font-bold text-white transition hover:rotate-90 hover:bg-red-500"
            >
              ✕
            </button>
            <h2 className="mb-5 pr-10 text-2xl font-black text-green-300">
              {" "}
              {panelTitles[activePanel]}
            </h2>
            {activePanel === "settings" ? (
              <div className="mb-7 space-y-4 text-left">
                {[
                  {
                    label: "Music",
                    description: "Background music",
                    enabled: musicEnabled,
                    toggle: () => setMusicEnabled((previous) => !previous),
                  },
                  {
                    label: "Sound",
                    description: "Game sound effects",
                    enabled: soundEnabled,
                    toggle: () => setSoundEnabled((previous) => !previous),
                  },
                  {
                    label: "Vibration",
                    description: "Device vibration feedback",
                    enabled: vibrationEnabled,
                    toggle: () => setVibrationEnabled((previous) => !previous),
                  },
                ].map((setting) => (
                  <div
                    key={setting.label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
                  >
                    <div>
                      <p className="font-bold text-white">{setting.label}</p>
                      <p className="text-xs text-indigo-200">
                        {setting.description}
                      </p>
                    </div>

                    {/* Compact 3D ON/OFF toggle */}
                    <button
                      onClick={setting.toggle}
                      type="button"
                      role="switch"
                      aria-checked={setting.enabled}
                      aria-label={`${setting.label} ${setting.enabled ? "on" : "off"}`}
                      className={`relative flex h-8 w-[70px] shrink-0 items-center rounded-full border border-white/20 p-[3px] shadow-inner transition-all duration-300 ${
                        setting.enabled
                          ? "justify-end bg-gradient-to-b from-green-400 to-green-700 shadow-green-500/30"
                          : "justify-start bg-gradient-to-b from-red-400 to-red-700 shadow-red-500/30"
                      }`}
                    >
                      <span
                        className={`absolute text-[10px] font-black text-white ${
                          setting.enabled ? "left-2" : "right-2"
                        }`}
                      >
                        {setting.enabled ? "ON" : "OFF"}
                      </span>

                      <span className="relative z-10 h-6 w-6 rounded-full border border-white/70 bg-gradient-to-br from-white via-gray-100 to-gray-300 shadow-[0_2px_5px_rgba(0,0,0,0.4)] transition-transform duration-300" />
                    </button>
                  </div>
                ))}
              </div>
            ) : activePanel === "help" ? (
              <div className="mb-7 space-y-3 text-left">
                {[
                  {
                    icon: "🎮",
                    title: "Move Your Worm",
                    description:
                      "Use the directional controls during a level to move your worm one step at a time.",
                  },
                  {
                    icon: "🍎",
                    title: "Collect Apples",
                    description:
                      "Collect apples to increase your worm's length and progress through the level.",
                  },
                  {
                    icon: "⚠️",
                    title: "Avoid Obstacles",
                    description:
                      "Watch out for walls, spikes and dangerous areas while planning your path.",
                  },
                  {
                    icon: "🌀",
                    title: "Reach the Portal",
                    description:
                      "Complete the level by guiding your worm to the magical exit portal.",
                  },
                ].map((item, index) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-500/20 text-2xl">
                      {item.icon}
                    </span>

                    <div>
                      <p className="font-bold text-green-300">
                        {index + 1}. {item.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-indigo-100">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : activePanel === "levels" ? (
              <div className="mb-7">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-bold text-cyan-200">
                    YOUR PROGRESS
                  </p>
                  <p className="text-sm font-bold text-green-300">
                    {unlockedLevel} / 50 Unlocked
                  </p>
                </div>

                <div className="mb-5 h-3 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-green-400 to-cyan-400 transition-all duration-500"
                    style={{ width: `${(unlockedLevel / 50) * 100}%` }}
                  />{" "}
                </div>

                <div className="grid grid-cols-5 gap-3">
                  {Array.from({ length: 50 }, (_, index) => {
                    const level = index + 1;
                    const unlocked = level <= unlockedLevel;

                    return (
                      <button
                        key={level}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          if (unlocked) {
                            setSelectedLevel(level);
                            setActivePanel("play");
                          }
                        }}
                        aria-label={
                          unlocked
                            ? `Play level ${level}`
                            : `Level ${level} locked`
                        }
                        className={`flex aspect-square flex-col items-center justify-center rounded-xl border font-bold transition ${
                          unlocked
                            ? "border-green-300/60 bg-gradient-to-b from-green-400 to-emerald-700 text-white shadow-lg shadow-green-500/20 hover:scale-105"
                            : "cursor-not-allowed border-white/10 bg-white/5 text-indigo-300/50"
                        }`}
                      >
                        <span className="text-lg">
                          {unlocked ? level : "🔒"}
                        </span>
                        <span className="text-[10px]">
                          {completedLevels.includes(level)
                            ? "✓ DONE"
                            : unlocked
                              ? "PLAY"
                              : level}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mb-7 text-sm leading-6 text-indigo-100">
                {panelDescriptions[activePanel]}
              </p>
            )}
            <button
              onClick={() => setActivePanel("home")}
              className="rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-8 py-3 font-bold shadow-lg transition hover:scale-105"
            >
              Back to Main Menu
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
