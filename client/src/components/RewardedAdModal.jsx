import { useEffect, useState } from "react";
import { GAME_NAME } from "../config/gameConfig";
import { subscribeToAdPlayer } from "../services/ads/adProviderAdapter";

const PLACEMENT_TITLES = {
  REVIVE: "Revive From Last Safe Checkpoint",
  DOUBLE_SCORE: "2X Level Score Multiplier",
  DOUBLE_COINS: "2X Level Coins Multiplier",
  EXTRA_MOVES: "+5 Extra Moves Recovery",
  HINT: "Unlock Smart Route Hint",
  BOOSTER: "Magic Obstacle Remover Booster",
  DAILY_REWARD: "Daily Bonus Coins Reward",
};

export default function RewardedAdModal() {
  const [adSession, setAdSession] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    return subscribeToAdPlayer((session) => {
      setAdSession(session);
      setSecondsLeft(session?.durationSeconds || 3);
    });
  }, []);

  useEffect(() => {
    if (!adSession?.open || secondsLeft <= 0) return;
    const timer = setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [adSession, secondsLeft]);

  if (!adSession?.open) return null;

  const canClaim = secondsLeft === 0;

  const handleClaim = () => {
    const callback = adSession.onComplete;
    setAdSession(null);
    callback?.();
  };

  const handleCloseEarly = () => {
    const callback = adSession.onCloseEarly;
    setAdSession(null);
    callback?.();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-amber-300/40 bg-gradient-to-b from-[#1e2959] to-[#0d132e] p-6 text-center text-white shadow-2xl">
        <div className="mb-2 flex items-center justify-between text-xs font-bold tracking-wider text-amber-300">
          <span>VELOOP REWARDED AD</span>
          <span>ID: {adSession.adEventId?.slice(-8)}</span>
        </div>

        <div className="my-4 rounded-2xl border border-white/15 bg-gradient-to-br from-indigo-900/70 via-purple-900/50 to-cyan-900/60 p-6">
          <div className="mb-2 text-4xl">🎬</div>
          <p className="text-xs uppercase tracking-widest text-cyan-200">
            {GAME_NAME} · SPONSORED PARTNER
          </p>
          <h3 className="mt-1 text-lg font-black text-white">
            {PLACEMENT_TITLES[adSession.placement] || adSession.placement}
          </h3>
          <p className="mt-3 text-xs text-indigo-200">
            {canClaim
              ? "Ad finished! Click below to verify and claim your server-backed reward."
              : `Reward unlocks in ${secondsLeft}s...`}
          </p>
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-black/40">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-green-400 transition-all duration-700"
              style={{
                width: `${((3 - secondsLeft) / 3) * 100}%`,
              }}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCloseEarly}
            className="flex-1 rounded-xl border border-red-400/40 bg-red-500/15 py-3 text-xs font-bold text-red-200 transition hover:bg-red-500/25"
          >
            ✕ Close Early (No Reward)
          </button>

          <button
            type="button"
            disabled={!canClaim}
            onClick={handleClaim}
            className="flex-1 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 py-3 text-xs font-black text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {canClaim ? "✓ Claim Verified Reward" : `Wait (${secondsLeft}s)`}
          </button>
        </div>
      </div>
    </div>
  );
}
