export const WORM_SKINS = [
  {
    id: "azure",
    name: "Azure Classic",
    tag: "DEFAULT",
    tier: 1,
    expressionLabel: "Cheerful Smile",
    price: 0,
    headStart: "#60a5fa",
    headEnd: "#1d4ed8",
    bodyStart: "#3b82f6",
    bodyEnd: "#1e40af",
    belly: "#fde047",
    spot: "#93c5fd",
    stroke: "#172554",
    eyeRing: "#fef08a",
  },
  {
    id: "emerald",
    name: "Emerald Grove",
    tag: "POPULAR",
    tier: 1,
    expressionLabel: "Arcade Grin",
    price: 150,
    headStart: "#4ade80",
    headEnd: "#15803d",
    bodyStart: "#22c55e",
    bodyEnd: "#166534",
    belly: "#facc15",
    spot: "#86efac",
    stroke: "#052e16",
    eyeRing: "#fef08a",
  },
  {
    id: "candy",
    name: "Candy Sugar",
    tag: "SWEET",
    tier: 2,
    expressionLabel: "Cheeky Fang Smirk",
    price: 300,
    headStart: "#f472b6",
    headEnd: "#be185d",
    bodyStart: "#ec4899",
    bodyEnd: "#9d174d",
    belly: "#fef08a",
    spot: "#fbcfe8",
    stroke: "#500724",
    eyeRing: "#fef08a",
  },
  {
    id: "neon",
    name: "Neon Synthwave",
    tag: "GLOW",
    tier: 3,
    expressionLabel: "Fierce Twin-Fang",
    price: 500,
    headStart: "#22d3ee",
    headEnd: "#7e22ce",
    bodyStart: "#a855f7",
    bodyEnd: "#4c1d95",
    belly: "#f0abfc",
    spot: "#67e8f9",
    stroke: "#2e1065",
    eyeRing: "#fde047",
  },
  {
    id: "cyborg",
    name: "Cyborg Chrome",
    tag: "SCI-FI",
    tier: 4,
    expressionLabel: "Cyber Visor & Crest",
    price: 750,
    headStart: "#cbd5e1",
    headEnd: "#334155",
    bodyStart: "#94a3b8",
    bodyEnd: "#1e293b",
    belly: "#38bdf8",
    spot: "#38bdf8",
    stroke: "#0f172a",
    eyeRing: "#ef4444",
  },
  {
    id: "royal",
    name: "Royal Gold",
    tag: "LEGENDARY",
    tier: 5,
    expressionLabel: "Crowned Dragon King",
    price: 1000,
    headStart: "#fde047",
    headEnd: "#b45309",
    bodyStart: "#f59e0b",
    bodyEnd: "#78350f",
    belly: "#fef9c3",
    spot: "#fef08a",
    stroke: "#451a03",
    eyeRing: "#ffffff",
  },
];

export function getSkinById(skinId) {
  return WORM_SKINS.find((s) => s.id === skinId) || WORM_SKINS[0];
}

export function getWorldTheme(level = 1) {
  if (level <= 10) {
    return {
      title: "THE ENCHANTED GROVE",
      bg: "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 58%, #e0f2fe 100%)",
      border: "#bae6fd",
    };
  }
  if (level <= 20) {
    return {
      title: "SUNSET CANYON",
      bg: "linear-gradient(180deg, #fda4af 0%, #fed7aa 55%, #fef3c7 100%)",
      border: "#fed7aa",
    };
  }
  if (level <= 30) {
    return {
      title: "CRYSTAL CAVERN",
      bg: "linear-gradient(180deg, #312e81 0%, #4338ca 52%, #6366f1 100%)",
      border: "#a5b4fc",
    };
  }
  if (level <= 40) {
    return {
      title: "VOLCANIC RIDGE",
      bg: "linear-gradient(180deg, #450a0a 0%, #7f1d1d 55%, #b91c1c 100%)",
      border: "#fca5a5",
    };
  }
  return {
    title: "CELESTIAL CITADEL",
    bg: "linear-gradient(180deg, #0f172a 0%, #1e1b4b 50%, #3b0764 100%)",
    border: "#d8b4fe",
  };
}
