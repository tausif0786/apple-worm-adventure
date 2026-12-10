import { useEffect, useState } from "react";
import { GAME_NAME } from "../config/gameConfig";
import { AD_PLACEMENTS, REWARD_BUTTON_STATES } from "../economy/rewardTypes";
import { loginPlayer, registerPlayer } from "../services/authService";
import { showRewardedAd } from "../services/ads/adService";
import {
  claimDailyStreakReward,
  fetchAdminEconomyAudit,
  updateAdminEconomyConfig,
} from "../services/rewardService";
import { fetchGlobalLeaderboard } from "../services/gameService";
import { spendCoins } from "../services/walletService";
import { soundManager } from "../utils/soundManager";

const ACHIEVEMENT_CATALOG = [
  {
    id: "FIRST_APPLE",
    title: "First Apple",
    desc: "Collect your first apple",
    icon: "🍎",
  },
  {
    id: "WORM_BEGINNER",
    title: "Worm Beginner",
    desc: "Complete 5 levels",
    icon: "🐛",
  },
  {
    id: "PORTAL_FINDER",
    title: "Portal Finder",
    desc: "Complete 10 levels",
    icon: "🌀",
  },
  {
    id: "MASTER_SOLVER",
    title: "Master Solver",
    desc: "Complete 25 levels",
    icon: "🧠",
  },
  {
    id: "WORM_LEGEND",
    title: "Worm Legend",
    desc: "Complete all 50 levels",
    icon: "👑",
  },
  {
    id: "PERFECT_ROUTE",
    title: "Perfect Route",
    desc: "Earn 3 stars on any level",
    icon: "⭐",
  },
  {
    id: "APPLE_COLLECTOR",
    title: "Apple Collector",
    desc: "Collect 500 total apples",
    icon: "🧺",
  },
  {
    id: "STAR_COLLECTOR",
    title: "Star Collector",
    desc: "Earn 100 total stars",
    icon: "🌟",
  },
  {
    id: "AD_SMART",
    title: "Ad Smart",
    desc: "Use a verified rewarded feature",
    icon: "🎬",
  },
  {
    id: "ECONOMY_EXPLORER",
    title: "Economy Explorer",
    desc: "Complete 3+ rewarded opportunities",
    icon: "💎",
  },
];

export function AuthScreen({ initialMode = "login", onAuthSuccess, onBack }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      soundManager.playClick();
      const res =
        mode === "register"
          ? await registerPlayer({ name, email, password })
          : await loginPlayer({ email, password });
      onAuthSuccess?.(res.user);
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-indigo-300/30 bg-gradient-to-b from-[#1e2654] to-[#0f1430] p-6 text-white shadow-2xl sm:p-8">
      <div className="mb-4 text-center">
        <div className="text-3xl">🍎</div>
        <h2 className="mt-1 text-2xl font-black text-green-300">{GAME_NAME}</h2>
        <p className="text-xs text-indigo-200">
          {mode === "register"
            ? "Create a VELoop Player Account to sync progress & wallet"
            : "Sign in to load your cloud progress, wallet & leaderboard"}
        </p>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-black/30 p-1">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            mode === "login" ? "bg-indigo-600 text-white" : "text-indigo-200"
          }`}
        >
          LOGIN
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            mode === "register" ? "bg-indigo-600 text-white" : "text-indigo-200"
          }`}
        >
          REGISTER
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 text-left">
        {mode === "register" && (
          <div>
            <label className="text-xs font-bold text-indigo-200">
              Player Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tausif"
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-green-400"
            />
          </div>
        )}

        <div>
          <label className="text-xs font-bold text-indigo-200">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="player@veloop.io"
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-green-400"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-indigo-200">
            Password (min 8 chars)
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-green-400"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-400/40 bg-red-500/15 p-2.5 text-xs text-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 py-3 text-sm font-black text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
        >
          {loading
            ? "PLEASE WAIT..."
            : mode === "register"
              ? "CREATE ACCOUNT"
              : "LOGIN & SYNC"}
        </button>
      </form>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mt-4 w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold text-indigo-200 hover:bg-white/10"
        >
          ← Back to Menu
        </button>
      )}
    </div>
  );
}

export function DashboardView({ user, progress, onNavigate, onPlayLevel }) {
  const completedCount = progress?.completedLevels?.length || 0;
  const stats = [
    {
      label: "CURRENT LEVEL",
      value: `LEVEL ${progress?.currentLevel || 1}`,
      color: "text-green-300",
    },
    {
      label: "COMPLETED",
      value: `${completedCount} / 50`,
      color: "text-cyan-300",
    },
    {
      label: "TOTAL STARS",
      value: `${progress?.totalStars || 0} ★`,
      color: "text-amber-300",
    },
    {
      label: "TOTAL SCORE",
      value: (progress?.totalScore || 0).toLocaleString(),
      color: "text-purple-300",
    },
    {
      label: "WALLET COINS",
      value: (progress?.coins || 0).toLocaleString(),
      color: "text-yellow-300",
    },
    {
      label: "APPLES EATEN",
      value: progress?.applesCollected || 0,
      color: "text-rose-300",
    },
    {
      label: "BEST STREAK",
      value: `${progress?.bestStreak || 0} DAYS`,
      color: "text-emerald-300",
    },
    {
      label: "REWARDED ADS",
      value: progress?.rewardedAdsWatched || 0,
      color: "text-sky-300",
    },
  ];

  return (
    <div className="space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 p-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-cyan-200">
            PLAYER DASHBOARD · {GAME_NAME}
          </p>
          <h3 className="text-xl font-black text-white">
            Welcome back, {user?.name || "Adventurer"}!
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onPlayLevel(progress?.currentLevel || 1)}
          className="rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-5 py-2.5 text-xs font-black text-white shadow-lg hover:scale-105"
        >
          ▶ CONTINUE LEVEL {progress?.currentLevel || 1}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/10 bg-white/5 p-3.5"
          >
            <p className="text-[10px] font-bold tracking-wider text-indigo-200">
              {item.label}
            </p>
            <p className={`mt-1 text-lg font-black ${item.color}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("rewards")}
          className="rounded-xl border border-amber-300/30 bg-amber-500/15 p-3 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
        >
          🎁 Reward Center
        </button>
        <button
          type="button"
          onClick={() => onNavigate("wallet")}
          className="rounded-xl border border-yellow-300/30 bg-yellow-500/15 p-3 text-xs font-bold text-yellow-200 hover:bg-yellow-500/25"
        >
          💰 Wallet & Ledger
        </button>
        <button
          type="button"
          onClick={() => onNavigate("leaderboard")}
          className="rounded-xl border border-cyan-300/30 bg-cyan-500/15 p-3 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
        >
          🏆 Leaderboard
        </button>
        <button
          type="button"
          onClick={() => onNavigate("achievements")}
          className="rounded-xl border border-purple-300/30 bg-purple-500/15 p-3 text-xs font-bold text-purple-200 hover:bg-purple-500/25"
        >
          🎖️ Achievements ({progress?.achievements?.length || 0}/10)
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h4 className="mb-2 text-xs font-black tracking-wider text-indigo-200">
          RECENT GAME HISTORY
        </h4>
        {!progress?.gameHistory?.length ? (
          <p className="text-xs text-indigo-200/70">
            Complete a level while logged in to record verified session history.
          </p>
        ) : (
          <div className="max-h-40 space-y-2 overflow-y-auto">
            {progress.gameHistory.slice(0, 8).map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-xl bg-black/25 px-3 py-2 text-xs"
              >
                <span className="font-bold text-green-300">
                  Level {item.levelId} · {"★".repeat(item.stars || 1)}
                </span>
                <span className="text-indigo-100">
                  Score {item.score} · {item.moves} moves · +{item.coinsEarned}{" "}
                  coins
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function RewardCenterView({
  walletData,
  economyConfig,
  onRefreshEconomy,
}) {
  const [cooldownSec, setCooldownSec] = useState(0);
  const [busyPlacement, setBusyPlacement] = useState("");
  const [bannerMsg, setBannerMsg] = useState(null);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = setTimeout(() => setCooldownSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldownSec]);

  const limitReached =
    (walletData?.todayAdCount || 0) >=
    (walletData?.dailyAdCap || economyConfig?.maxRewardedAdsPerDay || 15);

  const getButtonState = (enabledFlag = true) => {
    if (!enabledFlag) return REWARD_BUTTON_STATES.AD_UNAVAILABLE;
    if (limitReached) return REWARD_BUTTON_STATES.LIMIT_REACHED;
    if (cooldownSec > 0) return REWARD_BUTTON_STATES.COOLDOWN;
    return REWARD_BUTTON_STATES.AVAILABLE;
  };

  const handleWatchRewarded = async (placement) => {
    setBannerMsg(null);
    setBusyPlacement(placement);
    try {
      const result = await showRewardedAd({ placement });
      soundManager.playDoubleReward();
      setCooldownSec(economyConfig?.minSecondsBetweenRewardedAds || 15);
      setBannerMsg({
        type: "success",
        text: `REWARD CLAIMED! +${result.coinsGranted || 1} granted · New Balance: ${result.coinsBalance} Coins`,
      });
      await onRefreshEconomy?.();
    } catch (err) {
      if (err.retryAfterSeconds) setCooldownSec(err.retryAfterSeconds);
      setBannerMsg({ type: "error", text: err.message });
    } finally {
      setBusyPlacement("");
    }
  };

  const handleDailyStreak = async () => {
    setBannerMsg(null);
    try {
      const res = await claimDailyStreakReward();
      soundManager.playCoinReward();
      setBannerMsg({
        type: "success",
        text: `Day ${res.streakDays} Streak Claimed! +${res.coinsEarned} Coins`,
      });
      await onRefreshEconomy?.();
    } catch (err) {
      setBannerMsg({ type: "error", text: err.message });
    }
  };

  const handleSpend = async (item) => {
    setBannerMsg(null);
    try {
      const res = await spendCoins(item);
      soundManager.playBooster();
      setBannerMsg({
        type: "success",
        text: `Purchased ${item} for ${res.coinsSpent} Coins · Balance: ${res.newBalance}`,
      });
      await onRefreshEconomy?.();
    } catch (err) {
      setBannerMsg({ type: "error", text: err.message });
    }
  };

  const opportunities = [
    {
      placement: AD_PLACEMENTS.DAILY_REWARD,
      title: "Daily Rewarded Bonus",
      reward: `+${economyConfig?.dailyChallengeCoins || 100} Coins`,
      enabled: true,
    },
    {
      placement: AD_PLACEMENTS.DOUBLE_COINS,
      title: "Double Coins Boost",
      reward: `${economyConfig?.doubleCoinsMultiplier || 2}x Coins`,
      enabled: economyConfig?.doubleCoinsEnabled !== false,
    },
    {
      placement: AD_PLACEMENTS.HINT,
      title: "Free Route Hint",
      reward: "Unlock Hint",
      enabled: economyConfig?.hintEnabled !== false,
    },
    {
      placement: AD_PLACEMENTS.BOOSTER,
      title: "Magic Booster Pack",
      reward: "Obstacle Remover",
      enabled: true,
    },
  ];

  return (
    <div className="space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/30 bg-amber-500/10 p-4">
        <div>
          <p className="text-xs font-bold text-amber-200">
            VELOOP REWARD CENTER
          </p>
          <p className="text-lg font-black text-white">
            Wallet: {(walletData?.balance || 0).toLocaleString()} Coins
          </p>
        </div>
        <div className="text-right text-xs text-indigo-100">
          <p>
            Today's Ads: <b>{walletData?.todayAdCount || 0}</b> /{" "}
            {walletData?.dailyAdCap || 15}
          </p>
          <p>Streak: {walletData?.streakDays || 0} Days</p>
        </div>
      </div>

      {bannerMsg && (
        <div
          className={`rounded-xl border p-3 text-xs font-bold ${
            bannerMsg.type === "success"
              ? "border-green-400/40 bg-green-500/20 text-green-200"
              : "border-red-400/40 bg-red-500/20 text-red-200"
          }`}
        >
          {bannerMsg.text}
        </div>
      )}

      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3.5">
        <div>
          <p className="text-sm font-bold text-white">Daily Check-In Streak</p>
          <p className="text-xs text-indigo-200">
            Controlled daily bonus (Day 1: 25 → Day 7: 60 coins)
          </p>
        </div>
        <button
          type="button"
          disabled={walletData?.dailyClaimedToday}
          onClick={handleDailyStreak}
          className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-black text-white disabled:opacity-40"
        >
          {walletData?.dailyClaimedToday ? "COMPLETED" : "CLAIM DAILY"}
        </button>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-black tracking-wider text-indigo-200">
          TODAY'S REWARDED AD OPPORTUNITIES
        </p>
        {opportunities.map((opp) => {
          const btnState = getButtonState(opp.enabled);
          const disabled =
            btnState !== REWARD_BUTTON_STATES.AVAILABLE ||
            busyPlacement === opp.placement;

          return (
            <div
              key={opp.placement}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5"
            >
              <div>
                <p className="text-sm font-bold text-white">{opp.title}</p>
                <p className="text-xs text-green-300">{opp.reward}</p>
              </div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => handleWatchRewarded(opp.placement)}
                className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-3.5 py-2 text-xs font-black text-white disabled:opacity-45"
              >
                {busyPlacement === opp.placement
                  ? "VERIFYING..."
                  : btnState === REWARD_BUTTON_STATES.COOLDOWN
                    ? `COOLDOWN (${cooldownSec}s)`
                    : btnState === REWARD_BUTTON_STATES.AVAILABLE
                      ? "WATCH AD"
                      : btnState}
              </button>
            </div>
          );
        })}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-black tracking-wider text-indigo-200">
          SPEND COINS ON UTILITIES
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleSpend("HINT")}
            className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-center text-xs font-bold hover:bg-white/20"
          >
            💡 Hint (-{economyConfig?.hintCostCoins || 50})
          </button>
          <button
            type="button"
            onClick={() => handleSpend("EXTRA_UNDO")}
            className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-center text-xs font-bold hover:bg-white/20"
          >
            ↶ Undo (-{economyConfig?.extraUndoCostCoins || 40})
          </button>
          <button
            type="button"
            onClick={() => handleSpend("BOOSTER")}
            className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-center text-xs font-bold hover:bg-white/20"
          >
            ⚡ Booster (-{economyConfig?.boosterCostCoins || 100})
          </button>
        </div>
      </div>
    </div>
  );
}

export function WalletHistoryView({ walletData }) {
  return (
    <div className="space-y-4 text-left">
      <div className="rounded-2xl border border-yellow-300/30 bg-yellow-500/10 p-4">
        <p className="text-xs font-bold text-yellow-200">
          PLAYER WALLET BALANCE
        </p>
        <p className="text-2xl font-black text-white">
          💰 {(walletData?.balance || 0).toLocaleString()} Coins
        </p>
      </div>

      <div>
        <p className="mb-2 text-xs font-black tracking-wider text-indigo-200">
          REWARDED AD LEDGER (IDEMPOTENT)
        </p>
        <div className="max-h-36 space-y-1.5 overflow-y-auto">
          {(walletData?.rewardHistory || []).map((tx) => (
            <div
              key={tx._id}
              className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs"
            >
              <span className="font-bold text-white">
                {tx.rewardType} ({tx.status})
              </span>
              <span className="text-green-300">
                {tx.status === "GRANTED" ? `✓ +${tx.amount}` : "✕ Rejected"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-black tracking-wider text-indigo-200">
          WALLET DOUBLE-ENTRY TRANSACTIONS
        </p>
        <div className="max-h-40 space-y-1.5 overflow-y-auto">
          {(walletData?.walletHistory || []).map((tx) => (
            <div
              key={tx._id}
              className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs"
            >
              <div>
                <p className="font-bold text-white">{tx.source}</p>
                <p className="text-[10px] text-indigo-200">
                  {tx.balanceBefore} → {tx.balanceAfter}
                </p>
              </div>
              <span
                className={`font-black ${
                  tx.type === "CREDIT" ? "text-green-300" : "text-rose-300"
                }`}
              >
                {tx.type === "CREDIT" ? "+" : "-"}
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LeaderboardView() {
  const [rows, setRows] = useState([]);
  const [personal, setPersonal] = useState(null);

  useEffect(() => {
    fetchGlobalLeaderboard()
      .then((res) => {
        setRows(res.leaderboard || []);
        setPersonal(res.personalRank || null);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-4 text-left">
      {personal && (
        <div className="flex items-center justify-between rounded-2xl border border-cyan-300/40 bg-cyan-500/15 p-3.5 text-xs">
          <div>
            <p className="font-bold text-cyan-200">YOUR GLOBAL RANK</p>
            <p className="text-lg font-black text-white">
              #{personal.rank} · {personal.name}
            </p>
          </div>
          <div className="text-right">
            <p className="font-black text-green-300">{personal.score} PTS</p>
            <p className="text-amber-300">{personal.stars} ★</p>
          </div>
        </div>
      )}

      <div className="max-h-64 space-y-2 overflow-y-auto">
        {rows.map((player) => (
          <div
            key={player.userId}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-black text-amber-300">#{player.rank}</span>
              <span className="font-bold text-white">{player.name}</span>
            </div>
            <span className="font-bold text-green-300">
              {player.score} pts · {player.stars}★
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AchievementsView({ unlockedIds = [] }) {
  const unlockedSet = new Set(unlockedIds);

  return (
    <div className="max-h-80 space-y-2.5 overflow-y-auto text-left">
      {ACHIEVEMENT_CATALOG.map((ach) => {
        const done = unlockedSet.has(ach.id);
        return (
          <div
            key={ach.id}
            className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
              done
                ? "border-green-400/40 bg-green-500/15"
                : "border-white/10 bg-white/5 opacity-65"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{ach.icon}</span>
              <div>
                <p className="text-xs font-black text-white">{ach.title}</p>
                <p className="text-[11px] text-indigo-200">{ach.desc}</p>
              </div>
            </div>
            <span className="text-xs font-black text-green-300">
              {done ? "✓ UNLOCKED" : "LOCKED"}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function AdminEconomyView({ onConfigUpdated }) {
  const [audit, setAudit] = useState(null);
  const [form, setForm] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    fetchAdminEconomyAudit()
      .then((res) => {
        setAudit(res.metrics);
        setForm(res.config);
      })
      .catch((err) => setStatusMsg(err.message));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await updateAdminEconomyConfig({
        levelCompletionCoins: Number(form.levelCompletionCoins),
        doubleCoinsMultiplier: Number(form.doubleCoinsMultiplier),
        doubleScoreMultiplier: Number(form.doubleScoreMultiplier),
        extraMoves: Number(form.extraMoves),
        maxRewardedAdsPerDay: Number(form.maxRewardedAdsPerDay),
        minSecondsBetweenRewardedAds: Number(form.minSecondsBetweenRewardedAds),
        reviveEnabled: Boolean(form.reviveEnabled),
      });
      setForm(res.config);
      setStatusMsg("Economy config saved & applied live!");
      onConfigUpdated?.(res.config);
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  if (!audit || !form) {
    return (
      <p className="text-xs text-indigo-200">
        {statusMsg || "Loading Admin Economy Audit..."}
      </p>
    );
  }

  return (
    <div className="max-h-96 space-y-4 overflow-y-auto text-left">
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-xl bg-white/5 p-3">
          <p className="text-indigo-200">Today Opportunities</p>
          <p className="text-lg font-black text-cyan-300">
            {audit.todayAdOpportunities}
          </p>
        </div>
        <div className="rounded-xl bg-white/5 p-3">
          <p className="text-indigo-200">Completed Ads</p>
          <p className="text-lg font-black text-green-300">
            {audit.todayCompletedRewardedAds} ({audit.rewardedAdCompletionRate})
          </p>
        </div>
        <div className="rounded-xl bg-white/5 p-3">
          <p className="text-indigo-200">Today Coins Granted</p>
          <p className="text-lg font-black text-amber-300">
            +{audit.todayCoinsGranted}
          </p>
        </div>
        <div className="rounded-xl bg-white/5 p-3">
          <p className="text-indigo-200">Today Coins Spent</p>
          <p className="text-lg font-black text-rose-300">
            -{audit.todayCoinsSpent}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs"
      >
        <p className="font-black text-green-300">REMOTE ECONOMY CONTROLS</p>
        <div className="grid grid-cols-2 gap-2">
          <label>
            Level Coins
            <input
              type="number"
              value={form.levelCompletionCoins}
              onChange={(e) =>
                setForm({ ...form, levelCompletionCoins: e.target.value })
              }
              className="mt-1 w-full rounded-lg bg-black/40 px-2.5 py-1.5 text-white"
            />
          </label>
          <label>
            Daily Ad Cap
            <input
              type="number"
              value={form.maxRewardedAdsPerDay}
              onChange={(e) =>
                setForm({ ...form, maxRewardedAdsPerDay: e.target.value })
              }
              className="mt-1 w-full rounded-lg bg-black/40 px-2.5 py-1.5 text-white"
            />
          </label>
          <label>
            Cooldown (sec)
            <input
              type="number"
              value={form.minSecondsBetweenRewardedAds}
              onChange={(e) =>
                setForm({
                  ...form,
                  minSecondsBetweenRewardedAds: e.target.value,
                })
              }
              className="mt-1 w-full rounded-lg bg-black/40 px-2.5 py-1.5 text-white"
            />
          </label>
          <label>
            Extra Moves
            <input
              type="number"
              value={form.extraMoves}
              onChange={(e) => setForm({ ...form, extraMoves: e.target.value })}
              className="mt-1 w-full rounded-lg bg-black/40 px-2.5 py-1.5 text-white"
            />
          </label>
        </div>
        {statusMsg && <p className="font-bold text-green-300">{statusMsg}</p>}
        <button
          type="submit"
          className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 py-2.5 font-black text-white"
        >
          UPDATE SERVER ECONOMY CONFIG
        </button>
      </form>
    </div>
  );
}
