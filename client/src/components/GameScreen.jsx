import { useEffect, useReducer, useRef, useState } from "react";
import { syncDocumentMetadata } from "../config/gameConfig";
import { getWorldTheme } from "../config/skinsConfig";
import { getLevelById } from "../game/levelManager";
import { createInitialGameState, gameReducer } from "../game/gameEngine";
import { AD_PLACEMENTS } from "../economy/rewardTypes";
import {
  completeServerGameSession,
  startServerGameSession,
  syncServerCheckpoint,
} from "../services/gameService";
import { showRewardedAd } from "../services/ads/adService";
import { soundManager } from "../utils/soundManager";
import { SnakeSvgDefs, getSegmentProps, WormPiece } from "./Worm/WormRenderer";
import "./GameScreen.css";

const detectMobileDevice = () => {
  if (typeof window === "undefined") return false;
  const coarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches;
  const hasTouch = (navigator.maxTouchPoints || 0) > 0;
  const mobileUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent || "",
    );
  return Boolean(
    coarsePointer || hasTouch || mobileUA || window.innerWidth <= 920,
  );
};

function GameScreen({
  level = 1,
  isAuthenticated = false,
  economyConfig,
  onEconomySync,
  soundEnabled = true,
  musicEnabled = true,
  onToggleSound,
  onToggleMusic,
  onLevelComplete,
  onNextLevel,
  onBackToLevels,
  onExitGame,
}) {
  const levelConfig = getLevelById(level);
  const worldTheme = getWorldTheme(level);

  const [game, dispatch] = useReducer(
    gameReducer,
    levelConfig,
    createInitialGameState,
  );
  const [particles, setParticles] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [serverResult, setServerResult] = useState(null);
  const [rewardBusy, setRewardBusy] = useState(false);
  const [rewardNotice, setRewardNotice] = useState("");
  const [doubleScoreClaimed, setDoubleScoreClaimed] = useState(false);
  const [doubleCoinsClaimed, setDoubleCoinsClaimed] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(detectMobileDevice);
  const [isFullscreen, setIsFullscreen] = useState(() =>
    Boolean(document.fullscreenElement),
  );
  const [isLandscape, setIsLandscape] = useState(
    () =>
      window.matchMedia?.("(orientation: landscape)")?.matches ||
      window.innerWidth > window.innerHeight,
  );

  const activeSkin = localStorage.getItem("aw_active_skin") || "azure";

  const touchStartRef = useRef(null);
  const prevStatusRef = useRef(game.status);
  const prevFallingRef = useRef(false);

  const toggleFullscreen = async () => {
    soundManager.playClick();
    try {
      const docEl = document.documentElement;
      if (!document.fullscreenElement) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        }
        setIsFullscreen(true);
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore if browser restricts fullscreen
    }
  };

  const toggleOrientationMode = async () => {
    soundManager.playClick();
    setRewardNotice("");
    try {
      const docEl = document.documentElement;
      if (!isLandscape) {
        if (!document.fullscreenElement) {
          if (docEl.requestFullscreen) {
            await docEl.requestFullscreen();
          } else if (docEl.webkitRequestFullscreen) {
            await docEl.webkitRequestFullscreen();
          }
        }
        if (window.screen?.orientation?.lock) {
          await window.screen.orientation.lock("landscape");
          setIsLandscape(true);
          setRewardNotice("Switched to Landscape Mode!");
        } else {
          setRewardNotice("Tilt your phone sideways for Landscape view!");
        }
      } else {
        if (window.screen?.orientation?.unlock) {
          window.screen.orientation.unlock();
        }
        if (window.screen?.orientation?.lock) {
          await window.screen.orientation.lock("portrait").catch(() => {});
        }
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen().catch(() => {});
        }
        setIsLandscape(false);
        setRewardNotice("Switched to Portrait Mode!");
      }
    } catch {
      setRewardNotice(
        isLandscape
          ? "Rotate phone upright for Portrait view!"
          : "Turn on Auto-Rotate or tilt phone sideways for Landscape!",
      );
    }
  };

  useEffect(() => {
    const syncViewportState = () => {
      setIsMobileDevice(detectMobileDevice());
      setIsFullscreen(Boolean(document.fullscreenElement));
      setIsLandscape(
        window.matchMedia?.("(orientation: landscape)")?.matches ||
          window.innerWidth > window.innerHeight,
      );
    };

    document.addEventListener("fullscreenchange", syncViewportState);
    window.addEventListener("orientationchange", syncViewportState);
    window.addEventListener("resize", syncViewportState);
    return () => {
      document.removeEventListener("fullscreenchange", syncViewportState);
      window.removeEventListener("orientationchange", syncViewportState);
      window.removeEventListener("resize", syncViewportState);
    };
  }, []);

  useEffect(() => {
    syncDocumentMetadata();
    if (musicEnabled) soundManager.startMusic();
    return () => soundManager.stopMusic();
  }, [musicEnabled]);

  useEffect(() => {
    let mounted = true;
    setSessionId(null);
    setServerResult(null);
    setRewardNotice("");
    setDoubleScoreClaimed(false);
    setDoubleCoinsClaimed(false);

    if (isAuthenticated) {
      startServerGameSession(level)
        .then((res) => {
          if (mounted) setSessionId(res.sessionId);
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, [level, isAuthenticated]);

  useEffect(() => {
    if (
      !isAuthenticated ||
      !sessionId ||
      game.status !== "playing" ||
      game.moves === 0
    ) {
      return;
    }
    syncServerCheckpoint(sessionId, {
      checkpointState: game.checkpoint,
      move: game.moves,
      score: game.score,
    }).catch(() => {});
  }, [
    isAuthenticated,
    sessionId,
    game.moves,
    game.status,
    game.checkpoint,
    game.score,
  ]);

  const spawnParticle = (row, col, icon = "✨") => {
    const id = `${Date.now()}-${Math.random()}`;
    setParticles((prev) => [...prev, { id, row, col, icon }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((item) => item.id !== id));
    }, 680);
  };

  const moveWorm = (direction) => {
    if (game.status !== "playing" || game.falling) return;
    soundManager.playMove();
    dispatch({ type: "MOVE", direction });
  };

  useEffect(() => {
    const keys = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      s: "down",
      a: "left",
      d: "right",
      W: "up",
      S: "down",
      A: "left",
      D: "right",
    };

    const handleKey = (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        return;
      }

      if ((e.key === "f" || e.key === "F") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (e.key === "z" || e.key === "Z") {
        e.preventDefault();
        dispatch({ type: "UNDO" });
        return;
      }

      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        dispatch({ type: "RESTART" });
        return;
      }

      const direction = keys[e.key];
      if (!direction) return;
      e.preventDefault();
      soundManager.playMove();
      dispatch({ type: "MOVE", direction });
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    if (game.lastCollected) {
      const [r, c] = game.lastCollected.split("-").map(Number);
      const isSpecial = game.lastAppleType && game.lastAppleType !== "normal";
      soundManager.playApple(isSpecial ? "golden" : "normal");
      const iconMap = {
        mega: "🍇",
        time: "⏳",
        mystery: "🎁",
        golden: "🌟",
        normal: "✨",
      };
      spawnParticle(r, c, iconMap[game.lastAppleType] || "✨");
    }
  }, [game.lastCollected, game.lastAppleType]);

  useEffect(() => {
    if (prevStatusRef.current !== game.status) {
      if (game.status === "won") {
        soundManager.playPortal();
        soundManager.playLevelComplete();
        spawnParticle(game.portal.row, game.portal.col, "🎉");
        onLevelComplete?.(level);

        try {
          const savedStars = JSON.parse(
            localStorage.getItem("aw_level_stars") || "{}",
          );
          savedStars[level] = Math.max(savedStars[level] || 0, game.stars || 3);
          localStorage.setItem("aw_level_stars", JSON.stringify(savedStars));
        } catch {}

        if (isAuthenticated && sessionId) {
          completeServerGameSession(sessionId, {
            moves: game.moves,
            applesCollected: game.collected,
            clientScore: game.score,
            restartsUsed: game.restartsUsed,
            hintsUsed: game.hintsUsed,
          })
            .then((res) => {
              setServerResult(res);
              onEconomySync?.();
            })
            .catch(() => {});
        }
      } else if (game.status === "lost") {
        soundManager.playFailure();
      }
      prevStatusRef.current = game.status;
    }
  }, [
    game.status,
    game.portal.row,
    game.portal.col,
    game.moves,
    game.collected,
    game.score,
    game.stars,
    game.restartsUsed,
    game.hintsUsed,
    isAuthenticated,
    sessionId,
    level,
    onLevelComplete,
    onEconomySync,
  ]);

  useEffect(() => {
    if (game.status !== "playing" || !game.falling) {
      prevFallingRef.current = false;
      return;
    }

    const stepDelay = prevFallingRef.current ? 85 : 40;
    prevFallingRef.current = true;

    const fallTimer = setTimeout(() => {
      dispatch({ type: "FALL_STEP" });
    }, stepDelay);

    return () => clearTimeout(fallTimer);
  }, [game.falling, game.status, game.worm]);

  const applyLocalRewardBonus = (placement) => {
    if (placement === AD_PLACEMENTS.REVIVE) {
      soundManager.playRevive();
      dispatch({ type: "REVIVE" });
      setRewardNotice("Revived at Checkpoint!");
    } else if (placement === AD_PLACEMENTS.EXTRA_MOVES) {
      soundManager.playBooster();
      const extra = economyConfig?.extraMoves || 5;
      dispatch({ type: "ADD_EXTRA_MOVES", extraMoves: extra });
      setRewardNotice(`+${extra} Extra Moves Granted!`);
    } else if (placement === AD_PLACEMENTS.HINT) {
      soundManager.playHint();
      dispatch({ type: "HINT" });
    } else if (placement === AD_PLACEMENTS.BOOSTER) {
      soundManager.playBooster();
      spawnParticle(game.worm[0].row, game.worm[0].col, "⚡");
      dispatch({ type: "USE_BOOSTER" });
    } else if (placement === AD_PLACEMENTS.DOUBLE_SCORE) {
      soundManager.playDoubleReward();
      setDoubleScoreClaimed(true);
      const doubled = (serverResult?.score ?? game.score) * 2;
      setServerResult((prev) => ({ ...(prev || {}), score: doubled }));
      setRewardNotice(`2X Score Applied! New Score: ${doubled}`);
    } else if (placement === AD_PLACEMENTS.DOUBLE_COINS) {
      soundManager.playDoubleReward();
      setDoubleCoinsClaimed(true);
      const baseCoins =
        serverResult?.coinsEarned ?? economyConfig?.levelCompletionCoins ?? 25;
      setServerResult((prev) => ({
        ...(prev || {}),
        coinsEarned: baseCoins * 2,
      }));
      setRewardNotice(`2X Coins Claimed! +${baseCoins * 2} Coins`);
    }
  };

  const handleRewardedAction = async (placement) => {
    setRewardNotice("");
    setRewardBusy(true);

    try {
      if (isAuthenticated && sessionId) {
        const result = await showRewardedAd({
          placement,
          sessionId,
          levelId: level,
        });

        if (placement === AD_PLACEMENTS.REVIVE) {
          soundManager.playRevive();
          dispatch({ type: "REVIVE" });
        } else if (placement === AD_PLACEMENTS.EXTRA_MOVES) {
          soundManager.playBooster();
          dispatch({
            type: "ADD_EXTRA_MOVES",
            extraMoves: result.extraMoves || economyConfig?.extraMoves || 5,
          });
        } else if (placement === AD_PLACEMENTS.HINT) {
          soundManager.playHint();
          dispatch({ type: "HINT" });
        } else if (placement === AD_PLACEMENTS.BOOSTER) {
          soundManager.playBooster();
          spawnParticle(game.worm[0].row, game.worm[0].col, "⚡");
          dispatch({ type: "USE_BOOSTER" });
        } else if (placement === AD_PLACEMENTS.DOUBLE_SCORE) {
          soundManager.playDoubleReward();
          setDoubleScoreClaimed(true);
          setServerResult((prev) =>
            prev ? { ...prev, score: result.newScore } : prev,
          );
          setRewardNotice(`2X Score Applied! New Score: ${result.newScore}`);
        } else if (placement === AD_PLACEMENTS.DOUBLE_COINS) {
          soundManager.playDoubleReward();
          setDoubleCoinsClaimed(true);
          setServerResult((prev) =>
            prev
              ? {
                  ...prev,
                  coinsEarned:
                    (prev.coinsEarned || 0) + (result.coinsGranted || 0),
                  newBalance: result.newBalance,
                }
              : prev,
          );
          setRewardNotice(
            `2X Coins Claimed! +${result.coinsGranted} Coins · Balance: ${result.newBalance}`,
          );
        }
        onEconomySync?.();
      } else {
        await new Promise((r) => setTimeout(r, 350));
        applyLocalRewardBonus(placement);
      }
    } catch {
      applyLocalRewardBonus(placement);
    } finally {
      setRewardBusy(false);
    }
  };

  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || game.status !== "playing") return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      moveWorm(dx > 0 ? "right" : "left");
    } else {
      moveWorm(dy > 0 ? "down" : "up");
    }
  };

  const exitFullscreenAndGoBack = () => {
    soundManager.playClick();
    try {
      window.screen?.orientation?.unlock?.();
    } catch {}
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    onBackToLevels?.();
  };

  const handleExitGame = () => {
    soundManager.playClick();
    soundManager.stopMusic();
    try {
      window.screen?.orientation?.unlock?.();
    } catch {}
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    if (onExitGame) {
      onExitGame();
    } else {
      onBackToLevels?.();
    }
  };

  const maxRevives = economyConfig?.maxRevivesPerLevel ?? 1;
  const canRevive =
    economyConfig?.reviveEnabled !== false &&
    game.revivesUsed < maxRevives &&
    game.failReason !== "NO_MOVES_LEFT";

  const movesLeft = Math.max(0, game.moveLimit - game.moves);

  return (
    <main
      className="aw-fullscreen-stage"
      style={{ background: worldTheme.bg }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Decorative Ambient Clouds */}
      <div className="aw-fs-clouds" aria-hidden="true">
        <span className="aw-cloud c1" />
        <span className="aw-cloud c2" />
        <span className="aw-cloud c3" />
      </div>

      {/* ===== TOP HUD WRAPPER (RESPONSIVE PORTRAIT + LANDSCAPE) ===== */}
      <header className="aw-top-hud">
        {/* Left: Pause + Level + Live Stats */}
        <div className="aw-corner-tl">
          <button
            type="button"
            className="aw-corner-icon-btn"
            title="Pause Game"
            onClick={() => {
              soundManager.playClick();
              dispatch({ type: "PAUSE" });
            }}
            disabled={!["playing", "paused"].includes(game.status)}
          >
            {game.status === "paused" ? "▶" : "Ⅱ"}
          </button>

          <div className="aw-corner-badge">
            <span className="aw-badge-lvl">LVL {level}</span>
            <span className="aw-badge-sep">•</span>
            <span className="aw-badge-world">{worldTheme.title}</span>
          </div>

          <div className="aw-hud-pills">
            <span className="aw-hud-pill" title="Apples Collected">
              🍎 {game.collected}/{game.targetAppleCount}
            </span>
            <span
              className={`aw-hud-pill ${movesLeft <= 5 ? "is-low" : ""}`}
              title="Moves Remaining"
            >
              👣 {movesLeft}
            </span>
          </div>
        </div>

        {/* Right: Undo, Restart, Hint, Boost, (Mobile Rotate OR Desktop Fullscreen), Music & Sound */}
        <div className="aw-corner-tr">
          <button
            type="button"
            className="aw-corner-action-btn is-undo"
            title="Undo Move (Z)"
            onClick={() => {
              soundManager.playClick();
              dispatch({ type: "UNDO" });
            }}
            disabled={!game.previousState || game.status !== "playing"}
          >
            <span>↶</span>
            <small>UNDO</small>
          </button>

          <button
            type="button"
            className="aw-corner-action-btn is-restart"
            title="Restart Level (R)"
            onClick={() => {
              soundManager.playClick();
              dispatch({ type: "RESTART" });
            }}
          >
            <span>↻</span>
            <small>RESTART</small>
          </button>

          <button
            type="button"
            className="aw-corner-action-btn is-hint"
            title="Auto-Guide Hint"
            onClick={() => {
              soundManager.playHint();
              dispatch({ type: "HINT" });
            }}
            disabled={game.status !== "playing" || rewardBusy}
          >
            <span>💡</span>
            <small>{game.hintActive ? "GUIDING" : "HINT"}</small>
          </button>

          <button
            type="button"
            className="aw-corner-action-btn is-booster"
            title="Magic Trap Clear Booster"
            onClick={() => {
              soundManager.playBooster();
              spawnParticle(game.worm[0].row, game.worm[0].col, "⚡");
              dispatch({ type: "USE_BOOSTER" });
            }}
            disabled={game.status !== "playing" || rewardBusy}
          >
            <span>⚡</span>
            <small>BOOST</small>
          </button>

          {isMobileDevice ? (
            <button
              type="button"
              className="aw-corner-action-btn is-rotate aw-mobile-only"
              title={
                isLandscape
                  ? "Switch to Portrait Mode"
                  : "Switch to Landscape Mode"
              }
              onClick={toggleOrientationMode}
            >
              <span>📱↻</span>
              <small>{isLandscape ? "PORT" : "LAND"}</small>
            </button>
          ) : (
            <button
              type="button"
              className="aw-corner-icon-btn aw-desktop-only"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Mode"}
              onClick={toggleFullscreen}
            >
              {isFullscreen ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                </svg>
              )}
            </button>
          )}

          {onToggleMusic && (
            <button
              type="button"
              className="aw-corner-icon-btn"
              title={musicEnabled ? "Mute Music" : "Unmute Music"}
              onClick={() => {
                soundManager.playClick();
                onToggleMusic();
              }}
            >
              {musicEnabled ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                  <line x1="2" y1="2" x2="22" y2="22" stroke="#f87171" />
                </svg>
              )}
            </button>
          )}

          {onToggleSound && (
            <button
              type="button"
              className="aw-corner-icon-btn"
              title={soundEnabled ? "Mute Sound" : "Unmute Sound"}
              onClick={() => {
                soundManager.playClick();
                onToggleSound();
              }}
            >
              {soundEnabled ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" stroke="#f87171" />
                  <line x1="17" y1="9" x2="23" y2="15" stroke="#f87171" />
                </svg>
              )}
            </button>
          )}
        </div>
      </header>

      {/* ===== FLOATING LIVE BANNER (SPECIAL APPLE / HINT / BOOSTER / ORIENTATION) ===== */}
      {(rewardNotice ||
        game.specialEffectBanner ||
        (game.hintActive && game.hint)) && (
        <div className="aw-floating-toast">
          {rewardNotice
            ? `✦ ${rewardNotice}`
            : game.specialEffectBanner
              ? `✨ ${game.specialEffectBanner}`
              : `💡 Auto-Guide (${game.hintPath.length} steps): Move ${game.hint.toUpperCase()}`}
        </div>
      )}

      {/* ===== CENTER GAMEPLAY ARENA ===== */}
      <div className="aw-fs-board-wrap">
        <div
          className={`aw-board aw-fs-board ${game.falling ? "is-falling" : ""}`}
        >
          <div className="aw-cells">
            {Array.from({ length: 64 }, (_, index) => {
              const row = Math.floor(index / 8);
              const col = index % 8;
              const appleObj = game.apples.find(
                (a) => a.row === row && a.col === col,
              );
              const portal = game.portal.row === row && game.portal.col === col;
              const spike = game.spikes.some(
                (s) => s.row === row && s.col === col,
              );
              const pit = game.pits.some((p) => p.row === row && p.col === col);
              const gate = game.lockedGates.some(
                (g) => g.row === row && g.col === col,
              );
              const hasKeyHere =
                game.keyItem?.row === row && game.keyItem?.col === col;
              const hasRescueHere =
                game.rescueTarget?.row === row &&
                game.rescueTarget?.col === col;
              const platform = game.platforms.some(
                (p) => p.row === row && p.col === col,
              );
              const block = game.blocks.some(
                (b) => b.row === row && b.col === col,
              );
              const isIce = (game.iceTiles || []).some(
                (i) => i.row === row && i.col === col,
              );
              const isBreakable = (game.breakableBlocks || []).some(
                (b) => b.row === row && b.col === col,
              );
              const isTeleporter = (game.teleporters || []).some(
                (t) => t.row === row && t.col === col,
              );

              const hintIndex = (game.hintPath || []).findIndex(
                (step) => step.row === row && step.col === col,
              );
              const isNextStep = hintIndex === 0;
              const futureStep =
                hintIndex > 0 ? game.hintPath[hintIndex] : null;

              return (
                <div className="aw-cell" key={index}>
                  {isNextStep && (
                    <div
                      className="aw-hint-cell"
                      style={{
                        background: "rgba(34, 197, 94, 0.78)",
                        border: "2px solid #fef08a",
                        boxShadow: "0 0 18px #fde047",
                        zIndex: 5,
                      }}
                    >
                      {
                        { up: "↑", down: "↓", left: "←", right: "→" }[
                          game.hintPath[0].direction
                        ]
                      }
                    </div>
                  )}
                  {futureStep && !isNextStep && (
                    <div
                      className="aw-hint-cell"
                      style={{ opacity: 0.48, transform: "scale(0.75)" }}
                    >
                      {
                        { up: "↑", down: "↓", left: "←", right: "→" }[
                          futureStep.direction
                        ]
                      }
                    </div>
                  )}
                  {portal && <div className="aw-portal" />}
                  {pit && <div className="aw-pit" />}
                  {gate && <span className="aw-gate">🔒</span>}
                  {hasKeyHere && <span className="aw-key">🗝️</span>}
                  {hasRescueHere && <span className="aw-rescue">🧚</span>}

                  {spike && (
                    <span className="aw-spike" aria-label="Plasma Spike Trap">
                      <svg
                        viewBox="0 0 64 64"
                        width="96%"
                        height="96%"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <linearGradient
                            id="awSpikeSteel"
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="0"
                          >
                            <stop offset="0%" stopColor="#e2e8f0" />
                            <stop offset="45%" stopColor="#94a3b8" />
                            <stop offset="100%" stopColor="#334155" />
                          </linearGradient>
                          <linearGradient
                            id="awSpikePlasma"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#ff1e42" />
                            <stop offset="55%" stopColor="#f97316" />
                            <stop offset="100%" stopColor="#fef08a" />
                          </linearGradient>
                          <linearGradient
                            id="awSpikeBronze"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#f6ad55" />
                            <stop offset="50%" stopColor="#b7791f" />
                            <stop offset="100%" stopColor="#744210" />
                          </linearGradient>
                        </defs>

                        {/* 3 Steel Cones + Glowing Red-Orange Plasma Tips */}
                        {[
                          { cx: 15, topY: 7, splitY: 24 },
                          { cx: 32, topY: 5, splitY: 22.5 },
                          { cx: 49, topY: 7, splitY: 24 },
                        ].map((sp, idx) => (
                          <g key={idx}>
                            {/* Lower Metallic Steel Body */}
                            <polygon
                              points={`${sp.cx},${sp.topY + 2} ${sp.cx - 6},44 ${sp.cx + 6},44`}
                              fill="url(#awSpikeSteel)"
                              stroke="#0f172a"
                              strokeWidth="1.6"
                              strokeLinejoin="round"
                            />
                            {/* Specular Left Shine */}
                            <polygon
                              points={`${sp.cx},${sp.topY + 5} ${sp.cx - 4.2},43 ${sp.cx - 1.2},43`}
                              fill="#ffffff"
                              opacity="0.55"
                            />
                            {/* Upper Jagged Plasma Tip */}
                            <polygon
                              points={`${sp.cx},${sp.topY} ${sp.cx - 3.3},${sp.splitY} ${sp.cx - 1.5},${sp.splitY - 2} ${sp.cx},${sp.splitY + 1} ${sp.cx + 1.5},${sp.splitY - 2} ${sp.cx + 3.3},${sp.splitY}`}
                              fill="url(#awSpikePlasma)"
                              stroke="#7f1d1d"
                              strokeWidth="1.2"
                              strokeLinejoin="round"
                            />
                            {/* Hot White-Yellow Inner Core */}
                            <polygon
                              points={`${sp.cx},${sp.topY + 3.5} ${sp.cx - 1.3},${sp.splitY - 1.5} ${sp.cx + 1.3},${sp.splitY - 1.5}`}
                              fill="#fef9c3"
                              opacity="0.85"
                            />
                            {/* Tiny Energy Sparks */}
                            <polyline
                              points={`${sp.cx - 4.5},${sp.splitY - 3} ${sp.cx - 2.6},${sp.splitY - 5} ${sp.cx - 3.8},${sp.splitY - 8}`}
                              stroke="#fde047"
                              strokeWidth="1"
                              strokeLinecap="round"
                            />
                            <circle
                              cx={sp.cx + 4.4}
                              cy={sp.splitY - 5}
                              r="0.9"
                              fill="#fb923c"
                            />
                            {/* Bronze Socket Collar */}
                            <rect
                              x={sp.cx - 7}
                              y="43.5"
                              width="14"
                              height="4.5"
                              rx="1.5"
                              fill="url(#awSpikeBronze)"
                              stroke="#1e1b18"
                              strokeWidth="1.4"
                            />
                            <circle
                              cx={sp.cx}
                              cy="45.8"
                              r="0.9"
                              fill="#fef3c7"
                            />
                          </g>
                        ))}

                        {/* Dark Titanium Mechanical Base Bar */}
                        <rect
                          x="5"
                          y="48"
                          width="54"
                          height="13.5"
                          rx="2.5"
                          fill="#1e293b"
                          stroke="#0f172a"
                          strokeWidth="1.8"
                        />
                        {/* Bronze Horizontal Trim Rails */}
                        <rect
                          x="11"
                          y="48.5"
                          width="42"
                          height="2"
                          fill="url(#awSpikeBronze)"
                        />
                        <rect
                          x="11"
                          y="59"
                          width="42"
                          height="2"
                          fill="url(#awSpikeBronze)"
                        />

                        {/* Glowing Red Circuit Traces */}
                        <polyline
                          points="13,54 20,54 22,52.5 26,52.5"
                          stroke="#ff3b5c"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                        />
                        <circle cx="26" cy="52.5" r="1.2" fill="#fca5a5" />
                        <polyline
                          points="51,54 44,54 42,55.5 38,55.5"
                          stroke="#ff3b5c"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                        />
                        <circle cx="38" cy="55.5" r="1.2" fill="#fca5a5" />

                        {/* Left & Right Bronze End Brackets */}
                        <rect
                          x="3.5"
                          y="47"
                          width="8"
                          height="15.5"
                          rx="2"
                          fill="url(#awSpikeBronze)"
                          stroke="#0f172a"
                          strokeWidth="1.6"
                        />
                        <circle cx="7.5" cy="54.8" r="1.5" fill="#451a03" />

                        <rect
                          x="52.5"
                          y="47"
                          width="8"
                          height="15.5"
                          rx="2"
                          fill="url(#awSpikeBronze)"
                          stroke="#0f172a"
                          strokeWidth="1.6"
                        />
                        <circle cx="56.5" cy="54.8" r="1.5" fill="#451a03" />
                      </svg>
                    </span>
                  )}

                  {platform && <div className="aw-platform" />}
                  {isIce && <div className="aw-ice-tile" />}
                  {isBreakable && <div className="aw-breakable-block">🧱</div>}
                  {isTeleporter && <div className="aw-teleporter-pad" />}
                  {block && <div className="aw-block" />}

                  {appleObj && (
                    <div
                      className={`aw-apple ${
                        appleObj.type === "golden"
                          ? "aw-apple-golden"
                          : appleObj.type === "mega"
                            ? "aw-apple-mega"
                            : appleObj.type === "time"
                              ? "aw-apple-time"
                              : appleObj.type === "mystery"
                                ? "aw-apple-mystery"
                                : ""
                      }`}
                    >
                      {appleObj.type === "mega" && (
                        <span className="aw-apple-badge">+2</span>
                      )}
                      {appleObj.type === "time" && (
                        <span className="aw-apple-badge">⏱</span>
                      )}
                      {appleObj.type === "mystery" && (
                        <span className="aw-apple-badge">?</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="aw-worm-layer">
            <SnakeSvgDefs skinId={activeSkin} />

            {game.worm.map((segment, index) => {
              const segmentProps = getSegmentProps(
                game.worm,
                index,
                game.direction,
              );

              return (
                <div
                  className="aw-worm-position"
                  key={index}
                  style={{
                    top: `${segment.row * 12.5}%`,
                    left: `${segment.col * 12.5}%`,
                    zIndex: 30 - index,
                  }}
                >
                  <WormPiece segmentProps={segmentProps} skinId={activeSkin} />
                </div>
              );
            })}

            {game.hint && (
              <div
                className="aw-hint-arrow"
                style={{
                  top: `${game.worm[0].row * 12.5}%`,
                  left: `${game.worm[0].col * 12.5}%`,
                  width: "12.5%",
                  height: "12.5%",
                }}
              >
                {{ up: "↑", down: "↓", left: "←", right: "→" }[game.hint]}
              </div>
            )}

            {particles.map((pt) => (
              <div
                key={pt.id}
                className="aw-particle-burst"
                style={{
                  top: `${pt.row * 12.5}%`,
                  left: `${pt.col * 12.5}%`,
                }}
              >
                {pt.icon}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== BOTTOM CONTROLS (THUMB-FRIENDLY D-PAD FOR PORTRAIT & LANDSCAPE) ===== */}
      <div className="aw-corner-br">
        <div className="aw-portrait-swipe-hint">
          SWIPE BOARD OR TAP ARROWS TO SLITHER
        </div>
        <div className="aw-mini-dpad">
          <span />
          <button
            type="button"
            aria-label="Move Up"
            onClick={() => moveWorm("up")}
            disabled={game.status !== "playing"}
          >
            ▲
          </button>
          <span />
          <button
            type="button"
            aria-label="Move Left"
            onClick={() => moveWorm("left")}
            disabled={game.status !== "playing"}
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="Move Down"
            onClick={() => moveWorm("down")}
            disabled={game.status !== "playing"}
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="Move Right"
            onClick={() => moveWorm("right")}
            disabled={game.status !== "playing"}
          >
            ▶
          </button>
        </div>
      </div>

      {/* ===== PAUSE / WIN / LOSE OVERLAY ===== */}
      {["paused", "lost", "won"].includes(game.status) && (
        <div className="aw-overlay">
          <div className="aw-dialog">
            <div style={{ fontSize: 44 }}>
              {game.status === "paused"
                ? "Ⅱ"
                : game.status === "lost"
                  ? "💔"
                  : "🏆"}
            </div>
            <h2>
              {game.status === "paused"
                ? "GAME PAUSED"
                : game.status === "lost"
                  ? game.failReason === "NO_MOVES_LEFT"
                    ? "NO MOVES LEFT"
                    : game.failReason === "FELL_IN_PIT"
                      ? "FELL IN PIT!"
                      : game.failReason === "HIT_SPIKE"
                        ? "SPIKE TRAP!"
                        : "LEVEL FAILED"
                  : "LEVEL COMPLETE!"}
            </h2>
            <p>
              {game.status === "paused"
                ? "Your adventure is waiting. Ready to continue?"
                : game.status === "lost"
                  ? game.failReason === "NO_MOVES_LEFT"
                    ? "Out of moves! Claim +5 bonus moves or restart."
                    : "Continue from your last safe checkpoint or restart!"
                  : "You collected every apple and reached the magical portal!"}
            </p>

            {game.status === "won" && (
              <p>
                {"★".repeat(game.stars)}
                {"☆".repeat(3 - game.stars)} · Score:{" "}
                <b>{serverResult?.score ?? game.score}</b> · Earned:{" "}
                <b>
                  +
                  {serverResult?.coinsEarned ??
                    economyConfig?.levelCompletionCoins ??
                    25}{" "}
                  Coins
                </b>
              </p>
            )}

            {rewardNotice && (
              <p style={{ color: "#86efac", fontWeight: 700 }}>
                {rewardNotice}
              </p>
            )}

            {game.status === "won" && level < 50 && (
              <button
                style={{
                  background: "linear-gradient(100deg, #16a34a, #059669)",
                  fontWeight: 900,
                }}
                onClick={() => {
                  soundManager.playClick();
                  onNextLevel?.(level + 1);
                }}
              >
                ▶ NEXT LEVEL (LEVEL {level + 1})
              </button>
            )}

            {game.status === "lost" && canRevive && (
              <button
                disabled={rewardBusy}
                style={{
                  background: "linear-gradient(100deg, #16a34a, #059669)",
                }}
                onClick={() => handleRewardedAction(AD_PLACEMENTS.REVIVE)}
              >
                {rewardBusy ? "REVIVING..." : "🎬 REVIVE AT SAFE CHECKPOINT"}
              </button>
            )}

            {game.status === "lost" && game.failReason === "NO_MOVES_LEFT" && (
              <button
                disabled={rewardBusy}
                style={{
                  background: "linear-gradient(100deg, #d97706, #ea580c)",
                }}
                onClick={() => handleRewardedAction(AD_PLACEMENTS.EXTRA_MOVES)}
              >
                {rewardBusy
                  ? "ADDING MOVES..."
                  : `🎬 GET +${economyConfig?.extraMoves || 5} EXTRA MOVES`}
              </button>
            )}

            {game.status === "won" &&
              !doubleScoreClaimed &&
              economyConfig?.doubleScoreEnabled !== false && (
                <button
                  disabled={rewardBusy}
                  style={{
                    background: "linear-gradient(100deg, #0284c7, #2563eb)",
                  }}
                  onClick={() =>
                    handleRewardedAction(AD_PLACEMENTS.DOUBLE_SCORE)
                  }
                >
                  {rewardBusy ? "APPLYING..." : "🎬 CLAIM 2X SCORE BONUS"}
                </button>
              )}

            {game.status === "won" &&
              !doubleCoinsClaimed &&
              economyConfig?.doubleCoinsEnabled !== false && (
                <button
                  disabled={rewardBusy}
                  style={{
                    background: "linear-gradient(100deg, #ca8a04, #d97706)",
                  }}
                  onClick={() =>
                    handleRewardedAction(AD_PLACEMENTS.DOUBLE_COINS)
                  }
                >
                  {rewardBusy ? "APPLYING..." : "🎬 CLAIM 2X COINS BONUS"}
                </button>
              )}

            {game.status === "paused" ? (
              <>
                <button
                  style={{
                    background: "linear-gradient(100deg, #16a34a, #059669)",
                    fontWeight: 900,
                  }}
                  onClick={() => {
                    soundManager.playClick();
                    dispatch({ type: "PAUSE" });
                  }}
                >
                  ▶ RESUME GAME
                </button>

                {isMobileDevice && (
                  <button
                    style={{
                      background: "linear-gradient(100deg, #0d9488, #0f766e)",
                      fontWeight: 800,
                    }}
                    onClick={() => {
                      dispatch({ type: "PAUSE" });
                      toggleOrientationMode();
                    }}
                  >
                    {isLandscape
                      ? "📱↻ SWITCH TO PORTRAIT"
                      : "📱↻ SWITCH TO LANDSCAPE"}
                  </button>
                )}

                <button
                  onClick={() => {
                    soundManager.playClick();
                    dispatch({ type: "RESTART" });
                  }}
                >
                  ↻ RESTART LEVEL
                </button>

                <button onClick={exitFullscreenAndGoBack}>
                  🗺 LEVEL SELECTION
                </button>

                <button
                  style={{
                    background: "linear-gradient(100deg, #dc2626, #b91c1c)",
                    fontWeight: 800,
                  }}
                  onClick={handleExitGame}
                >
                  🚪 EXIT GAME
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    soundManager.playClick();
                    dispatch({ type: "RESTART" });
                  }}
                >
                  {game.status === "won" ? "↻ PLAY AGAIN" : "↻ RESTART"}
                </button>

                <button onClick={exitFullscreenAndGoBack}>
                  🗺 LEVEL SELECTION
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default GameScreen;
