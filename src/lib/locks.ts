import type { EntityType, LockedEntity, LockReport, LockStrategy } from "./types";

/* ============================================================
   THE LOCK ENGINE — sacred.
   Detects 6 entity classes before any rewrite so that proper
   nouns, numbers, dates, URLs, citation markers and math
   expressions are structurally immune to paraphrase.
   ============================================================ */

const PATTERNS: { type: EntityType; re: RegExp; priority: number }[] = [
  {
    type: "url",
    priority: 1,
    re: /\b(?:https?:\/\/|www\.)[^\s<>()[\]{}"']+|\b[a-z0-9][\w.-]*@[a-z0-9][\w.-]*\.[a-z]{2,}\b/gi,
  },
  {
    type: "citation",
    priority: 2,
    re: /\((?:[A-Z][\w.'-]+(?:\s(?:et al\.?|and|&)\s[A-Z][\w.'-]+)*,?\s(?:19|20)\d{2}[a-z]?(?:,\s?p{1,2}\.\s?\d+(?:[–-]\d+)?)?)\)|\[\d{1,3}(?:[,–-]\s?\d{1,3})*\]|\b(?:doi:|DOI:)\s?\S+|\bibid\.|\bop\.\s?cit\./g,
  },
  {
    type: "date",
    priority: 3,
    re: /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s\d{1,2}(?:st|nd|rd|th)?(?:,\s?\d{4})?\b|\b\d{1,2}\s(?:January|February|March|April|May|June|July|August|September|October|November|December)\s\d{4}\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\b(?:19|20)\d{2}s?\b|\b(?:Q[1-4]|FY)\s?(?:19|20)?\d{2}\b/g,
  },
  {
    type: "math",
    priority: 4,
    re: /\$[^$\n]{1,120}\$|\\\([^)]{1,120}\\\)|\b[a-zA-Z](?:_\d)?\s?=\s?[-+]?\d+(?:\.\d+)?(?:[a-zA-Z]+)?\b|\b\d+(?:\.\d+)?\s?[×x*/^+−-]\s?\d+(?:\.\d+)?\s?=\s?[-+]?\d+(?:\.\d+)?\b|\b\d+(?:\.\d+)?\s?[≤≥<>≈±]\s?\d+(?:\.\d+)?\b|\b\d+(?:\.\d+)?e[-+]?\d+\b/g,
  },
  {
    type: "number",
    priority: 5,
    re: /(?:[$€£¥]\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:billion|million|trillion|thousand|bn|m|k))?)|\b\d[\d,]*(?:\.\d+)?\s?(?:%|percent|kg|km|cm|mm|mi|ft|lb|lbs|hrs?|hours?|mins?|sec|ms|GB|MB|TB|°C|°F|mph|kph|megawatts?|kilowatts?|tons?)\b|\b\d[\d,]*(?:\.\d+)?(?:\s(?:billion|million|trillion|thousand|hundred))?\b/g,
  },
  {
    type: "proper-noun",
    priority: 6,
    re: /\b(?:[A-Z][a-z'’]{1,}|[A-Z]{2,})(?:[-\s](?:of|the|de|van|der|von|and|&)?\s?(?:[A-Z][a-z'’]{1,}|[A-Z]{2,}))*\b/g,
  },
];

const SENTENCE_START_STOP = new Set([
  "The","A","An","This","That","These","Those","It","In","On","At","For","But","And",
  "However","Therefore","Because","When","While","If","As","Although","Moreover",
  "There","They","We","You","He","She","Their","Our","Its","His","Her","Some","Many",
  "Most","Each","Every","One","Two","Three","First","Second","Finally","Thus","Yet",
  "So","Such","Also","Not","No","By","With","From","To","Of","Is","Are","Was","Were",
  "Can","Will","Would","Should","Could","May","Might","Must","Do","Does","Did","Have",
  "Has","Had","Be","Been","Being","What","Why","How","Where","Who","Which","Whether",
]);

function overlaps(a: LockedEntity, b: LockedEntity) {
  return a.start < b.end && b.start < a.end;
}

export function detectEntities(text: string): LockedEntity[] {
  const found: (LockedEntity & { priority: number })[] = [];
  for (const { type, re, priority } of PATTERNS) {
    const rx = new RegExp(re.source, re.flags);
    let m: RegExpExecArray | null;
    while ((m = rx.exec(text))) {
      const value = m[0];
      if (!value.trim()) {
        rx.lastIndex++;
        continue;
      }
      if (type === "proper-noun") {
        const before = text.slice(Math.max(0, m.index - 2), m.index);
        const atStart = m.index === 0 || /[.!?]\s$|^\s*$|\n\s*$/.test(before);
        const single = !value.includes(" ");
        if (atStart && single && SENTENCE_START_STOP.has(value)) {
          continue;
        }
        if (single && value.length < 3) continue;
      }
      found.push({
        id: `${type}-${m.index}`,
        type,
        value,
        start: m.index,
        end: m.index + value.length,
        priority,
      });
    }
  }
  found.sort((a, b) => a.priority - b.priority || b.value.length - a.value.length);
  const kept: (LockedEntity & { priority: number })[] = [];
  for (const cand of found) {
    if (!kept.some((k) => overlaps(k, cand))) kept.push(cand);
  }
  kept.sort((a, b) => a.start - b.start);
  return kept.map(({ priority: _p, ...rest }) => rest);
}

export function emptyCounts(): Record<EntityType, number> {
  return {
    "proper-noun": 0,
    number: 0,
    date: 0,
    url: 0,
    citation: 0,
    math: 0,
  };
}

export function countByType(entities: LockedEntity[]) {
  const counts = emptyCounts();
  for (const e of entities) counts[e.type]++;
  return counts;
}

const NORMALIZE = (s: string) =>
  s.replace(/[’']/g, "'").replace(/\s+/g, " ").trim().toLowerCase();

/** Post-rewrite integrity check. Appends warnings for every entity dropped. */
export function verifyLocks(
  source: string,
  output: string,
  strategy: LockStrategy = "balanced",
): LockReport {
  const entities = detectEntities(source);
  const haystack = NORMALIZE(output);
  const missing: LockedEntity[] = [];
  for (const e of entities) {
    const needle = NORMALIZE(e.value);
    if (!haystack.includes(needle)) {
      if (strategy === "relaxed" && e.type === "proper-noun") {
        const head = needle.split(" ")[0];
        if (head.length > 2 && haystack.includes(head)) continue;
      }
      missing.push(e);
    }
  }
  const warnings: string[] = [];
  if (missing.length) {
    const byType = countByType(missing);
    for (const [type, n] of Object.entries(byType)) {
      if (n > 0) {
        const sample = missing
          .filter((m) => m.type === type)
          .slice(0, 3)
          .map((m) => `"${m.value}"`)
          .join(", ");
        warnings.push(`${n} ${LABEL[type as EntityType]}${n > 1 ? "s" : ""} not found in output: ${sample}`);
      }
    }
    if (strategy === "strict") {
      warnings.push("Strict lock: rerun recommended — verbatim preservation was not achieved.");
    }
  }
  const preserved = entities.length - missing.length;
  return {
    entities,
    counts: countByType(entities),
    warnings,
    preserved,
    missing,
    integrity: entities.length === 0 ? 100 : Math.round((preserved / entities.length) * 100),
  };
}

export const LABEL: Record<EntityType, string> = {
  "proper-noun": "proper noun",
  number: "number",
  date: "date",
  url: "URL",
  citation: "citation marker",
  math: "math expression",
};

export const STRATEGY_COPY: Record<LockStrategy, { title: string; body: string }> = {
  strict: {
    title: "Strict",
    body: "Every locked token reproduced verbatim. No category swaps, no unit conversion, no re-ordering of named items.",
  },
  balanced: {
    title: "Balanced",
    body: "Locked tokens verbatim, but the sentence around them may be reframed for clarity.",
  },
  relaxed: {
    title: "Relaxed",
    body: "A short gloss may follow a locked token — the token itself still appears unchanged.",
  },
};

/** Replace locked spans with opaque sentinels so transformations can't touch them. */
export function shield(text: string, entities: LockedEntity[]) {
  let out = "";
  let cursor = 0;
  const map = new Map<string, string>();
  entities.forEach((e, i) => {
    const token = `\u0000L${i}\u0000`;
    map.set(token, e.value);
    out += text.slice(cursor, e.start) + token;
    cursor = e.end;
  });
  out += text.slice(cursor);
  return { shielded: out, map };
}

export function unshield(text: string, map: Map<string, string>) {
  let out = text;
  for (const [token, value] of map) out = out.split(token).join(value);
  return out.replace(/\u0000L\d+\u0000/g, "");
}

export function lockPromptClause(strategy: LockStrategy, entities: LockedEntity[]) {
  const uniq = Array.from(new Set(entities.map((e) => e.value))).slice(0, 60);
  const rule =
    strategy === "strict"
      ? "Reproduce each of these tokens EXACTLY, character for character. Never substitute a synonym, never convert units, never change a category word attached to them."
      : strategy === "balanced"
        ? "Reproduce each of these tokens verbatim. You may restructure the surrounding sentence."
        : "Reproduce each of these tokens verbatim; you MAY add a short plain-language gloss in parentheses after one, but never replace it.";
  return `LOCKED TOKENS (${entities.length} detected):\n${uniq.map((v) => `- ${v}`).join("\n")}\n\nLOCK RULE (${strategy}): ${rule} If a token cannot be kept, keep it anyway and rewrite around it.`;
}
