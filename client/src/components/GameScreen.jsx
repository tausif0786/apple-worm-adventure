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
  const [landscapeDismissed, setLandscapeDismissed] = useState(() => {
    try {
      const isAlreadyLandscape =
        window.matchMedia?.("(orientation: landscape)")?.matches &&
        Boolean(document.fullscreenElement);
      return (
        isAlreadyLandscape || sessionStorage.getItem("aw_landscape_ack") === "1"
      );
    } catch {
      return false;
    }
  });

  const activeSkin = localStorage.getItem("aw_active_skin") || "azure";

  const touchStartRef = useRef(null);
  const prevStatusRef = useRef(game.status);
  const prevFallingRef = useRef(false);

  const dismissLandscapePrompt = () => {
    try {
      sessionStorage.setItem("aw_landscape_ack", "1");
    } catch {}
    setLandscapeDismissed(true);
  };

  const resetLandscapeAck = () => {
    try {
      sessionStorage.removeItem("aw_landscape_ack");
    } catch {}
  };

  const lockLandscapeMode = async () => {
    try {
      const docEl = document.documentElement;
      if (!document.fullscreenElement) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        }
      }
      if (window.screen?.orientation?.lock) {
        await window.screen.orientation.lock("landscape");
        dismissLandscapePrompt();
      } else if (window.matchMedia?.("(orientation: landscape)")?.matches) {
        dismissLandscapePrompt();
      }
    } catch {
      // Browser requires direct tap when entering from portrait; rotate overlay handles it
    }
  };

  useEffect(() => {
    lockLandscapeMode();

    const handleOrientationChange = () => {
      if (window.matchMedia?.("(orientation: landscape)")?.matches) {
        dismissLandscapePrompt();
      }
    };

    window.addEventListener("orientationchange", handleOrientationChange);
    window.addEventListener("resize", handleOrientationChange);
    return () => {
      window.removeEventListener("orientationchange", handleOrientationChange);
      window.removeEventListener("resize", handleOrientationChange);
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
    };

    const handleKey = (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        return;
      }

      if (e.key === "f" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        lockLandscapeMode();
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

    const stepDelay = prevFallingRef.current ? 90 : 45;
    prevFallingRef.current = true;

    const fallTimer = setTimeout(() => {
      dispatch({ type: "FALL_STEP" });
    }, stepDelay);

    return () => clearTimeout(fallTimer);
  }, [game.falling, game.status, game.worm]);

  const handleRewardedAction = async (placement) => {
    setRewardNotice("");
    if (!isAuthenticated) {
      setRewardNotice("Login first to verify rewarded ads with VELoop server.");
      return;
    }

    setRewardBusy(true);
    try {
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
        setRewardNotice("Auto-Guide Active! Follow the arrows to Portal.");
      } else if (placement === AD_PLACEMENTS.BOOSTER) {
        soundManager.playBooster();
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
    } catch (err) {
      setRewardNotice(err.message);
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

    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      moveWorm(dx > 0 ? "right" : "left");
    } else {
      moveWorm(dy > 0 ? "down" : "up");
    }
  };

  const exitFullscreenAndGoBack = () => {
    soundManager.playClick();
    resetLandscapeAck();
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
    resetLandscapeAck();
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

  return (
    <main
      className="aw-fullscreen-stage"
      style={{ background: worldTheme.bg }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* ===== MOBILE PORTRAIT ROTATE OVERLAY ===== */}
      {!landscapeDismissed && (
        <div className="aw-rotate-overlay">
          <div className="aw-rotate-card">
            <div className="aw-rotate-phone-icon">📱↻</div>
            <h3>Rotate Phone to Landscape</h3>
            <p>
              Best gameplay view aur full controls ke liye apne phone ko
              horizontal (landscape) ghumaayein.
            </p>
            <button
              type="button"
              className="aw-rotate-btn"
              onClick={async () => {
                soundManager.playClick();
                await lockLandscapeMode();
                dismissLandscapePrompt();
              }}
            >
              ⛶ SWITCH TO LANDSCAPE FULLSCREEN
            </button>
            <button
              type="button"
              className="aw-rotate-skip-btn"
              onClick={() => {
                soundManager.playClick();
                dismissLandscapePrompt();
              }}
            >
              Continue in Current View
            </button>
          </div>
        </div>
      )}

      {/* Decorative Ambient Clouds */}
      <div className="aw-fs-clouds" aria-hidden="true">
        <span className="aw-cloud c1" />
        <span className="aw-cloud c2" />
        <span className="aw-cloud c3" />
      </div>

      {/* ===== TOP-LEFT CORNER: PAUSE BUTTON + LEVEL NAME ===== */}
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
          <span className="aw-badge-lvl">LEVEL {level}</span>
          <span className="aw-badge-sep">•</span>
          <span>{worldTheme.title}</span>
        </div>
      </div>

      {/* ===== TOP-RIGHT CORNER: UNDO, RESTART, HINT, BOOST, MUSIC & SOUND ===== */}
      <div className="aw-corner-tr">
        <button
          type="button"
          className="aw-corner-action-btn is-undo"
          title="Undo Move"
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
          title="Restart Level"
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
            if (isAuthenticated && game.hintsUsed > 0) {
              handleRewardedAction(AD_PLACEMENTS.HINT);
            } else {
              soundManager.playHint();
              dispatch({ type: "HINT" });
            }
          }}
          disabled={game.status !== "playing" || rewardBusy || game.hintActive}
        >
          <span>💡</span>
          <small>{game.hintActive ? "ACTIVE" : "HINT"}</small>
        </button>

        <button
          type="button"
          className="aw-corner-action-btn is-booster"
          title="Magic Trap Clear Booster"
          onClick={() => {
            if (isAuthenticated && game.boostersUsed > 0) {
              handleRewardedAction(AD_PLACEMENTS.BOOSTER);
            } else {
              soundManager.playBooster();
              dispatch({ type: "USE_BOOSTER" });
            }
          }}
          disabled={game.status !== "playing" || rewardBusy}
        >
          <span>⚡</span>
          <small>BOOST</small>
        </button>

        {onToggleMusic && (
          <button
            type="button"
            className="aw-corner-icon-btn"
            title="Toggle Music"
            onClick={() => {
              soundManager.playClick();
              onToggleMusic();
            }}
          >
            {musicEnabled ? "🎵" : "🔇"}
          </button>
        )}

        {onToggleSound && (
          <button
            type="button"
            className="aw-corner-icon-btn"
            title="Toggle Sound"
            onClick={() => {
              soundManager.playClick();
              onToggleSound();
            }}
          >
            {soundEnabled ? "🔊" : "🔈"}
          </button>
        )}
      </div>

      {/* ===== FLOATING LIVE BANNER (SPECIAL APPLE / HINT / BOOSTER) ===== */}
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

      {/* ===== CENTER FULL-SCREEN GAMEPLAY ARENA ===== */}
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
                        background: "rgba(34, 197, 94, 0.72)",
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
                      style={{ opacity: 0.45, transform: "scale(0.75)" }}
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
                    <span className="aw-spike">
                      <span className="aw-spike-core">◆</span>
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

      {/* ===== BOTTOM-RIGHT CORNER: SNAKE CONTROL D-PAD ===== */}
      <div className="aw-corner-br">
        <div className="aw-mini-dpad">
          <span />
          <button
            type="button"
            onClick={() => moveWorm("up")}
            disabled={game.status !== "playing"}
          >
            ▲
          </button>
          <span />
          <button
            type="button"
            onClick={() => moveWorm("left")}
            disabled={game.status !== "playing"}
          >
            ◀
          </button>
          <button
            type="button"
            onClick={() => moveWorm("down")}
            disabled={game.status !== "playing"}
          >
            ▼
          </button>
          <button
            type="button"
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
            <div style={{ fontSize: 48 }}>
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
                    : "LEVEL FAILED"
                  : "LEVEL COMPLETE!"}
            </h2>
            <p>
              {game.status === "paused"
                ? "Your adventure is waiting. Ready to continue?"
                : game.status === "lost"
                  ? game.failReason === "NO_MOVES_LEFT"
                    ? "Out of moves! Watch a rewarded ad for +5 moves or restart."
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
                  lockLandscapeMode();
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
                {rewardBusy
                  ? "VERIFYING AD..."
                  : "🎬 WATCH AD & REVIVE (CHECKPOINT)"}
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
                  ? "VERIFYING AD..."
                  : `🎬 WATCH AD → GET +${economyConfig?.extraMoves || 5} MOVES`}
              </button>
            )}

            {game.status === "won" &&
              isAuthenticated &&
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
                  {rewardBusy ? "VERIFYING AD..." : "🎬 WATCH AD → 2X SCORE"}
                </button>
              )}

            {game.status === "won" &&
              isAuthenticated &&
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
                  {rewardBusy ? "VERIFYING AD..." : "🎬 WATCH AD → 2X COINS"}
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
