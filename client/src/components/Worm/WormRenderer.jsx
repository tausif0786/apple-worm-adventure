import { getSkinById } from "../../config/skinsConfig";

const OPPOSITE_DIR = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

// Keeps belly consistently on bottom (horizontal) and right (vertical)
const HEAD_TRANSFORM = {
  right: "",
  left: "matrix(-1 0 0 1 100 0)",
  up: "matrix(0 -1 1 0 0 100)",
  down: "matrix(0 1 1 0 0 0)",
};

const TAIL_TRANSFORM = {
  left: "",
  right: "matrix(-1 0 0 1 100 0)",
  up: "matrix(0 1 1 0 0 0)",
  down: "matrix(0 -1 1 0 0 100)",
};

const SKIN_STYLE_OVERRIDES = {
  azure: {
    tier: 1,
    bodyLight: "#93c5fd",
    bodyMid: "#60a5fa",
    bodyMain: "#3b82f6",
    bodyDark: "#1e40af",
    headDeep: "#1d4ed8",
    bellyLight: "#fef9c3",
    bellyMid: "#fde047",
    bellyDark: "#facc15",
    stroke: "#172554",
    seam: "#1d4ed8",
    highlight: "#dbeafe",
    iris: "#1e3a8a",
    pupil: "#172554",
    tongue: "#fb7185",
    tongueStroke: "#9f1239",
    accent: "#fde047",
  },
  emerald: {
    tier: 1,
    bodyLight: "#86efac",
    bodyMid: "#4ade80",
    bodyMain: "#22c55e",
    bodyDark: "#166534",
    headDeep: "#15803d",
    bellyLight: "#fef08a",
    bellyMid: "#facc15",
    bellyDark: "#eab308",
    stroke: "#052e16",
    seam: "#15803d",
    highlight: "#dcfce7",
    iris: "#14532d",
    pupil: "#052e16",
    tongue: "#fb7185",
    tongueStroke: "#9f1239",
    accent: "#facc15",
  },
  candy: {
    tier: 2,
    bodyLight: "#fbcfe8",
    bodyMid: "#f472b6",
    bodyMain: "#ec4899",
    bodyDark: "#9d174d",
    headDeep: "#be185d",
    bellyLight: "#fffbeb",
    bellyMid: "#fef08a",
    bellyDark: "#fde047",
    stroke: "#500724",
    seam: "#be185d",
    highlight: "#fce7f3",
    iris: "#9d174d",
    pupil: "#500724",
    tongue: "#fb7185",
    tongueStroke: "#881337",
    accent: "#fef08a",
  },
  neon: {
    tier: 3,
    bodyLight: "#67e8f9",
    bodyMid: "#c084fc",
    bodyMain: "#a855f7",
    bodyDark: "#4c1d95",
    headDeep: "#7e22ce",
    bellyLight: "#fae8ff",
    bellyMid: "#f0abfc",
    bellyDark: "#d946ef",
    stroke: "#2e1065",
    seam: "#22d3ee",
    highlight: "#a5f3fc",
    iris: "#06b6d4",
    pupil: "#2e1065",
    tongue: "#22d3ee",
    tongueStroke: "#155e75",
    accent: "#22d3ee",
  },
  cyborg: {
    tier: 4,
    bodyLight: "#f1f5f9",
    bodyMid: "#cbd5e1",
    bodyMain: "#64748b",
    bodyDark: "#1e293b",
    headDeep: "#334155",
    bellyLight: "#cffafe",
    bellyMid: "#38bdf8",
    bellyDark: "#0284c7",
    stroke: "#0f172a",
    seam: "#38bdf8",
    highlight: "#ffffff",
    iris: "#ef4444",
    pupil: "#450a0a",
    tongue: "#38bdf8",
    tongueStroke: "#0c4a6e",
    accent: "#38bdf8",
  },
  royal: {
    tier: 5,
    bodyLight: "#fef9c3",
    bodyMid: "#fde047",
    bodyMain: "#f59e0b",
    bodyDark: "#78350f",
    headDeep: "#b45309",
    bellyLight: "#ffffff",
    bellyMid: "#fef3c7",
    bellyDark: "#fcd34d",
    stroke: "#451a03",
    seam: "#b45309",
    highlight: "#ffffff",
    iris: "#dc2626",
    pupil: "#450a0a",
    tongue: "#fb7185",
    tongueStroke: "#881337",
    accent: "#fde047",
  },
};

export function getSkinPalette(skinId = "azure", priceOverride = null) {
  const cfg = getSkinById(skinId);
  const key = String(cfg?.id || skinId || "azure")
    .toLowerCase()
    .trim();
  const preset = SKIN_STYLE_OVERRIDES[key];

  if (preset) {
    const activePrice =
      typeof priceOverride === "number" ? priceOverride : cfg.price;
    let tier = preset.tier;
    if (activePrice >= 1000) tier = 5;
    else if (activePrice >= 750) tier = Math.max(tier, 4);
    else if (activePrice >= 500) tier = Math.max(tier, 3);
    else if (activePrice >= 300) tier = Math.max(tier, 2);

    return { ...preset, id: key, tier };
  }

  return {
    id: key,
    tier: cfg.tier || 1,
    bodyLight: cfg.spot || cfg.headStart || "#60a5fa",
    bodyMid: cfg.headStart || "#3b82f6",
    bodyMain: cfg.bodyStart || "#2563eb",
    bodyDark: cfg.bodyEnd || "#1e40af",
    headDeep: cfg.headEnd || "#1d4ed8",
    bellyLight: "#ffffff",
    bellyMid: cfg.belly || "#fde047",
    bellyDark: cfg.eyeRing || "#facc15",
    stroke: cfg.stroke || "#172554",
    seam: cfg.headEnd || "#1d4ed8",
    highlight: "#ffffff",
    iris: cfg.stroke || "#172554",
    pupil: "#090d16",
    tongue: "#fb7185",
    tongueStroke: "#9f1239",
    accent: cfg.eyeRing || "#fde047",
  };
}

function getGradIds(skinId) {
  const safe = String(skinId || "azure")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_");
  return {
    bodyH: `aw-bh-${safe}`,
    bodyV: `aw-bv-${safe}`,
    bellyH: `aw-yh-${safe}`,
    bellyV: `aw-yv-${safe}`,
    head: `aw-hd-${safe}`,
  };
}

function SkinGradientDefs({ palette, ids }) {
  return (
    <defs>
      <linearGradient id={ids.bodyH} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={palette.bodyLight} />
        <stop offset="28%" stopColor={palette.bodyMid} />
        <stop offset="72%" stopColor={palette.bodyMain} />
        <stop offset="100%" stopColor={palette.bodyDark} />
      </linearGradient>

      <linearGradient id={ids.bodyV} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={palette.bodyLight} />
        <stop offset="28%" stopColor={palette.bodyMid} />
        <stop offset="72%" stopColor={palette.bodyMain} />
        <stop offset="100%" stopColor={palette.bodyDark} />
      </linearGradient>

      <linearGradient id={ids.bellyH} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={palette.bellyLight} />
        <stop offset="52%" stopColor={palette.bellyMid} />
        <stop offset="100%" stopColor={palette.bellyDark} />
      </linearGradient>

      <linearGradient id={ids.bellyV} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={palette.bellyLight} />
        <stop offset="52%" stopColor={palette.bellyMid} />
        <stop offset="100%" stopColor={palette.bellyDark} />
      </linearGradient>

      <radialGradient id={ids.head} cx="42%" cy="32%" r="65%">
        <stop offset="0%" stopColor={palette.bodyLight} />
        <stop offset="52%" stopColor={palette.bodyMain} />
        <stop offset="100%" stopColor={palette.headDeep} />
      </radialGradient>
    </defs>
  );
}

function getAdjacentDir(from, to) {
  if (!from || !to) return null;
  const dr = to.row - from.row;
  const dc = to.col - from.col;
  if (Math.abs(dr) + Math.abs(dc) !== 1) return null;
  if (dr === -1) return "up";
  if (dr === 1) return "down";
  if (dc === -1) return "left";
  if (dc === 1) return "right";
  return null;
}

export function getSegmentProps(
  worm = [],
  index = 0,
  fallbackDirection = "right",
) {
  const curr = worm[index];
  if (!curr) {
    return { type: "head", direction: fallbackDirection };
  }

  // 1. HEAD SEGMENT
  if (index === 0) {
    const neckDir = getAdjacentDir(curr, worm[1]);
    const faceDir = neckDir ? OPPOSITE_DIR[neckDir] : fallbackDirection;
    return {
      type: "head",
      direction: faceDir || fallbackDirection,
    };
  }

  // 2. TAIL SEGMENT
  if (index === worm.length - 1) {
    const connectDir =
      getAdjacentDir(curr, worm[index - 1]) || OPPOSITE_DIR[fallbackDirection];
    return {
      type: "tail",
      connectDir,
    };
  }

  // 3. MIDDLE BODY OR CORNER SEGMENT
  const prevDir = getAdjacentDir(curr, worm[index - 1]);
  const nextDir = getAdjacentDir(curr, worm[index + 1]);

  if (!prevDir || !nextDir) {
    return {
      type: "straight",
      orientation:
        fallbackDirection === "up" || fallbackDirection === "down"
          ? "vertical"
          : "horizontal",
    };
  }

  if (OPPOSITE_DIR[prevDir] === nextDir) {
    return {
      type: "straight",
      orientation:
        prevDir === "up" || prevDir === "down" ? "vertical" : "horizontal",
    };
  }

  return {
    type: "corner",
    fromDir: prevDir,
    toDir: nextDir,
  };
}

export function SnakeSvgDefs() {
  return null;
}

function CornerSegment({ fromDir, toDir, palette, ids }) {
  const {
    stroke: strokeColor,
    seam: seamColor,
    highlight: highlightColor,
  } = palette;
  const key = [fromDir, toDir].sort().join("-");

  if (key === "left-up") {
    return (
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        style={{ display: "block", overflow: "visible" }}
      >
        <SkinGradientDefs palette={palette} ids={ids} />
        <path
          d="M -2 20 Q 20 20 20 -2 L 80 -2 Q 80 80 -2 80 Z"
          fill={`url(#${ids.bodyH})`}
        />
        <path
          d="M -2 65 Q 65 65 65 -2 L 80 -2 Q 80 80 -2 80 Z"
          fill={`url(#${ids.bellyH})`}
        />
        <path
          d="M -2 65 Q 65 65 65 -2"
          fill="none"
          stroke={seamColor}
          strokeWidth="1.9"
        />
        <path
          d="M -2 25 Q 25 25 25 -2"
          fill="none"
          stroke={highlightColor}
          strokeWidth="4.5"
          opacity="0.55"
        />
        <path
          d="M 19 19 Q 47 47 74 74"
          fill="none"
          stroke={seamColor}
          strokeWidth="1.9"
          opacity="0.5"
        />
        <path
          d="M -2 20 Q 20 20 20 -2"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
        />
        <path
          d="M -2 80 Q 80 80 80 -2"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
        />
      </svg>
    );
  }

  if (key === "down-right") {
    return (
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        style={{ display: "block", overflow: "visible" }}
      >
        <SkinGradientDefs palette={palette} ids={ids} />
        <path
          d="M 20 102 Q 20 20 102 20 L 102 80 Q 80 80 80 102 Z"
          fill={`url(#${ids.bodyH})`}
        />
        <path
          d="M 65 102 Q 65 65 102 65 L 102 80 Q 80 80 80 102 Z"
          fill={`url(#${ids.bellyH})`}
        />
        <path
          d="M 65 102 Q 65 65 102 65"
          fill="none"
          stroke={seamColor}
          strokeWidth="1.9"
        />
        <path
          d="M 25 102 Q 25 25 102 25"
          fill="none"
          stroke={highlightColor}
          strokeWidth="4.5"
          opacity="0.55"
        />
        <path
          d="M 26 26 Q 53 53 81 81"
          fill="none"
          stroke={seamColor}
          strokeWidth="1.9"
          opacity="0.5"
        />
        <path
          d="M 20 102 Q 20 20 102 20"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
        />
        <path
          d="M 80 102 Q 80 80 102 80"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
        />
      </svg>
    );
  }

  if (key === "down-left") {
    return (
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        style={{ display: "block", overflow: "visible" }}
      >
        <SkinGradientDefs palette={palette} ids={ids} />
        <path
          d="M -2 20 Q 80 20 80 102 L 20 102 Q 20 80 -2 80 Z"
          fill={`url(#${ids.bodyH})`}
        />
        <path
          d="M -2 65 C 50 65, 65 76, 65 102 L 80 102 Q 80 76 52 61 C 34 63, 14 65, -2 65 Z"
          fill={`url(#${ids.bellyH})`}
        />
        <path
          d="M -2 65 C 50 65, 65 76, 65 102"
          fill="none"
          stroke={seamColor}
          strokeWidth="1.9"
        />
        <path
          d="M -2 25 Q 75 25 75 102"
          fill="none"
          stroke={highlightColor}
          strokeWidth="4.5"
          opacity="0.55"
        />
        <path
          d="M 74 26 Q 47 53 19 81"
          fill="none"
          stroke={seamColor}
          strokeWidth="1.9"
          opacity="0.5"
        />
        <path
          d="M -2 20 Q 80 20 80 102"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
        />
        <path
          d="M -2 80 Q 20 80 20 102"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      width="100%"
      height="100%"
      style={{ display: "block", overflow: "visible" }}
    >
      <SkinGradientDefs palette={palette} ids={ids} />
      <path
        d="M 20 -2 Q 20 80 102 80 L 102 20 Q 80 20 80 -2 Z"
        fill={`url(#${ids.bodyH})`}
      />
      <path
        d="M 65 -2 C 65 50, 76 65, 102 65 L 102 80 Q 76 80 61 52 C 63 34, 65 14, 65 -2 Z"
        fill={`url(#${ids.bellyH})`}
      />
      <path
        d="M 65 -2 C 65 50, 76 65, 102 65"
        fill="none"
        stroke={seamColor}
        strokeWidth="1.9"
      />
      <path
        d="M 25 -2 Q 25 75 102 75"
        fill="none"
        stroke={highlightColor}
        strokeWidth="4.5"
        opacity="0.55"
      />
      <path
        d="M 26 74 Q 53 47 81 19"
        fill="none"
        stroke={seamColor}
        strokeWidth="1.9"
        opacity="0.5"
      />
      <path
        d="M 20 -2 Q 20 80 102 80"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.8"
      />
      <path
        d="M 80 -2 Q 80 20 102 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.8"
      />
    </svg>
  );
}

export function WormPiece({ segmentProps, skinId = "azure", price = null }) {
  const { type } = segmentProps;
  const palette = getSkinPalette(skinId, price);
  const ids = getGradIds(palette.id);
  const {
    stroke: strokeColor,
    seam: seamColor,
    highlight: highlightColor,
    tier,
    accent,
  } = palette;

  // 1. STRAIGHT BODY SEGMENT
  if (type === "straight") {
    const isVertical = segmentProps.orientation === "vertical";

    return (
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        style={{ display: "block", overflow: "visible" }}
      >
        <SkinGradientDefs palette={palette} ids={ids} />

        {isVertical ? (
          <>
            {/* Tier 5 Royal Golden Dorsal Spines */}
            {tier >= 5 && (
              <>
                <polygon
                  points="20,18 9,28 20,38"
                  fill={accent}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
                <polygon
                  points="20,62 9,72 20,82"
                  fill={accent}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
              </>
            )}

            <rect
              x="20"
              y="-2"
              width="60"
              height="104"
              fill={`url(#${ids.bodyV})`}
            />
            <rect
              x="65"
              y="-2"
              width="15"
              height="104"
              fill={`url(#${ids.bellyV})`}
            />
            <line
              x1="65"
              y1="-2"
              x2="65"
              y2="102"
              stroke={seamColor}
              strokeWidth="1.9"
            />

            <rect
              x="24.5"
              y="-2"
              width="5"
              height="104"
              fill={highlightColor}
              opacity="0.55"
            />

            {/* Tier 3+ Diamond / Cyber Scale Crest */}
            {tier >= 3 && (
              <>
                <polygon
                  points="43,22 50,30 43,38 36,30"
                  fill={accent}
                  opacity="0.65"
                />
                <polygon
                  points="43,66 50,74 43,82 36,74"
                  fill={accent}
                  opacity="0.65"
                />
              </>
            )}

            <path
              d="M 21 25 Q 50 30 79 25"
              fill="none"
              stroke={seamColor}
              strokeWidth="1.9"
              opacity="0.55"
            />
            <path
              d="M 21 75 Q 50 80 79 75"
              fill="none"
              stroke={seamColor}
              strokeWidth="1.9"
              opacity="0.55"
            />

            <line
              x1="20"
              y1="-2"
              x2="20"
              y2="102"
              stroke={strokeColor}
              strokeWidth="2.8"
            />
            <line
              x1="80"
              y1="-2"
              x2="80"
              y2="102"
              stroke={strokeColor}
              strokeWidth="2.8"
            />
          </>
        ) : (
          <>
            {/* Tier 5 Royal Golden Dorsal Spines */}
            {tier >= 5 && (
              <>
                <polygon
                  points="18,20 28,9 38,20"
                  fill={accent}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
                <polygon
                  points="62,20 72,9 82,20"
                  fill={accent}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
              </>
            )}

            <rect
              x="-2"
              y="20"
              width="104"
              height="60"
              fill={`url(#${ids.bodyH})`}
            />
            <rect
              x="-2"
              y="65"
              width="104"
              height="15"
              fill={`url(#${ids.bellyH})`}
            />
            <line
              x1="-2"
              y1="65"
              x2="102"
              y2="65"
              stroke={seamColor}
              strokeWidth="1.9"
            />

            <rect
              x="-2"
              y="24.5"
              width="104"
              height="5"
              fill={highlightColor}
              opacity="0.55"
            />

            {/* Tier 3+ Diamond / Cyber Scale Crest */}
            {tier >= 3 && (
              <>
                <polygon
                  points="22,43 30,36 38,43 30,50"
                  fill={accent}
                  opacity="0.65"
                />
                <polygon
                  points="66,43 74,36 82,43 74,50"
                  fill={accent}
                  opacity="0.65"
                />
              </>
            )}

            <path
              d="M 25 21 Q 30 50 25 79"
              fill="none"
              stroke={seamColor}
              strokeWidth="1.9"
              opacity="0.55"
            />
            <path
              d="M 75 21 Q 80 50 75 79"
              fill="none"
              stroke={seamColor}
              strokeWidth="1.9"
              opacity="0.55"
            />

            <line
              x1="-2"
              y1="20"
              x2="102"
              y2="20"
              stroke={strokeColor}
              strokeWidth="2.8"
            />
            <line
              x1="-2"
              y1="80"
              x2="102"
              y2="80"
              stroke={strokeColor}
              strokeWidth="2.8"
            />
          </>
        )}
      </svg>
    );
  }

  // 2. SEAMLESS CURVED CORNER SEGMENT
  if (type === "corner") {
    return (
      <CornerSegment
        fromDir={segmentProps.fromDir}
        toDir={segmentProps.toDir}
        palette={palette}
        ids={ids}
      />
    );
  }

  // 3. GRACEFUL TAPERED TAIL SEGMENT
  if (type === "tail") {
    const transform = TAIL_TRANSFORM[segmentProps.connectDir] ?? "";
    return (
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        style={{ display: "block", overflow: "visible" }}
      >
        <SkinGradientDefs palette={palette} ids={ids} />
        <g transform={transform}>
          {tier >= 5 && (
            <polygon
              points="16,21 25,11 33,23"
              fill={accent}
              stroke={strokeColor}
              strokeWidth="1.8"
            />
          )}

          <path
            d="M -2 20 C 24 20, 50 32, 70 39 C 80 42, 86 40, 90 36 C 86 52, 70 74, 41 78.5 C 22 80.5, 7 80, -2 80 Z"
            fill={`url(#${ids.bodyH})`}
          />

          <path
            d="M -2 65 C 26 65, 54 61, 74 50 C 81 46, 86 41, 88 38 C 82 54, 66 72.5, 41 77 C 22 79, 7 78.5, -2 78.5 Z"
            fill={`url(#${ids.bellyH})`}
          />
          <path
            d="M -2 65 C 26 65, 54 61, 74 50 C 81 46, 86 41, 88 38"
            fill="none"
            stroke={seamColor}
            strokeWidth="1.9"
          />

          <path
            d="M 0 25.5 C 24 25.5, 46 35, 66 42"
            fill="none"
            stroke={highlightColor}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.55"
          />

          <path
            d="M 20 22 Q 25 50 20 78"
            fill="none"
            stroke={seamColor}
            strokeWidth="1.9"
            opacity="0.55"
          />
          <path
            d="M 47 32 Q 51 50 46 70"
            fill="none"
            stroke={seamColor}
            strokeWidth="1.8"
            opacity="0.5"
          />

          <path
            d="M -2 20 C 24 20, 50 32, 70 39 C 80 42, 86 40, 90 36 C 86 52, 70 74, 41 78.5 C 22 80.5, 7 80, -2 80"
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  }

  // 4. HEAD SEGMENT — EXPRESSION & HEADGEAR UPGRADE BY PRICE TIER
  const headTransform = HEAD_TRANSFORM[segmentProps.direction] ?? "";

  return (
    <svg
      viewBox="0 0 100 100"
      width="100%"
      height="100%"
      style={{ display: "block", overflow: "visible" }}
    >
      <SkinGradientDefs palette={palette} ids={ids} />
      <g transform={headTransform}>
        {/* Tier 5 Royal Dragon Swept-Back Golden Horns */}
        {tier >= 5 && (
          <>
            <path
              d="M 24 16 C 13 7, 5 2, 0 0 C 6 9, 12 15, 18 21 Z"
              fill={accent}
              stroke={strokeColor}
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M 42 13 C 33 4, 26 -1, 21 -3 C 27 6, 32 11, 36 17 Z"
              fill={highlightColor}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </>
        )}

        {/* Tier 3+ Sleek Cheek Side-Fins */}
        {tier >= 3 && (
          <path
            d="M 18 46 L 4 39 L 12 52 L 3 60 L 18 63 Z"
            fill={accent}
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        )}

        {/* Forked Tongue */}
        <path
          d={
            tier >= 4
              ? "M 80 56 C 90 58, 98 60, 106 57 L 99 63 L 105 69 C 96 67, 88 63, 79 60 Z"
              : "M 81 57 C 89 59, 95 61, 101 59 L 96 63 L 100 67 C 93 66, 87 63, 80 60 Z"
          }
          fill={palette.tongue}
          stroke={palette.tongueStroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Head Fill */}
        <path
          d="M -2 20 L 20 19 C 28 8, 45 8, 53 17 C 62 11, 74 14, 78 26 C 86 31, 90 39, 89 49 C 88 65, 73 82, 42 82 C 22 82, 9 80, -2 80 Z"
          fill={`url(#${ids.head})`}
        />

        {/* Lower Jaw */}
        <path
          d="M -2 65 C 12 65, 27 67, 44 67 C 64 67, 79 61, 87 51 C 86 66, 71 80.5, 42 80.5 C 22 80.5, 9 78.5, -2 78.5 Z"
          fill={`url(#${ids.bellyH})`}
        />
        <path
          d="M -2 65 C 12 65, 27 67, 44 67 C 64 67, 79 61, 87 51"
          fill="none"
          stroke={seamColor}
          strokeWidth="1.9"
        />

        {/* Outer Border Only (Neck open at x=-2) */}
        <path
          d="M -2 20 L 20 19 C 28 8, 45 8, 53 17 C 62 11, 74 14, 78 26 C 86 31, 90 39, 89 49 C 88 65, 73 82, 42 82 C 22 82, 9 80, -2 80"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Tier 4 Cyborg Metallic Tech-Crest */}
        {tier === 4 && (
          <g>
            <polygon
              points="26,15 37,4 50,8 44,17"
              fill={accent}
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="38" cy="11" r="2.2" fill="#ef4444" />
          </g>
        )}

        {/* Tier 5 Royal Golden Crown + Ruby Gem */}
        {tier >= 5 && (
          <g>
            <path
              d="M 27 14 L 24 1 L 34 8 L 43 -2 L 51 8 L 60 2 L 55 15 Z"
              fill="#fde047"
              stroke="#451a03"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="43" cy="8" r="2.4" fill="#dc2626" />
            <circle cx="31" cy="10" r="1.6" fill="#0ea5e9" />
            <circle cx="53" cy="10" r="1.6" fill="#0ea5e9" />
          </g>
        )}

        {/* Glossy Brow & Snout Highlights */}
        <ellipse
          cx="40"
          cy="15.5"
          rx="9"
          ry="3.2"
          fill={highlightColor}
          opacity="0.6"
        />
        <ellipse
          cx="74"
          cy="33"
          rx="7"
          ry="3"
          transform="rotate(24 74 33)"
          fill={highlightColor}
          opacity="0.45"
        />

        {/* ===== EYES ===== */}
        {/* Far Eye */}
        <ellipse
          cx="63"
          cy="28"
          rx="8"
          ry="10.2"
          fill={tier === 4 ? "#fee2e2" : tier >= 5 ? "#fef9c3" : "#ffffff"}
          stroke={strokeColor}
          strokeWidth="2.1"
        />
        {tier >= 3 ? (
          <>
            <ellipse
              cx="65.2"
              cy="28.5"
              rx="4.6"
              ry="6.4"
              fill={palette.iris}
            />
            <ellipse
              cx="65.6"
              cy="28.5"
              rx="1.7"
              ry="5.2"
              fill={palette.pupil}
            />
          </>
        ) : (
          <>
            <ellipse
              cx="65.2"
              cy="28.5"
              rx="4.8"
              ry="6.2"
              fill={palette.iris}
            />
            <circle cx="66.2" cy="28.5" r="2.8" fill={palette.pupil} />
          </>
        )}
        <circle cx="63.5" cy="25.5" r="2.1" fill="#ffffff" />

        {/* Main Front Eye */}
        <ellipse
          cx="45"
          cy="30.5"
          rx="9.8"
          ry="12"
          fill={tier === 4 ? "#fee2e2" : tier >= 5 ? "#fef9c3" : "#ffffff"}
          stroke={strokeColor}
          strokeWidth="2.3"
        />
        {tier >= 3 ? (
          <>
            <ellipse cx="47.5" cy="31" rx="5.5" ry="7.4" fill={palette.iris} />
            <ellipse cx="48" cy="31" rx="2" ry="6" fill={palette.pupil} />
          </>
        ) : (
          <>
            <ellipse cx="47.5" cy="31" rx="5.6" ry="7.2" fill={palette.iris} />
            <circle cx="48.5" cy="31" r="3.4" fill={palette.pupil} />
          </>
        )}
        <circle cx="45" cy="27.5" r="2.6" fill="#ffffff" />
        <circle cx="50.5" cy="34" r="1.2" fill="#ffffff" />

        {/* ===== EYEBROWS ===== */}
        {tier === 2 && (
          <>
            <path
              d="M 35 19 Q 45 16, 54 20"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M 57 17 Q 64 15, 70 19"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </>
        )}

        {tier >= 3 && (
          <>
            <path
              d="M 34 18 L 54 24"
              fill="none"
              stroke={strokeColor}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 71 18 L 56 22"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Nostril */}
        <circle cx="81" cy="40" r="1.8" fill={strokeColor} />

        {/* ===== MOUTH & FANGS ===== */}
        {tier === 1 && (
          <>
            <path
              d="M 49 55 Q 67 66, 87 51"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 46 51 Q 50 55, 46 59"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </>
        )}

        {tier === 2 && (
          <>
            <path
              d="M 48 56 Q 68 67, 87 49"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <polygon
              points="73,56 76,63 79,54"
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M 45 52 Q 50 56, 46 60"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}

        {tier >= 3 && (
          <>
            <path
              d="M 46 54 Q 67 69, 87 48"
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.7"
              strokeLinecap="round"
            />
            <polygon
              points="75,55 78,63 81,52"
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <polygon
              points="57,59 60,66 63,60"
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M 33 49 L 40 53 L 33 57"
              fill="none"
              stroke={accent}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </g>
    </svg>
  );
}
