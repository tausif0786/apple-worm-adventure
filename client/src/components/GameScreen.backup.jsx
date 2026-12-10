import { useEffect, useReducer } from "react";

const BOARD_SIZE = 8;

const LEVEL_CONFIGS = {
  1: {
    wormStart: { row: 6, col: 1 },
    apples: [
      { row: 2, col: 2 },
      { row: 3, col: 5 },
      { row: 6, col: 6 },
    ],
    portal: { row: 1, col: 6 },
    spikes: [{ row: 4, col: 4 }],
  },

  2: {
    wormStart: { row: 7, col: 0 },
    apples: [
      { row: 1, col: 1 },
      { row: 3, col: 3 },
      { row: 5, col: 6 },
    ],
    portal: { row: 0, col: 7 },
    spikes: [
      { row: 2, col: 4 },
      { row: 4, col: 2 },
    ],
  },

  3: {
    wormStart: { row: 7, col: 0 },
    apples: [
      { row: 1, col: 1 },
      { row: 3, col: 6 },
      { row: 6, col: 5 },
    ],
    portal: { row: 0, col: 7 },
    spikes: [
      { row: 2, col: 3 },
      { row: 4, col: 4 },
    ],
  },

  4: {
    wormStart: { row: 7, col: 7 },
    apples: [
      { row: 1, col: 6 },
      { row: 3, col: 1 },
      { row: 6, col: 2 },
    ],
    portal: { row: 0, col: 0 },
    spikes: [
      { row: 2, col: 2 },
      { row: 4, col: 5 },
      { row: 5, col: 3 },
    ],
  },

  5: {
    wormStart: { row: 6, col: 0 },
    apples: [
      { row: 0, col: 3 },
      { row: 3, col: 7 },
      { row: 7, col: 4 },
    ],
    portal: { row: 0, col: 7 },
    spikes: [
      { row: 2, col: 2 },
      { row: 4, col: 4 },
      { row: 5, col: 6 },
    ],
  },

  6: {
    wormStart: { row: 7, col: 3 },
    apples: [
      { row: 1, col: 0 },
      { row: 2, col: 6 },
      { row: 6, col: 7 },
    ],
    portal: { row: 0, col: 4 },
    spikes: [
      { row: 2, col: 3 },
      { row: 4, col: 1 },
      { row: 5, col: 5 },
      { row: 6, col: 3 },
    ],
  },

  7: {
    wormStart: { row: 7, col: 0 },
    apples: [
      { row: 0, col: 2 },
      { row: 3, col: 4 },
      { row: 6, col: 7 },
    ],
    portal: { row: 0, col: 7 },
    spikes: [
      { row: 1, col: 4 },
      { row: 2, col: 1 },
      { row: 4, col: 6 },
      { row: 5, col: 3 },
    ],
  },

  8: {
    wormStart: { row: 7, col: 7 },
    apples: [
      { row: 0, col: 5 },
      { row: 3, col: 0 },
      { row: 6, col: 3 },
    ],
    portal: { row: 0, col: 0 },
    spikes: [
      { row: 1, col: 2 },
      { row: 2, col: 5 },
      { row: 4, col: 2 },
      { row: 5, col: 6 },
    ],
  },

  9: {
    wormStart: { row: 7, col: 4 },
    apples: [
      { row: 0, col: 1 },
      { row: 2, col: 7 },
      { row: 6, col: 0 },
    ],
    portal: { row: 0, col: 7 },
    spikes: [
      { row: 1, col: 3 },
      { row: 2, col: 5 },
      { row: 4, col: 1 },
      { row: 5, col: 4 },
      { row: 6, col: 6 },
    ],
  },

  10: {
    wormStart: { row: 7, col: 0 },
    apples: [
      { row: 0, col: 4 },
      { row: 3, col: 7 },
      { row: 6, col: 3 },
    ],
    portal: { row: 0, col: 7 },
    spikes: [
      { row: 1, col: 1 },
      { row: 2, col: 4 },
      { row: 3, col: 2 },
      { row: 5, col: 5 },
      { row: 6, col: 7 },
    ],
  },
};

const PORTAL = { row: 1, col: 6 };
const SPIKES = [{ row: 4, col: 4 }];

const INITIAL_APPLES = [
  { row: 2, col: 2 },
  { row: 3, col: 5 },
  { row: 6, col: 6 },
];

const INITIAL_STATE = {
  worm: [{ row: 6, col: 1 }],
  apples: INITIAL_APPLES,
  moves: 0,
  collected: 0,
  status: "playing",
  lastCollected: null,
  previousState: null,
  hint: null,
};

function findHintDirection(worm, target, spikes) {
  const head = worm[0];

  const directions = [
    { name: "up", row: -1, col: 0 },
    { name: "down", row: 1, col: 0 },
    { name: "left", row: 0, col: -1 },
    { name: "right", row: 0, col: 1 },
  ];

  const blockedCells = new Set([
    ...(spikes || []).map((spike) => `${spike.row}-${spike.col}`),
    ...worm.slice(1).map((segment) => `${segment.row}-${segment.col}`),
  ]);

  const queue = [{ ...head, firstDirection: null }];
  const visited = new Set([`${head.row}-${head.col}`]);

  while (queue.length > 0) {
    const current = queue.shift();

    if (current.row === target.row && current.col === target.col) {
      return current.firstDirection;
    }

    for (const direction of directions) {
      const nextRow = current.row + direction.row;
      const nextCol = current.col + direction.col;
      const key = `${nextRow}-${nextCol}`;

      if (
        nextRow < 0 ||
        nextRow >= BOARD_SIZE ||
        nextCol < 0 ||
        nextCol >= BOARD_SIZE ||
        visited.has(key) ||
        blockedCells.has(key)
      ) {
        continue;
      }

      visited.add(key);

      queue.push({
        row: nextRow,
        col: nextCol,
        firstDirection: current.firstDirection || direction.name,
      });
    }
  }

  return null;
}

function gameReducer(state, action) {
  switch (action.type) {
    case "MOVE": {
      if (state.status !== "playing") return state;

      const directions = {
        up: { row: -1, col: 0 },
        down: { row: 1, col: 0 },
        left: { row: 0, col: -1 },
        right: { row: 0, col: 1 },
      };

      const change = directions[action.direction];
      if (!change) return state;

      const head = state.worm[0];

      const nextHead = {
        row: head.row + change.row,
        col: head.col + change.col,
      };
      const hitsSpike = (state.spikes || []).some(
        (spike) => spike.row === nextHead.row && spike.col === nextHead.col,
      );

      if (hitsSpike) {
        return { ...state, status: "lost" };
      }

      if (
        nextHead.row < 0 ||
        nextHead.row >= BOARD_SIZE ||
        nextHead.col < 0 ||
        nextHead.col >= BOARD_SIZE
      ) {
        return { ...state, status: "lost" };
      }

      const appleIndex = state.apples.findIndex(
        (apple) => apple.row === nextHead.row && apple.col === nextHead.col,
      );

      const eatingApple = appleIndex !== -1;

      const bodyToCheck = eatingApple ? state.worm : state.worm.slice(0, -1);

      const hitsBody = bodyToCheck.some(
        (segment) =>
          segment.row === nextHead.row && segment.col === nextHead.col,
      );

      if (hitsBody) return state;

      const collected = state.collected + (eatingApple ? 1 : 0);

      const portal = state.portal || PORTAL;

      const reachingPortal =
        nextHead.row === portal.row && nextHead.col === portal.col;

      if (
        reachingPortal &&
        collected < (state.targetAppleCount ?? INITIAL_APPLES.length)
      ) {
        return state;
      }

      const updatedWorm = [nextHead, ...state.worm];

      if (!eatingApple) {
        updatedWorm.pop();
      }

      return {
        ...state,
        worm: updatedWorm,
        previousState: {
          ...state,
          previousState: null,
        },
        apples: eatingApple
          ? state.apples.filter((_, index) => index !== appleIndex)
          : state.apples,
        moves: state.moves + 1,
        collected,
        lastCollected: eatingApple ? `${nextHead.row}-${nextHead.col}` : null,
        hint: null,
        status: reachingPortal ? "won" : "playing",
      };
    }

    case "UNDO":
      if (!state.previousState) return state;

      return {
        ...state.previousState,
        previousState: null,
      };

    case "HINT": {
      if (state.status !== "playing") return state;

      const target = state.apples[0] || state.portal || PORTAL;

      const direction = findHintDirection(state.worm, target, state.spikes);
      return {
        ...state,
        hint: direction,
      };
    }

    case "RESTART":
      return {
        ...state,
        worm: [state.initialWormStart || INITIAL_STATE.worm[0]],
        apples: [...(state.initialApples || INITIAL_APPLES)],
        moves: 0,
        collected: 0,
        status: "playing",
        lastCollected: null,
        previousState: null,
        hint: null,
      };

    case "PAUSE":
      if (state.status === "playing") {
        return { ...state, status: "paused" };
      }

      if (state.status === "paused") {
        return { ...state, status: "playing" };
      }

      return state;

    case "FAIL":
      if (state.status === "playing") {
        return { ...state, status: "lost" };
      }
      return state;

    default:
      return state;
  }
}

function GameScreen({ level = 1, onLevelComplete, onBackToLevels }) {
  const currentLevel = LEVEL_CONFIGS[level] || LEVEL_CONFIGS[1];
  const [game, dispatch] = useReducer(gameReducer, currentLevel, (config) => ({
    ...INITIAL_STATE,
    worm: [config.wormStart],
    apples: config.apples,
    initialWormStart: config.wormStart,
    initialApples: config.apples,
    portal: config.portal,
    spikes: config.spikes,
    targetAppleCount: config.apples.length,
  }));

  const moveWorm = (direction) => {
    dispatch({ type: "MOVE", direction });
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      const keyDirections = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
      };

      const direction = keyDirections[event.key];

      if (direction) {
        event.preventDefault();
        moveWorm(direction);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (game.status === "won") {
      onLevelComplete?.(level);
    }
  }, [game.status, level, onLevelComplete]);

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-[#101b45] via-[#151b43] to-[#080d24] p-4 text-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between">
        <h1 className="text-xl font-black text-green-300">LEVEL {level}</h1>

        <button
          type="button"
          onClick={() => dispatch({ type: "PAUSE" })}
          className="rounded-xl bg-cyan-600 px-4 py-2 transition hover:bg-cyan-500"
        >
          {game.status === "paused" ? "▶ Resume" : "⏸ Pause"}
        </button>
        <button
          type="button"
          disabled={game.status !== "playing"}
          onClick={() => dispatch({ type: "HINT" })}
          className="rounded-xl bg-amber-500 px-4 py-2 font-semibold text-white transition hover:bg-amber-400 disabled:opacity-40"
        >
          💡 Hint
        </button>
        <button
          type="button"
          disabled={!game.previousState || game.status !== "playing"}
          onClick={() => dispatch({ type: "UNDO" })}
          className="rounded-xl bg-purple-600 px-4 py-2 transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ↶ Undo
        </button>

        <button
          type="button"
          onClick={() => dispatch({ type: "RESTART" })}
          className="rounded-xl bg-white/10 px-4 py-2 transition hover:bg-white/20"
        >
          ↻ Restart
        </button>
      </header>

      <section className="mx-auto mt-5 flex max-w-5xl justify-around rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
        <div className="text-center">
          <p className="text-xs text-indigo-200">APPLES</p>
          <p className="text-xl font-bold">
            {game.collected} / {game.targetAppleCount ?? INITIAL_APPLES.length}
          </p>{" "}
        </div>

        <div className="text-center">
          <p className="text-xs text-indigo-200">WORM LENGTH</p>
          <p className="text-xl font-bold">{game.worm.length}</p>
        </div>

        <div className="text-center">
          <p className="text-xs text-indigo-200">MOVES</p>
          <p className="text-xl font-bold">{game.moves}</p>
        </div>
      </section>

      {game.hint && (
        <div className="mx-auto mt-4 max-w-md rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-center">
          <p className="font-bold text-amber-300">
            💡 Hint: Move {game.hint.toUpperCase()}
            {game.hint === "up" && " ⬆️"}
            {game.hint === "down" && " ⬇️"}
            {game.hint === "left" && " ⬅️"}
            {game.hint === "right" && " ➡️"}
          </p>
        </div>
      )}

      {/* Animated Game Board */}
      <section className="mx-auto mt-6 w-full max-w-[460px] rounded-2xl border-2 border-green-400/40 bg-[#111a35] p-3 shadow-2xl shadow-green-500/10 sm:p-5">
        <div className="relative aspect-square w-full">
          <div className="grid h-full w-full grid-cols-8 gap-1.5 sm:gap-2">
            {Array.from({ length: 64 }, (_, index) => {
              const row = Math.floor(index / BOARD_SIZE);
              const col = index % BOARD_SIZE;

              const isApple = game.apples.some(
                (apple) => apple.row === row && apple.col === col,
              );

              const portal = game.portal || PORTAL;

              const isPortal = row === portal.row && col === portal.col;
              const isSpike = (game.spikes || []).some(
                (spike) => spike.row === row && spike.col === col,
              );

              return (
                <div
                  key={index}
                  className="flex aspect-square items-center justify-center rounded-md border border-white/5 bg-gradient-to-br from-[#202e50] to-[#17213e]"
                >
                  {isApple && (
                    <span className="animate-pulse text-lg drop-shadow-[0_0_10px_rgba(248,80,100,0.8)] sm:text-2xl">
                      🍎
                    </span>
                  )}

                  {isPortal && (
                    <span className="animate-spin text-xl drop-shadow-[0_0_10px_rgba(99,102,241,1)] sm:text-3xl">
                      🌀
                    </span>
                  )}
                  {isSpike && (
                    <span className="text-xl drop-shadow-[0_0_10px_rgba(248,80,80,0.9)] sm:text-3xl">
                      🔺
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Worm movement layer */}
          <div className="pointer-events-none absolute inset-0">
            {/* Hint Direction Arrow */}
            {game.hint && (
              <div
                className="pointer-events-none absolute z-20 flex items-center justify-center animate-bounce text-3xl drop-shadow-[0_0_10px_rgba(250,204,21,0.9)]"
                style={{
                  top: `${game.worm[0].row * 12.5}%`,
                  left: `${game.worm[0].col * 12.5}%`,
                  width: "12.5%",
                  height: "12.5%",
                }}
              >
                {game.hint === "up" && "⬆️"}
                {game.hint === "down" && "⬇️"}
                {game.hint === "left" && "⬅️"}
                {game.hint === "right" && "➡️"}
              </div>
            )}
            {game.worm.map((segment, index) => (
              <div
                key={index}
                className="absolute flex items-center justify-center transition-all duration-200 ease-linear"
                style={{
                  top: `${segment.row * 12.5}%`,
                  left: `${segment.col * 12.5}%`,
                  width: "12.5%",
                  height: "12.5%",
                }}
              >
                <span
                  className={`flex h-full w-full items-center justify-center text-xl sm:text-3xl ${
                    index === 0
                      ? "drop-shadow-[0_0_10px_rgba(52,211,153,0.9)]"
                      : "drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                  }`}
                >
                  {index === 0 ? "🐛" : "🟢"}
                </span>
                {index === 0 &&
                  game.lastCollected === `${segment.row}-${segment.col}` && (
                    <span className="absolute -right-2 -top-3 animate-ping text-xl">
                      ✨
                    </span>
                  )}
              </div>
            ))}
          </div>
        </div>

        <p className="mt-4 text-center text-xs tracking-widest text-cyan-200">
          ✨ MAGICAL FOREST — LEVEL {level} ✨
        </p>
      </section>

      {/* Pause Overlay */}
      {game.status === "paused" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-cyan-300/30 bg-gradient-to-b from-[#252653] to-[#11152f] p-8 text-center shadow-2xl shadow-cyan-500/20">
            <div className="mb-4 text-6xl">⏸️</div>

            <h2 className="text-3xl font-black text-cyan-300">GAME PAUSED</h2>

            <p className="mt-3 text-indigo-100">
              Take a break! Your adventure is waiting.
            </p>

            <button
              type="button"
              onClick={() => dispatch({ type: "PAUSE" })}
              className="mt-7 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 font-bold text-white shadow-lg transition hover:scale-[1.02]"
            >
              ▶ Resume Game
            </button>

            <button
              type="button"
              onClick={() => dispatch({ type: "RESTART" })}
              className="mt-3 w-full rounded-xl border border-white/20 bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/20"
            >
              ↻ Restart Level
            </button>
          </div>
        </div>
      )}

      {/* Movement Controls */}
      <section className="mx-auto mt-5 grid max-w-48 grid-cols-3 gap-2">
        <div />

        <button
          type="button"
          disabled={game.status !== "playing"}
          onClick={() => moveWorm("up")}
          className="rounded-xl bg-purple-600 p-3 text-xl shadow-lg transition active:scale-90 disabled:opacity-50"
        >
          ⬆️
        </button>

        <div />

        <button
          type="button"
          disabled={game.status !== "playing"}
          onClick={() => moveWorm("left")}
          className="rounded-xl bg-purple-600 p-3 text-xl shadow-lg transition active:scale-90 disabled:opacity-50"
        >
          ⬅️
        </button>

        <button
          type="button"
          disabled={game.status !== "playing"}
          onClick={() => moveWorm("down")}
          className="rounded-xl bg-purple-600 p-3 text-xl shadow-lg transition active:scale-90 disabled:opacity-50"
        >
          ⬇️
        </button>

        <button
          type="button"
          disabled={game.status !== "playing"}
          onClick={() => moveWorm("right")}
          className="rounded-xl bg-purple-600 p-3 text-xl shadow-lg transition active:scale-90 disabled:opacity-50"
        >
          ➡️
        </button>
      </section>

      <p className="mt-4 text-center text-xs text-indigo-200">
        Use Arrow Keys or WASD to move
      </p>

      {/* Level Complete Popup */}
      {/* Game Over Popup */}
      {game.status === "lost" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-red-300/30 bg-gradient-to-b from-[#252653] to-[#11152f] p-8 text-center shadow-2xl">
            <div className="mb-4 text-6xl">💔</div>

            <h2 className="text-3xl font-black text-red-400">GAME OVER!</h2>

            <p className="mt-3 text-indigo-100">
              Oops! Your adventure ended. Try again!
            </p>

            <button
              type="button"
              onClick={() => dispatch({ type: "RESTART" })}
              className="mt-7 w-full rounded-xl bg-gradient-to-r from-red-500 to-orange-500 px-5 py-3 font-bold text-white shadow-lg transition hover:scale-[1.02]"
            >
              ↻ Retry Level
            </button>
          </div>
        </div>
      )}
      {game.status === "won" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-green-300/30 bg-gradient-to-b from-[#252653] to-[#11152f] p-7 text-center shadow-2xl">
            <div className="mb-4 animate-bounce text-6xl">🏆</div>

            <h2 className="text-3xl font-black text-green-300">
              Level Complete!
            </h2>

            <p className="mt-3 text-indigo-100">
              Amazing! You collected all apples and reached the magical portal.
            </p>

            <div className="my-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-sm text-indigo-200">Apples Collected</p>
                <p className="text-2xl font-bold text-green-300">
                  {game.collected}/{game.targetAppleCount ?? INITIAL_APPLES.length}
                </p>
              </div>

              <div className="rounded-xl bg-white/10 p-3">
                <p className="text-sm text-indigo-200">Total Moves</p>
                <p className="text-2xl font-bold text-green-300">
                  {game.moves}
                </p>
              </div>
            </div>

            <div className="mb-6 text-4xl">⭐ ⭐ ⭐</div>

            <button
              type="button"
              onClick={() => dispatch({ type: "RESTART" })}
              className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 px-5 py-3 font-bold text-white shadow-lg transition hover:scale-[1.02]"
            >
              Play Again
            </button>

            <button
              type="button"
              onClick={onBackToLevels}
              className="mt-3 w-full rounded-xl border border-cyan-300/40 bg-cyan-500/15 px-5 py-3 font-bold text-cyan-200 transition hover:bg-cyan-500/25"
            >
              🗺️ Level Selection
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default GameScreen;
