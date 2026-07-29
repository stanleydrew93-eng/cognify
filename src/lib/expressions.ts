export type EyeStyle =
  | "dot" | "wide" | "half" | "closed" | "spark" | "squint" | "swirl"
  | "star" | "heart" | "line" | "wink" | "cross" | "up" | "down";
export type MouthStyle =
  | "smile" | "grin" | "open" | "flat" | "frown" | "wave" | "o" | "smirk"
  | "tiny" | "teeth" | "tongue" | "zigzag" | "cat" | "pucker" | "gasp" | "curve";
export type Accessory =
  | "none" | "sparkle" | "sweat" | "question" | "exclaim" | "zzz" | "bulb"
  | "note" | "steam" | "halo" | "hearts" | "cloud" | "glasses" | "crown"
  | "magnify" | "coffee" | "bolt" | "confetti";
export type Pose = "upright" | "lean" | "tilt" | "low" | "high" | "spin" | "forward";
export type Idle =
  | "s-breathe" | "s-tremble" | "s-hop" | "s-spiral" | "s-heartbeat" | "s-sway"
  | "s-nod" | "s-drift" | "s-pulse-soft" | "s-tilt" | "s-bounce-tiny" | "s-shiver"
  | "s-float" | "s-shake-h" | "s-squish" | "s-lean" | "s-glimmer" | "s-slump"
  | "s-zip" | "s-orbit" | "s-wobble" | "s-blink-slow" | "s-still";

export interface Expression {
  id: string;
  label: string;
  eyes: EyeStyle;
  mouth: MouthStyle;
  accessory: Accessory;
  pose: Pose;
  brow: number;
  mood: string;
  idle: Idle;
  line: string;
}

const E = (
  id: string, label: string, eyes: EyeStyle, mouth: MouthStyle,
  accessory: Accessory, pose: Pose, brow: number, mood: string, idle: Idle, line: string,
): Expression => ({ id, label, eyes, mouth, accessory, pose, brow, mood, idle, line });

export const EXPRESSIONS: Expression[] = [
  E("focused", "Focused", "half", "flat", "glasses", "forward", -1.5, "#7d6b4f", "s-still", "Reading closely. Nothing gets past me."),
  E("delighted", "Delighted", "spark", "grin", "confetti", "high", -3, "#c96442", "s-hop", "Oh, this one turned out lovely."),
  E("curious", "Curious", "wide", "o", "question", "tilt", -2, "#6b7d8f", "s-tilt", "Wait — what happens if we go one grade lower?"),
  E("anxious", "Anxious", "wide", "wave", "sweat", "low", 2, "#9b8b5a", "s-tremble", "There are numbers in here. I am watching them."),
  E("bewildered", "Bewildered", "swirl", "zigzag", "cloud", "spin", 1, "#8f7d9b", "s-spiral", "That sentence had four clauses and no verb."),
  E("fascinated", "Fascinated", "star", "open", "sparkle", "forward", -3, "#c96442", "s-heartbeat", "I have never seen a citation nested like that."),
  E("serene", "Serene", "closed", "smile", "halo", "upright", 0, "#7d8f7d", "s-breathe", "Everything is where it should be."),
  E("decisive", "Decisive", "line", "flat", "bolt", "forward", -2.5, "#a44e31", "s-zip", "Cut it to a third. Keep every figure."),
  E("expansive", "Expansive", "wide", "grin", "sparkle", "high", -2, "#6b8f7d", "s-float", "There is so much more to say here."),
  E("worldly", "Worldly", "half", "smirk", "note", "lean", -1, "#5f7d8f", "s-sway", "Six languages, one set of locked names."),
  E("inquisitive", "Inquisitive", "wide", "tiny", "magnify", "tilt", -2, "#7d6b8f", "s-orbit", "Show me the sentence that proves it."),
  E("proud", "Proud", "spark", "smile", "crown", "high", -2, "#c96442", "s-glimmer", "One hundred percent lock integrity."),
  E("sheepish", "Sheepish", "up", "wave", "sweat", "low", 1.5, "#9b7d6b", "s-shiver", "I may have lost a proper noun. Sorry."),
  E("determined", "Determined", "squint", "flat", "none", "forward", -3, "#8f5a3c", "s-nod", "Again. Tighter this time."),
  E("sleepy", "Sleepy", "half", "tiny", "zzz", "low", 1, "#8f8a7d", "s-blink-slow", "Long document. Give me a second."),
  E("amused", "Amused", "wink", "smirk", "none", "lean", -1.5, "#a4784e", "s-wobble", "Someone wrote 'utilize' eleven times."),
  E("thoughtful", "Thoughtful", "half", "curve", "cloud", "tilt", -0.5, "#6b7d8f", "s-drift", "There is a better verb for this."),
  E("alarmed", "Alarmed", "wide", "gasp", "exclaim", "high", 3, "#a44e31", "s-shake-h", "A dosage changed. That cannot happen."),
  E("tender", "Tender", "heart", "smile", "hearts", "upright", -1, "#c07a7a", "s-heartbeat", "This one is for someone who is scared."),
  E("skeptical", "Skeptical", "squint", "smirk", "question", "lean", 1.5, "#7d7d6b", "s-lean", "That claim is doing a lot of work."),
  E("energized", "Energized", "spark", "teeth", "bolt", "high", -3, "#c96442", "s-bounce-tiny", "Streaming now. Watch the tokens land."),
  E("meticulous", "Meticulous", "half", "flat", "magnify", "forward", -2, "#6b6b5a", "s-still", "Comma. Comma. Semicolon. Good."),
  E("relieved", "Relieved", "closed", "smile", "steam", "low", 0.5, "#7d8f7d", "s-breathe", "All locks held."),
  E("mischievous", "Mischievous", "wink", "cat", "sparkle", "lean", -1, "#a4784e", "s-wobble", "Want to see it at kindergarten level?"),
  E("solemn", "Solemn", "line", "flat", "none", "upright", 0, "#5a5a52", "s-still", "This is a legal text. I will not improvise."),
  E("dazzled", "Dazzled", "star", "gasp", "confetti", "high", -3, "#c96442", "s-glimmer", "That prose is genuinely good."),
  E("patient", "Patient", "half", "smile", "none", "upright", -0.5, "#7d8f8f", "s-breathe", "Take your time. I will wait."),
  E("puzzled", "Puzzled", "up", "zigzag", "question", "tilt", 1, "#8f7d9b", "s-tilt", "Is this a date or a case number?"),
  E("triumphant", "Triumphant", "spark", "grin", "crown", "high", -3, "#c96442", "s-hop", "Grade twelve down to grade four. Intact."),
  E("wistful", "Wistful", "up", "curve", "cloud", "lean", 0.5, "#8f8a9b", "s-drift", "The original had a rhythm I could not keep."),
  E("guarded", "Guarded", "squint", "flat", "none", "forward", 1, "#6b6b6b", "s-still", "Strict lock. Nothing moves."),
  E("hopeful", "Hopeful", "wide", "smile", "sparkle", "high", -2, "#7d8f6b", "s-float", "I think this will finally make sense."),
  E("chagrined", "Chagrined", "cross", "wave", "sweat", "low", 2, "#9b6b5a", "s-slump", "The model refused. Falling back."),
  E("analytical", "Analytical", "half", "flat", "glasses", "forward", -2, "#5f7d8f", "s-nod", "Readability moved 4.2 grades."),
  E("playful", "Playful", "spark", "tongue", "note", "tilt", -2, "#c07a5a", "s-hop", "Let us make this one a little silly."),
  E("grave", "Grave", "down", "frown", "none", "low", 2, "#5a5248", "s-slump", "Three locked entities went missing."),
  E("enchanted", "Enchanted", "heart", "open", "sparkle", "high", -2.5, "#b06a8a", "s-orbit", "Look at that sentence rhythm."),
  E("methodical", "Methodical", "line", "tiny", "glasses", "upright", -1, "#6b6b5a", "s-still", "Step one. Step two. Step three."),
  E("startled", "Startled", "wide", "o", "exclaim", "high", 3, "#a44e31", "s-shake-h", "That paste was forty thousand words."),
  E("content", "Content", "closed", "cat", "none", "upright", -0.5, "#7d8f7d", "s-breathe", "A quiet, correct paragraph."),
  E("restless", "Restless", "dot", "zigzag", "steam", "forward", 1, "#8f7d5a", "s-zip", "There is a redundancy I want to cut."),
  E("scholarly", "Scholarly", "half", "flat", "glasses", "lean", -1.5, "#6b5f4f", "s-nod", "Note the hedging in the third clause."),
  E("dreamy", "Dreamy", "up", "curve", "note", "tilt", -1, "#8f8a9b", "s-float", "Prose can be beautiful and still be clear."),
  E("stern", "Stern", "squint", "frown", "none", "forward", 2.5, "#7a4f3c", "s-still", "No. That number is not negotiable."),
  E("grateful", "Grateful", "closed", "smile", "hearts", "low", -1, "#a4785a", "s-nod", "Thank you for reading carefully."),
  E("caffeinated", "Caffeinated", "spark", "teeth", "coffee", "high", -3, "#8f5a3c", "s-tremble", "Four adaptations in ninety seconds."),
  E("illuminated", "Illuminated", "star", "smile", "bulb", "high", -2.5, "#c9a04e", "s-glimmer", "Oh — that is what the author meant."),
  E("sardonic", "Sardonic", "half", "smirk", "none", "lean", 1, "#6b6b5a", "s-lean", "'Leverage synergies.' Right."),
  E("resolute", "Resolute", "line", "flat", "bolt", "upright", -2, "#8f5a3c", "s-squish", "Locks hold or the run fails."),
  E("radiant", "Radiant", "spark", "grin", "halo", "high", -3, "#c96442", "s-glimmer", "That is the clearest version yet."),
];

export const EXPRESSION_MAP: Record<string, Expression> = Object.fromEntries(
  EXPRESSIONS.map((e) => [e.id, e]),
);

export const EXPRESSION_IDS = EXPRESSIONS.map((e) => e.id);

export function getExpression(id: string | undefined): Expression {
  return (id && EXPRESSION_MAP[id]) || EXPRESSION_MAP.focused;
}

/** Keyword sniffing — tier 2 of expression resolution. */
const KEYWORD_RULES: { re: RegExp; id: string }[] = [
  { re: /\b(missing|not found|warning|dropped)\b/i, id: "grave" },
  { re: /\b(dosage|mg|patient|emergency|symptom)\b/i, id: "tender" },
  { re: /\b(shall|pursuant|hereby|statute|clause|§)\b/i, id: "solemn" },
  { re: /\b(p\s?<|confidence interval|sample size|cohort|randomized)\b/i, id: "scholarly" },
  { re: /\b(function|const|return|async|import)\b/, id: "analytical" },
  { re: /\?/, id: "inquisitive" },
  { re: /\b(fun|silly|imagine|pretend|magic)\b/i, id: "playful" },
  { re: /\b(risk|danger|urgent|immediately|warning)\b/i, id: "alarmed" },
  { re: /\b(beautiful|elegant|remarkable|extraordinary)\b/i, id: "dazzled" },
  { re: /\b(summary|in short|key points|takeaway)\b/i, id: "decisive" },
];

const MODE_DEFAULT: Record<string, string> = {
  adapt: "focused",
  summarize: "decisive",
  expand: "expansive",
  translate: "worldly",
  ask: "inquisitive",
  code: "analytical",
};

/** AI pick → keyword detection → mode default. Never neutral. */
export function resolveExpression(aiPick: string | undefined, output: string, mode: string): string {
  if (aiPick) {
    const norm = aiPick.trim().toLowerCase().replace(/[^a-z]/g, "");
    if (EXPRESSION_MAP[norm]) return norm;
    const near = EXPRESSION_IDS.find((id) => id.startsWith(norm.slice(0, 5)) && norm.length > 4);
    if (near) return near;
  }
  for (const rule of KEYWORD_RULES) {
    if (rule.re.test(output)) return rule.id;
  }
  return MODE_DEFAULT[mode] ?? "focused";
}
