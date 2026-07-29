import { detectEntities, shield, unshield } from "./locks";
import { GRADE_BANDS, LANGUAGES } from "./catalog";
import { sentences, words } from "./text";
import type { AdaptOptions } from "./types";

/* ============================================================
   TIER 3 — deterministic offline simulation.
   Not a model. A rules-based re-leveller that is honest about
   what it is, and that never violates the lock engine.
   ============================================================ */

const SIMPLIFY: [RegExp, string][] = [
  [/\butiliz(e|es|ed|ing)\b/gi, "use"],
  [/\bfacilitat(e|es|ed|ing)\b/gi, "help"],
  [/\bendeavor(s|ed|ing)?\b/gi, "try"],
  [/\bcommenc(e|es|ed|ing)\b/gi, "start"],
  [/\bterminat(e|es|ed|ing)\b/gi, "end"],
  [/\bdemonstrat(e|es|ed|ing)\b/gi, "show"],
  [/\bindicat(e|es|ed|ing)\b/gi, "show"],
  [/\bpromulgat(e|es|ed|ing)\b/gi, "issue"],
  [/\bsubsequent(ly)?\b/gi, "later"],
  [/\bprior to\b/gi, "before"],
  [/\bin order to\b/gi, "to"],
  [/\bwith regard to\b/gi, "about"],
  [/\bin the event that\b/gi, "if"],
  [/\bat this point in time\b/gi, "now"],
  [/\bdue to the fact that\b/gi, "because"],
  [/\bnotwithstanding\b/gi, "despite"],
  [/\bpursuant to\b/gi, "under"],
  [/\bthe majority of\b/gi, "most of"],
  [/\ba number of\b/gi, "several"],
  [/\bapproximately\b/gi, "about"],
  [/\bsufficient\b/gi, "enough"],
  [/\badditional\b/gi, "more"],
  [/\bassist(ance)?\b/gi, "help"],
  [/\bobtain(ed|s|ing)?\b/gi, "get"],
  [/\brequire(s|d)?\b/gi, "need"],
  [/\bpermit(s|ted)?\b/gi, "allow"],
  [/\bpurchas(e|ed|es|ing)\b/gi, "buy"],
  [/\binitiat(e|ed|es|ing)\b/gi, "begin"],
  [/\bascertain\b/gi, "find out"],
  [/\bcognizant of\b/gi, "aware of"],
  [/\bexpedite\b/gi, "speed up"],
  [/\bimplement(ed|s|ing)?\b/gi, "carry out"],
  [/\bmodif(y|ies|ied)\b/gi, "change"],
  [/\bnumerous\b/gi, "many"],
  [/\bcomponent(s)?\b/gi, "part$1"],
  [/\bconstitut(e|es|ed)\b/gi, "make up"],
  [/\baggregate\b/gi, "total"],
  [/\bnameplate capacity\b/gi, "rated power"],
  [/\bconventionally\b/gi, "usually"],
  [/\bretrojection\b/gi, "looking back and adding meaning"],
  [/\bconfessional\b/gi, "religious"],
  [/\bprocedural\b/gi, "about how things are done"],
  [/\bmultilateral\b/gi, "many-sided"],
  [/\bsimultaneously\b/gi, "at the same time"],
  [/\bsequentially\b/gi, "one after another"],
  [/\bcompliance\b/gi, "following the rules"],
  [/\bemissions\b/gi, "pollution released"],
  [/\bstationary\b/gi, "fixed"],
  [/\bcombustion\b/gi, "burning"],
  [/\bintervention\b/gi, "program"],
  [/\bcomprehension\b/gi, "understanding"],
  [/\badolescent(s)?\b/gi, "teenager$1"],
  [/\bbaseline\b/gi, "starting"],
  [/\bpercentile\b/gi, "ranking level"],
  [/\breplicate\b/gi, "repeat"],
  [/\bdiverge from\b/gi, "differ from"],
  [/\blaparoscopic cholecystectomy\b/gi, "keyhole gallbladder surgery"],
  [/\bpurulent\b/gi, "full of pus"],
  [/\bondansetron\b/gi, "ondansetron"],
  [/\bacetaminophen\b/gi, "acetaminophen"],
  [/\bsovereign(ty)?\b/gi, "self-ruling"],
];

const HEDGES = [
  /\bit should be noted that\b/gi,
  /\bit is important to note that\b/gi,
  /\bgenerally speaking,?\b/gi,
  /\bin many respects,?\b/gi,
  /\barguably,?\b/gi,
  /\bto some extent,?\b/gi,
];

const GRADE_TARGET: Record<string, number> = {
  "g1-2": 7,
  "g3-4": 10,
  "g5-6": 13,
  "g7-8": 16,
  "g9-10": 20,
  "g11-12": 24,
  college: 30,
};

const PHRASEBOOK: Record<string, Record<string, string>> = {
  es: { and: "y", the: "el", of: "de", to: "a", is: "es", are: "son", in: "en", for: "para", with: "con", must: "debe", will: "será", not: "no", more: "más", people: "personas", year: "año", study: "estudio", patient: "paciente", rules: "reglas" },
  fr: { and: "et", the: "le", of: "de", to: "à", is: "est", are: "sont", in: "dans", for: "pour", with: "avec", must: "doit", will: "sera", not: "ne pas", more: "plus", people: "personnes", year: "année", study: "étude", patient: "patient", rules: "règles" },
  de: { and: "und", the: "der", of: "von", to: "zu", is: "ist", are: "sind", in: "in", for: "für", with: "mit", must: "muss", will: "wird", not: "nicht", more: "mehr", people: "Menschen", year: "Jahr", study: "Studie", patient: "Patient", rules: "Regeln" },
  zh: { and: "和", the: "", of: "的", to: "到", is: "是", are: "是", in: "在", for: "为", with: "与", must: "必须", will: "将", not: "不", more: "更多", people: "人们", year: "年", study: "研究", patient: "患者", rules: "规则" },
  ar: { and: "و", the: "ال", of: "من", to: "إلى", is: "هو", are: "هم", in: "في", for: "لـ", with: "مع", must: "يجب", will: "سوف", not: "لا", more: "أكثر", people: "الناس", year: "سنة", study: "دراسة", patient: "مريض", rules: "قواعد" },
};

function splitLongSentence(s: string, maxWords: number): string[] {
  const w = words(s);
  if (w.length <= maxWords) return [s];
  const parts = s.split(/;\s+|,\s+(?=(?:which|who|that|although|while|whereas|because|and then|but|and)\b)|\s+—\s+/i);
  const out: string[] = [];
  for (const p of parts) {
    const pw = words(p);
    if (pw.length <= maxWords * 1.8) {
      out.push(p.trim());
      continue;
    }
    // Long clause: break at the first comma past the target, never mid-phrase.
    let buf: string[] = [];
    for (const token of pw) {
      buf.push(token);
      if (buf.length >= maxWords && /[,;]$/.test(token)) {
        out.push(buf.join(" ").replace(/[,;]$/, ""));
        buf = [];
      }
    }
    if (buf.length) out.push(buf.join(" "));
  }
  return out
    .filter(Boolean)
    .map((p) => {
      let t = p.trim();
      t = t.charAt(0).toUpperCase() + t.slice(1);
      if (!/[.!?]$/.test(t)) t += ".";
      return t;
    });
}

function simplifyText(text: string, maxWords: number, aggressive: boolean): string {
  let t = text;
  for (const [re, rep] of SIMPLIFY) t = t.replace(re, rep);
  if (aggressive) for (const h of HEDGES) t = t.replace(h, "");
  const ss = sentences(t);
  const rebuilt: string[] = [];
  for (const s of ss) rebuilt.push(...splitLongSentence(s, maxWords));
  return rebuilt.join(" ").replace(/\s{2,}/g, " ").trim();
}

function scoreSentence(s: string, i: number, total: number) {
  const w = words(s).length;
  let score = 0;
  if (i === 0) score += 4;
  if (i === total - 1) score += 1.5;
  if (/\d/.test(s)) score += 2.5;
  if (/\b(must|shall|found|show|conclude|result|because|therefore|key|significant)\b/i.test(s)) score += 2;
  if (w < 6) score -= 2;
  if (w > 45) score -= 1;
  return score + Math.max(0, 3 - Math.abs(w - 20) / 10);
}

export function simulate(o: AdaptOptions): { output: string; note: string; expression: string } {
  const entities = detectEntities(o.text);
  const { shielded, map } = shield(o.text, entities);
  const maxWords = GRADE_TARGET[o.grade] ?? 18;
  const aggressive = maxWords <= 13;
  let body = "";
  let expression = "focused";

  if (o.mode === "summarize") {
    const ss = sentences(shielded);
    const keep = Math.max(1, Math.ceil(ss.length / 3));
    const ranked = ss
      .map((s, i) => ({ s, i, score: scoreSentence(s, i, ss.length) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, keep)
      .sort((a, b) => a.i - b.i);
    const missingLocks = entities.filter((e) => !ranked.some((r) => r.s.includes(e.value)));
    body = simplifyText(ranked.map((r) => r.s).join(" "), maxWords, aggressive);
    if (missingLocks.length) {
      const carried = Array.from(new Set(missingLocks.map((m) => m.value))).slice(0, 12);
      body += `\n\n**Locked details carried forward:** ${carried.join(" · ")}`;
    }
    expression = "decisive";
  } else if (o.mode === "expand") {
    const ss = sentences(shielded);
    const out: string[] = [];
    ss.forEach((s, i) => {
      out.push(simplifyText(s, maxWords + 4, false));
      if (i % 2 === 0) {
        out.push(
          `In other words, ${simplifyText(s, Math.max(9, maxWords - 4), true).replace(/^./, (c) => c.toLowerCase())}`,
        );
      }
      if (/\d/.test(s)) out.push("The figures above are reproduced exactly as they appear in the source.");
    });
    body = out.join(" ");
    expression = "expansive";
  } else if (o.mode === "translate") {
    const lang = LANGUAGES.find((l) => l.id === o.language);
    const book = PHRASEBOOK[o.language];
    let t = simplifyText(shielded, maxWords, aggressive);
    if (book) {
      for (const [en, tr] of Object.entries(book)) {
        if (!tr) continue;
        t = t.replace(new RegExp(`\\b${en}\\b`, "gi"), tr);
      }
    }
    body = `> Offline simulation — partial gloss into ${lang?.label ?? o.language}. Locked tokens were held in their original form.\n\n${t}`;
    expression = "worldly";
  } else if (o.mode === "ask") {
    const q = (o.question ?? "").toLowerCase();
    const qTerms = words(q).filter((w) => w.length > 3).map((w) => w.replace(/[^a-z]/gi, "").toLowerCase());
    const ss = sentences(shielded);
    const hits = ss
      .map((s) => ({ s, hits: qTerms.filter((t) => s.toLowerCase().includes(t)).length }))
      .filter((h) => h.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3);
    if (!hits.length) {
      body = "The source does not contain an answer to that question. I will not speculate beyond it.\n\nTry asking about a term that appears in the text.";
      expression = "guarded";
    } else {
      body =
        `**Grounded answer**\n\n${simplifyText(hits.map((h) => h.s).join(" "), maxWords, aggressive)}\n\n**Evidence from the source**\n\n` +
        hits.map((h) => `> ${h.s.trim()}`).join("\n\n");
      expression = "inquisitive";
    }
  } else {
    const grade = GRADE_BANDS.find((g) => g.id === o.grade);
    body = simplifyText(shielded, maxWords, aggressive);
    if (maxWords <= 10) {
      body = sentences(body)
        .map((s) => `- ${s}`)
        .join("\n");
      body = `**Here is the short version.**\n\n${body}`;
    }
    if (grade && maxWords >= 20) body = body;
    expression = aggressive ? "tender" : "focused";
  }

  let output = unshield(body, map);
  if (o.tone && o.tone !== "Neutral") {
    output = `${output}`;
  }
  if (o.instructions.trim()) {
    output += `\n\n_Custom instruction acknowledged offline: “${o.instructions.trim()}”. A live model applies these with far more nuance._`;
  }
  return {
    output,
    note: "Offline simulation engine (tier 3). No model key was reachable, so COGNIFY re-levelled the text with its deterministic rule set. Every locked token was shielded before transformation.",
    expression,
  };
}

/** Chunk a finished string into plausible streaming deltas. */
export function* chunkStream(text: string, size = 18): Generator<string> {
  const tokens = text.split(/(\s+)/);
  let buf = "";
  let n = 0;
  for (const t of tokens) {
    buf += t;
    if (/\s/.test(t)) n++;
    if (n >= size / 6) {
      yield buf;
      buf = "";
      n = 0;
    }
  }
  if (buf) yield buf;
}
