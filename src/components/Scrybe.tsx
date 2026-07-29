"use client";
import { useEffect, useRef, useState } from "react";
import { getExpression } from "@/lib/expressions";
import type { Accessory, EyeStyle, MouthStyle, Pose } from "@/lib/expressions";
import { useStore } from "@/lib/store";

const POSE: Record<Pose, string> = {
  upright: "rotate(0 60 60)",
  lean: "rotate(-8 60 60)",
  tilt: "rotate(10 60 60)",
  low: "translate(0 5) rotate(-3 60 60)",
  high: "translate(0 -5) rotate(3 60 60)",
  spin: "rotate(-16 60 60)",
  forward: "translate(0 -1) scale(1.03)",
};

function Eyes({ style, brow, ink }: { style: EyeStyle; brow: number; ink: string }) {
  const L = 47;
  const R = 73;
  const y = 52;
  const common = { fill: ink, stroke: ink } as const;
  const eye = (cx: number, mirror = 1) => {
    switch (style) {
      case "dot":
        return <circle cx={cx} cy={y} r={3.1} fill={ink} />;
      case "wide":
        return (
          <g>
            <circle cx={cx} cy={y} r={5.4} fill="var(--parchment-raised)" stroke={ink} strokeWidth={1.6} />
            <circle cx={cx + mirror * 0.9} cy={y + 0.6} r={2.5} fill={ink} />
          </g>
        );
      case "half":
        return (
          <g>
            <path d={`M${cx - 5} ${y} a5 5 0 0 1 10 0`} fill={ink} />
            <line x1={cx - 5.4} y1={y} x2={cx + 5.4} y2={y} stroke={ink} strokeWidth={1.5} strokeLinecap="round" />
          </g>
        );
      case "closed":
        return <path d={`M${cx - 5} ${y} q5 4.5 10 0`} fill="none" stroke={ink} strokeWidth={1.8} strokeLinecap="round" />;
      case "spark":
        return (
          <g>
            <circle cx={cx} cy={y} r={4.6} fill={ink} />
            <circle cx={cx + mirror * 1.7} cy={y - 1.6} r={1.5} fill="var(--parchment-raised)" />
          </g>
        );
      case "squint":
        return <path d={`M${cx - 5.5} ${y + 1.4} q5.5 -4 11 0`} fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" />;
      case "swirl":
        return (
          <path
            d={`M${cx} ${y} m0 -4.4 a4.4 4.4 0 1 1 -3.1 1.3 a2.7 2.7 0 1 0 2 -0.9`}
            fill="none"
            stroke={ink}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        );
      case "star":
        return (
          <path
            d={`M${cx} ${y - 5.4} l1.5 3.6 3.9.3 -3 2.5.95 3.8 -3.35 -2.1 -3.35 2.1.95 -3.8 -3 -2.5 3.9 -.3z`}
            fill={ink}
          />
        );
      case "heart":
        return (
          <path
            d={`M${cx} ${y + 4.2} c-5 -3.4 -5.4 -7.2 -2.8 -8.4 1.5 -.7 2.8 .5 2.8 1.6 0 -1.1 1.3 -2.3 2.8 -1.6 2.6 1.2 2.2 5 -2.8 8.4z`}
            fill={ink}
          />
        );
      case "line":
        return <line x1={cx - 5} y1={y} x2={cx + 5} y2={y} stroke={ink} strokeWidth={2.1} strokeLinecap="round" />;
      case "wink":
        return mirror === 1 ? (
          <circle cx={cx} cy={y} r={3.4} fill={ink} />
        ) : (
          <path d={`M${cx - 5} ${y + 1} q5 -4.5 10 0`} fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" />
        );
      case "cross":
        return (
          <g stroke={ink} strokeWidth={1.9} strokeLinecap="round">
            <line x1={cx - 4} y1={y - 4} x2={cx + 4} y2={y + 4} />
            <line x1={cx + 4} y1={y - 4} x2={cx - 4} y2={y + 4} />
          </g>
        );
      case "up":
        return <path d={`M${cx - 5} ${y + 2} q5 -6 10 0`} fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" />;
      case "down":
        return <path d={`M${cx - 5} ${y - 2} q5 6 10 0`} fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" />;
      default:
        return <circle cx={cx} cy={y} r={3} {...common} />;
    }
  };
  return (
    <g>
      <g>{eye(L, 1)}</g>
      <g>{eye(R, -1)}</g>
      <g stroke={ink} strokeWidth={1.5} strokeLinecap="round" opacity={0.85}>
        <line x1={L - 5.5} y1={y - 9 + brow} x2={L + 4.5} y2={y - 10.5 + brow * 1.4} />
        <line x1={R + 5.5} y1={y - 9 + brow} x2={R - 4.5} y2={y - 10.5 + brow * 1.4} />
      </g>
    </g>
  );
}

function Mouth({ style, ink }: { style: MouthStyle; ink: string }) {
  const cx = 60;
  const y = 69;
  const s = { fill: "none", stroke: ink, strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (style) {
    case "smile":
      return <path d={`M${cx - 8} ${y} q8 7 16 0`} {...s} />;
    case "grin":
      return <path d={`M${cx - 10} ${y - 1} q10 11 20 0 z`} fill={ink} stroke={ink} strokeWidth={1.4} strokeLinejoin="round" />;
    case "open":
      return <ellipse cx={cx} cy={y + 2} rx={5.5} ry={6.5} fill={ink} />;
    case "flat":
      return <line x1={cx - 7} y1={y + 1} x2={cx + 7} y2={y + 1} {...s} />;
    case "frown":
      return <path d={`M${cx - 8} ${y + 4} q8 -7 16 0`} {...s} />;
    case "wave":
      return <path d={`M${cx - 9} ${y + 1} q3 -3.5 5 0 t5 0 t5 0`} {...s} />;
    case "o":
      return <circle cx={cx} cy={y + 1} r={4.4} fill="none" stroke={ink} strokeWidth={1.9} />;
    case "smirk":
      return <path d={`M${cx - 7} ${y + 2} q7 3.5 12 -3.5`} {...s} />;
    case "tiny":
      return <path d={`M${cx - 3.4} ${y} q3.4 3.4 6.8 0`} {...s} />;
    case "teeth":
      return (
        <g>
          <rect x={cx - 8} y={y - 3} width={16} height={9} rx={2.5} fill={ink} />
          <line x1={cx - 8} y1={y + 0.5} x2={cx + 8} y2={y + 0.5} stroke="var(--parchment-raised)" strokeWidth={1.6} />
        </g>
      );
    case "tongue":
      return (
        <g>
          <path d={`M${cx - 8} ${y - 1} q8 8 16 0`} fill={ink} stroke={ink} strokeWidth={1.4} />
          <path d={`M${cx + 1} ${y + 4} q3.4 4.4 6 0`} fill="var(--terracotta)" />
        </g>
      );
    case "zigzag":
      return <path d={`M${cx - 9} ${y} l4 -3.4 4 3.4 4 -3.4 4 3.4`} {...s} />;
    case "cat":
      return <path d={`M${cx - 9} ${y - 1} q4.5 5 9 0 q4.5 5 9 0`} {...s} />;
    case "pucker":
      return <ellipse cx={cx} cy={y + 1} rx={3} ry={4.4} fill="none" stroke={ink} strokeWidth={1.9} />;
    case "gasp":
      return <ellipse cx={cx} cy={y + 2} rx={6.5} ry={8} fill={ink} />;
    case "curve":
      return <path d={`M${cx - 7} ${y + 2} q7 -4 14 0`} {...s} />;
    default:
      return <line x1={cx - 7} y1={y} x2={cx + 7} y2={y} {...s} />;
  }
}

function Extra({ kind, mood }: { kind: Accessory; mood: string }) {
  const t = "var(--terracotta)";
  switch (kind) {
    case "sparkle":
      return (
        <g fill={t}>
          <path d="M96 26 l2.2 5.2 5.2 2.2 -5.2 2.2 -2.2 5.2 -2.2 -5.2 -5.2 -2.2 5.2 -2.2z" />
          <path d="M22 40 l1.5 3.4 3.4 1.5 -3.4 1.5 -1.5 3.4 -1.5 -3.4 -3.4 -1.5 3.4 -1.5z" opacity={0.7} />
        </g>
      );
    case "sweat":
      return <path d="M92 44 c0 0 -5 7.4 -5 10.4 a5 5 0 0 0 10 0 c0 -3 -5 -10.4 -5 -10.4z" fill="#8fa8bd" opacity={0.9} />;
    case "question":
      return (
        <text x="95" y="36" fontSize="22" fontFamily="var(--font-serif)" fill={t}>
          ?
        </text>
      );
    case "exclaim":
      return (
        <text x="97" y="36" fontSize="22" fontFamily="var(--font-serif)" fill={t}>
          !
        </text>
      );
    case "zzz":
      return (
        <g fill={mood} fontFamily="var(--font-mono)">
          <text x="88" y="34" fontSize="11">z</text>
          <text x="96" y="26" fontSize="13">z</text>
          <text x="105" y="17" fontSize="15">z</text>
        </g>
      );
    case "bulb":
      return (
        <g>
          <circle cx="96" cy="26" r="7.5" fill="#e8c46a" stroke="var(--ink)" strokeWidth="1.2" />
          <rect x="93" y="33" width="6" height="4" rx="1.4" fill="var(--ink)" />
        </g>
      );
    case "note":
      return (
        <g fill={mood}>
          <circle cx="96" cy="34" r="3.4" />
          <rect x="98.6" y="20" width="1.8" height="14" />
          <path d="M100.4 20 q6 1.4 6 5 q-3 -2.6 -6 -1.6z" />
        </g>
      );
    case "steam":
      return (
        <g stroke={mood} strokeWidth="1.6" fill="none" opacity={0.75} strokeLinecap="round">
          <path d="M90 36 q4 -5 0 -10" />
          <path d="M98 38 q4 -6 0 -12" />
        </g>
      );
    case "halo":
      return <ellipse cx="60" cy="16" rx="17" ry="4.6" fill="none" stroke="#d8b96a" strokeWidth="2.4" />;
    case "hearts":
      return (
        <g fill={t}>
          <path d="M96 30 c-4.4 -3 -4.8 -6.4 -2.5 -7.4 1.3 -.6 2.5 .4 2.5 1.4 0 -1 1.2 -2 2.5 -1.4 2.3 1 1.9 4.4 -2.5 7.4z" />
          <path d="M24 44 c-3.2 -2.2 -3.5 -4.6 -1.8 -5.4 .9 -.4 1.8 .3 1.8 1 0 -.7 .9 -1.4 1.8 -1 1.7 .8 1.4 3.2 -1.8 5.4z" opacity={0.7} />
        </g>
      );
    case "cloud":
      return (
        <g fill="var(--cream-deep)" stroke="var(--hairline)" strokeWidth="1.2">
          <ellipse cx="95" cy="27" rx="12" ry="7" />
          <ellipse cx="86" cy="30" rx="7" ry="4.6" />
        </g>
      );
    case "glasses":
      return (
        <g fill="none" stroke="var(--ink)" strokeWidth="1.7" opacity={0.85}>
          <circle cx="47" cy="52" r="9" />
          <circle cx="73" cy="52" r="9" />
          <line x1="56" y1="52" x2="64" y2="52" />
        </g>
      );
    case "crown":
      return (
        <path d="M45 22 l5 -11 5 7 5 -11 5 11 5 -7 5 11z" fill="#d8b96a" stroke="var(--ink)" strokeWidth="1.1" strokeLinejoin="round" />
      );
    case "magnify":
      return (
        <g fill="none" stroke={t} strokeWidth="2.1">
          <circle cx="95" cy="30" r="8" />
          <line x1="101" y1="36" x2="108" y2="43" strokeLinecap="round" />
        </g>
      );
    case "coffee":
      return (
        <g>
          <rect x="88" y="28" width="14" height="11" rx="2" fill="var(--cream-deep)" stroke="var(--ink)" strokeWidth="1.2" />
          <path d="M102 31 h4 a3 3 0 0 1 0 6 h-4" fill="none" stroke="var(--ink)" strokeWidth="1.2" />
          <rect x="88" y="28" width="14" height="3.4" fill="#7a5334" />
        </g>
      );
    case "bolt":
      return <path d="M97 16 l-9 16 h6 l-4 13 12 -18 h-6.5z" fill={t} />;
    case "confetti":
      return (
        <g>
          <rect x="90" y="20" width="4" height="4" fill={t} transform="rotate(20 92 22)" />
          <rect x="100" y="30" width="3.4" height="3.4" fill="#7d8f6b" transform="rotate(-25 101 31)" />
          <rect x="22" y="30" width="3.4" height="3.4" fill="#d8b96a" transform="rotate(35 23 31)" />
          <circle cx="18" cy="52" r="2.1" fill={t} opacity={0.7} />
        </g>
      );
    default:
      return null;
  }
}

export default function Scrybe({
  expression = "focused",
  size = 120,
  className = "",
}: {
  expression?: string;
  size?: number;
  className?: string;
}) {
  const e = getExpression(expression);
  const idleOn = useStore((s) => s.settings.scrybeIdle);
  const [pop, setPop] = useState(false);
  const prev = useRef(expression);

  useEffect(() => {
    if (prev.current !== expression) {
      prev.current = expression;
      setPop(true);
      const t = setTimeout(() => setPop(false), 420);
      return () => clearTimeout(t);
    }
  }, [expression]);

  const ink = "var(--ink)";
  const anim = pop
    ? "s-pop 420ms cubic-bezier(0.4,0,0.2,1) 1"
    : idleOn
      ? `${e.idle} ${e.idle === "s-spiral" ? "6s linear" : "3.6s cubic-bezier(0.4,0,0.2,1)"} infinite`
      : "none";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`Scrybe is ${e.label.toLowerCase()}`}
      className={className}
      style={{ animation: anim, overflow: "visible" }}
    >
      <g transform={POSE[e.pose]}>
        {/* mood ring */}
        <circle cx="60" cy="62" r="41" fill="none" stroke={e.mood} strokeWidth="1.1" opacity="0.33" />
        <circle cx="60" cy="62" r="46" fill="none" stroke={e.mood} strokeWidth="0.8" opacity="0.15" />
        {/* pencil body */}
        <path d="M42 34 h36 a4 4 0 0 1 4 4 v42 a4 4 0 0 1 -4 4 h-36 a4 4 0 0 1 -4 -4 v-42 a4 4 0 0 1 4 -4z" fill="var(--cream)" stroke={ink} strokeWidth="2" />
        {/* ferrule */}
        <rect x="38" y="26" width="44" height="9" rx="2" fill="var(--cream-deep)" stroke={ink} strokeWidth="1.8" />
        <line x1="46" y1="26" x2="46" y2="35" stroke={ink} strokeWidth="1" opacity="0.5" />
        <line x1="74" y1="26" x2="74" y2="35" stroke={ink} strokeWidth="1" opacity="0.5" />
        {/* eraser */}
        <path d="M43 26 v-7 a7 7 0 0 1 7 -7 h20 a7 7 0 0 1 7 7 v7z" fill="var(--terracotta-soft)" stroke={ink} strokeWidth="1.8" />
        {/* sharpened tip */}
        <path d="M42 84 l18 22 18 -22z" fill="var(--cream)" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        <path d="M52 96 l8 10 8 -10z" fill={ink} />
        {/* body grain */}
        <line x1="49" y1="86" x2="49" y2="40" stroke={ink} strokeWidth="0.7" opacity="0.18" />
        <line x1="71" y1="86" x2="71" y2="40" stroke={ink} strokeWidth="0.7" opacity="0.18" />
        {/* face */}
        <Eyes style={e.eyes} brow={e.brow} ink={ink} />
        <Mouth style={e.mouth} ink={ink} />
        {/* blush */}
        <ellipse cx="40" cy="62" rx="4.4" ry="2.6" fill="var(--terracotta)" opacity="0.16" />
        <ellipse cx="80" cy="62" rx="4.4" ry="2.6" fill="var(--terracotta)" opacity="0.16" />
        <Extra kind={e.accessory} mood={e.mood} />
      </g>
    </svg>
  );
}
