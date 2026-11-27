const levelData = [
  // LEVEL 1
  {
    levelId: 1,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 6 },
    apples: [{ x: 4, y: 3 }],
    portal: { x: 7, y: 1 },
    obstacles: [],
    moveLimit: 30,
    objective: "reach_portal",
  },

  // LEVEL 2
  {
    levelId: 2,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [{ x: 3, y: 5 }],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 35,
    objective: "reach_portal",
  },

  // LEVEL 3
  {
    levelId: 3,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 3, y: 5 },
      { x: 5, y: 3 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 40,
    objective: "reach_portal",
  },

  // LEVEL 4
  {
    levelId: 4,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 6 },
    apples: [
      { x: 3, y: 6 },
      { x: 5, y: 3 },
    ],
    portal: { x: 7, y: 1 },
    obstacles: [],
    moveLimit: 40,
    objective: "reach_portal",
  },

  // LEVEL 5
  {
    levelId: 5,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 2, y: 4 },
      { x: 5, y: 4 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 45,
    objective: "reach_portal",
  },

  // LEVEL 6
  {
    levelId: 6,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 5 },
      { x: 5, y: 5 },
      { x: 6, y: 2 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 50,
    objective: "reach_portal",
  },

  // LEVEL 7
  {
    levelId: 7,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 6 },
    apples: [
      { x: 3, y: 6 },
      { x: 5, y: 4 },
      { x: 2, y: 2 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 50,
    objective: "reach_portal",
  },

  // LEVEL 8
  {
    levelId: 8,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 6 },
      { x: 4, y: 4 },
      { x: 6, y: 2 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 55,
    objective: "reach_portal",
  },

  // LEVEL 9
  {
    levelId: 9,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 5, y: 5 },
      { x: 3, y: 2 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 55,
    objective: "reach_portal",
  },

  // LEVEL 10
  {
    levelId: 10,
    difficulty: "tutorial",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 6 },
      { x: 5, y: 6 },
      { x: 5, y: 3 },
      { x: 2, y: 2 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 65,
    objective: "reach_portal",
  },

  // LEVEL 11
  {
    levelId: 11,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 5 },
      { x: 5, y: 2 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 55,
    objective: "reach_portal",
  },

  // LEVEL 12
  {
    levelId: 12,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 6 },
    apples: [
      { x: 3, y: 6 },
      { x: 3, y: 3 },
      { x: 6, y: 3 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 55,
    objective: "reach_portal",
  },

  // LEVEL 13
  {
    levelId: 13,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 4 },
      { x: 7, y: 4 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 60,
    objective: "reach_portal",
  },

  // LEVEL 14
  {
    levelId: 14,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 0, y: 4 },
      { x: 3, y: 4 },
      { x: 6, y: 4 },
      { x: 6, y: 1 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 65,
    objective: "reach_portal",
  },

  // LEVEL 15
  {
    levelId: 15,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 5 },
      { x: 1, y: 3 },
      { x: 5, y: 2 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 65,
    objective: "reach_portal",
  },

  // LEVEL 16
  {
    levelId: 16,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 6 },
      { x: 6, y: 3 },
      { x: 2, y: 3 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 70,
    objective: "reach_portal",
  },

  // LEVEL 17
  {
    levelId: 17,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 6 },
    apples: [
      { x: 3, y: 6 },
      { x: 3, y: 2 },
      { x: 6, y: 2 },
      { x: 6, y: 5 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 70,
    objective: "reach_portal",
  },

  // LEVEL 18
  {
    levelId: 18,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 4 },
      { x: 1, y: 4 },
      { x: 1, y: 1 },
      { x: 5, y: 1 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 75,
    objective: "reach_portal",
  },

  // LEVEL 19
  {
    levelId: 19,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 3, y: 5 },
      { x: 6, y: 5 },
      { x: 6, y: 2 },
      { x: 2, y: 2 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 80,
    objective: "reach_portal",
  },

  // LEVEL 20
  {
    levelId: 20,
    difficulty: "easy",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 7 },
      { x: 5, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 1 },
    ],
    portal: { x: 7, y: 0 },
    obstacles: [],
    moveLimit: 85,
    objective: "reach_portal",
  },


  // LEVEL 21
  {
    levelId: 21,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 3, y: 4 },
      { x: 6, y: 4 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 2 } }
    ],
    moveLimit: 65,
    objective: "reach_portal"
  },

  // LEVEL 22
  {
    levelId: 22,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 5 },
      { x: 2, y: 3 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "spike", position: { x: 4, y: 3 } }
    ],
    moveLimit: 65,
    objective: "collect"
  },

  // LEVEL 23
  {
    levelId: 23,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 5 },
      { x: 3, y: 3 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 5, y: 2 } },
      { type: "wall", position: { x: 5, y: 3 } }
    ],
    moveLimit: 60,
    objective: "limited_moves"
  },

  // LEVEL 24
  {
    levelId: 24,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 4 },
      { x: 1, y: 2 },
      { x: 6, y: 2 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "spike", position: { x: 2, y: 4 } }
    ],
    moveLimit: 70,
    objective: "length"
  },

  // LEVEL 25
  {
    levelId: 25,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 6 },
      { x: 6, y: 3 },
      { x: 2, y: 3 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 4 } }
    ],
    moveLimit: 75,
    objective: "perfect_route"
  },

  // LEVEL 26
  {
    levelId: 26,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 5 },
      { x: 2, y: 3 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "pit", position: { x: 4, y: 4 } },
      { type: "wall", position: { x: 4, y: 3 } }
    ],
    moveLimit: 75,
    objective: "reach_portal"
  },

  // LEVEL 27
  {
    levelId: 27,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 5 },
      { x: 1, y: 3 },
      { x: 5, y: 2 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "spike", position: { x: 2, y: 5 } },
      { type: "wall", position: { x: 6, y: 4 } }
    ],
    moveLimit: 80,
    objective: "collect"
  },

  // LEVEL 28
  {
    levelId: 28,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 5 },
      { x: 3, y: 3 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "locked_gate", position: { x: 5, y: 2 } }
    ],
    moveLimit: 80,
    objective: "key_gate"
  },

  // LEVEL 29
  {
    levelId: 29,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 6 },
      { x: 5, y: 3 },
      { x: 2, y: 2 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 4 } },
      { type: "spike", position: { x: 1, y: 4 } }
    ],
    moveLimit: 85,
    objective: "length"
  },

  // LEVEL 30
  {
    levelId: 30,
    difficulty: "medium",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 7 },
      { x: 5, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 2 } },
      { type: "spike", position: { x: 6, y: 3 } }
    ],
    moveLimit: 90,
    objective: "rescue"
  },


  // LEVEL 31
  {
    levelId: 31,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 5 },
      { x: 2, y: 3 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 4 } },
      { type: "spike", position: { x: 4, y: 2 } }
    ],
    moveLimit: 75,
    objective: "reach_portal"
  },

  // LEVEL 32
  {
    levelId: 32,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 5 },
      { x: 3, y: 3 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "spike", position: { x: 4, y: 5 } },
      { type: "wall", position: { x: 4, y: 3 } }
    ],
    moveLimit: 75,
    objective: "collect"
  },

  // LEVEL 33
  {
    levelId: 33,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 5 },
      { x: 1, y: 3 },
      { x: 5, y: 2 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 3, y: 4 } },
      { type: "spike", position: { x: 6, y: 4 } }
    ],
    moveLimit: 70,
    objective: "limited_moves"
  },

  // LEVEL 34
  {
    levelId: 34,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 6 },
      { x: 5, y: 3 },
      { x: 2, y: 2 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "pit", position: { x: 4, y: 5 } },
      { type: "wall", position: { x: 4, y: 2 } }
    ],
    moveLimit: 75,
    objective: "length"
  },

  // LEVEL 35
  {
    levelId: 35,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 6 },
      { x: 6, y: 3 },
      { x: 2, y: 3 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 5 } },
      { type: "spike", position: { x: 2, y: 5 } },
      { type: "wall", position: { x: 5, y: 2 } }
    ],
    moveLimit: 80,
    objective: "perfect_route"
  },

  // LEVEL 36
  {
    levelId: 36,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 4 },
      { x: 1, y: 2 },
      { x: 6, y: 2 },
      { x: 6, y: 5 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "spike", position: { x: 3, y: 5 } },
      { type: "pit", position: { x: 5, y: 3 } }
    ],
    moveLimit: 85,
    objective: "reach_portal"
  },

  // LEVEL 37
  {
    levelId: 37,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 6 },
      { x: 5, y: 3 },
      { x: 2, y: 2 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 3, y: 5 } },
      { type: "spike", position: { x: 4, y: 3 } },
      { type: "wall", position: { x: 1, y: 4 } }
    ],
    moveLimit: 85,
    objective: "collect"
  },

  // LEVEL 38
  {
    levelId: 38,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 5 },
      { x: 3, y: 3 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "locked_gate", position: { x: 5, y: 2 } },
      { type: "wall", position: { x: 4, y: 4 } },
      { type: "spike", position: { x: 2, y: 4 } }
    ],
    moveLimit: 85,
    objective: "key_gate"
  },

  // LEVEL 39
  {
    levelId: 39,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 5 },
      { x: 1, y: 3 },
      { x: 5, y: 2 },
      { x: 6, y: 5 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "pit", position: { x: 2, y: 5 } },
      { type: "wall", position: { x: 3, y: 3 } },
      { type: "spike", position: { x: 6, y: 3 } }
    ],
    moveLimit: 90,
    objective: "length"
  },

  // LEVEL 40
  {
    levelId: 40,
    difficulty: "hard",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 7 },
      { x: 5, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 2 } },
      { type: "spike", position: { x: 6, y: 3 } },
      { type: "pit", position: { x: 3, y: 5 } }
    ],
    moveLimit: 90,
    objective: "rescue"
  },


  // LEVEL 41
  {
    levelId: 41,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 6 },
      { x: 5, y: 3 },
      { x: 2, y: 2 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 5 } },
      { type: "spike", position: { x: 3, y: 3 } },
      { type: "pit", position: { x: 6, y: 4 } }
    ],
    moveLimit: 85,
    objective: "reach_portal"
  },

  // LEVEL 42
  {
    levelId: 42,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 5 },
      { x: 1, y: 3 },
      { x: 5, y: 2 },
      { x: 6, y: 5 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "spike", position: { x: 3, y: 6 } },
      { type: "wall", position: { x: 3, y: 4 } },
      { type: "pit", position: { x: 6, y: 3 } }
    ],
    moveLimit: 85,
    objective: "collect"
  },

  // LEVEL 43
  {
    levelId: 43,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 5 },
      { x: 3, y: 3 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 6 } },
      { type: "spike", position: { x: 4, y: 4 } },
      { type: "wall", position: { x: 2, y: 4 } }
    ],
    moveLimit: 80,
    objective: "limited_moves"
  },

  // LEVEL 44
  {
    levelId: 44,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 6 },
      { x: 5, y: 3 },
      { x: 2, y: 2 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "pit", position: { x: 3, y: 6 } },
      { type: "wall", position: { x: 4, y: 4 } },
      { type: "spike", position: { x: 1, y: 4 } }
    ],
    moveLimit: 85,
    objective: "length"
  },

  // LEVEL 45
  {
    levelId: 45,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 5 },
      { x: 1, y: 3 },
      { x: 5, y: 2 },
      { x: 6, y: 5 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 3, y: 5 } },
      { type: "spike", position: { x: 5, y: 4 } },
      { type: "pit", position: { x: 2, y: 2 } }
    ],
    moveLimit: 85,
    objective: "perfect_route"
  },

  // LEVEL 46
  {
    levelId: 46,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 6 },
      { x: 6, y: 3 },
      { x: 3, y: 2 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "locked_gate", position: { x: 5, y: 2 } },
      { type: "wall", position: { x: 4, y: 5 } },
      { type: "spike", position: { x: 2, y: 4 } }
    ],
    moveLimit: 90,
    objective: "key_gate"
  },

  // LEVEL 47
  {
    levelId: 47,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 1, y: 7 },
    apples: [
      { x: 4, y: 7 },
      { x: 4, y: 4 },
      { x: 1, y: 2 },
      { x: 5, y: 2 },
      { x: 6, y: 5 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "pit", position: { x: 2, y: 5 } },
      { type: "spike", position: { x: 3, y: 3 } },
      { type: "wall", position: { x: 6, y: 3 } }
    ],
    moveLimit: 90,
    objective: "collect"
  },

  // LEVEL 48
  {
    levelId: 48,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 6 },
      { x: 5, y: 3 },
      { x: 2, y: 2 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 3, y: 6 } },
      { type: "spike", position: { x: 4, y: 4 } },
      { type: "pit", position: { x: 1, y: 4 } }
    ],
    moveLimit: 90,
    objective: "rescue"
  },

  // LEVEL 49
  {
    levelId: 49,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 3, y: 7 },
      { x: 6, y: 5 },
      { x: 3, y: 3 },
      { x: 6, y: 1 },
      { x: 2, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 5 } },
      { type: "spike", position: { x: 4, y: 3 } },
      { type: "pit", position: { x: 2, y: 4 } },
      { type: "wall", position: { x: 1, y: 2 } }
    ],
    moveLimit: 95,
    objective: "length"
  },

  // LEVEL 50
  {
    levelId: 50,
    difficulty: "expert",
    grid: { rows: 8, columns: 8 },
    wormStart: { x: 0, y: 7 },
    apples: [
      { x: 2, y: 7 },
      { x: 5, y: 7 },
      { x: 5, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 1 },
      { x: 6, y: 1 }
    ],
    portal: { x: 7, y: 0 },
    obstacles: [
      { type: "wall", position: { x: 4, y: 2 } },
      { type: "spike", position: { x: 6, y: 3 } },
      { type: "pit", position: { x: 3, y: 5 } },
      { type: "wall", position: { x: 1, y: 3 } }
    ],
    moveLimit: 100,
    objective: "rescue"
  },

];

export default levelData;
