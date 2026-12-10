export function createCheckpoint(state) {
  return {
    worm: state.worm.map((seg) => ({ ...seg })),
    direction: state.direction,
    apples: state.apples.map((apple) => ({ ...apple })),
    blocks: (state.blocks || []).map((block) => ({ ...block })),
    lockedGates: (state.lockedGates || []).map((g) => ({ ...g })),
    keyItem: state.keyItem ? { ...state.keyItem } : null,
    rescueTarget: state.rescueTarget ? { ...state.rescueTarget } : null,
    hasKey: state.hasKey,
    rescued: state.rescued,
    moves: state.moves,
    collected: state.collected,
    score: state.score || 0,
    timestamp: Date.now(),
  };
}

export function restoreFromCheckpoint(state, checkpoint) {
  if (!checkpoint) return state;

  return {
    ...state,
    worm: checkpoint.worm.map((seg) => ({ ...seg })),
    direction: checkpoint.direction,
    apples: checkpoint.apples.map((apple) => ({ ...apple })),
    blocks: checkpoint.blocks.map((block) => ({ ...block })),
    lockedGates: checkpoint.lockedGates.map((g) => ({ ...g })),
    keyItem: checkpoint.keyItem ? { ...checkpoint.keyItem } : null,
    rescueTarget: checkpoint.rescueTarget
      ? { ...checkpoint.rescueTarget }
      : null,
    hasKey: checkpoint.hasKey,
    rescued: checkpoint.rescued,
    moves: checkpoint.moves,
    collected: checkpoint.collected,
    score: checkpoint.score,
    falling: false,
    hint: null,
  };
}
