export function words(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

export function wordCount(text: string) {
  return text.trim() ? words(text).length : 0;
}

export function sentences(text: string): string[] {
  return text
    .replace(/\n{2,}/g, " \u2029 ")
    .split(/(?<=[.!?])\s+(?=[A-Z"'(\u2029])|\u2029/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const m = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

export interface Readability {
  words: number;
  sentences: number;
  chars: number;
  avgSentence: number;
  syllablesPerWord: number;
  fleschKincaid: number;
  fleschEase: number;
  readingMinutes: number;
  hardWordPct: number;
}

export function readability(text: string): Readability {
  const ws = words(text);
  const ss = sentences(text);
  const nW = ws.length || 1;
  const nS = ss.length || 1;
  const syl = ws.reduce((a, w) => a + syllables(w), 0);
  const hard = ws.filter((w) => syllables(w) >= 3).length;
  const fk = 0.39 * (nW / nS) + 11.8 * (syl / nW) - 15.59;
  const ease = 206.835 - 1.015 * (nW / nS) - 84.6 * (syl / nW);
  return {
    words: ws.length,
    sentences: ss.length,
    chars: text.length,
    avgSentence: +(nW / nS).toFixed(1),
    syllablesPerWord: +(syl / nW).toFixed(2),
    fleschKincaid: +Math.max(0, fk).toFixed(1),
    fleschEase: +Math.max(0, Math.min(100, ease)).toFixed(0),
    readingMinutes: Math.max(1, Math.round(ws.length / 220)),
    hardWordPct: +((hard / nW) * 100).toFixed(0),
  };
}

/** Bionic fixation: bold the leading fraction of each word. */
export function bionicHtml(text: string, strength = 0.45): string {
  return escapeHtml(text).replace(/[A-Za-zÀ-ÿ']+/g, (w) => {
    const n = Math.max(1, Math.round(w.length * strength));
    return `<b>${w.slice(0, n)}</b>${w.slice(n)}`;
  });
}

export function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export type DiffOp = { type: "same" | "add" | "del"; value: string };

/** Word-level LCS diff (bounded for performance). */
export function diffWords(a: string, b: string): DiffOp[] {
  const A = a.split(/(\s+)/).filter((t) => t !== "");
  const B = b.split(/(\s+)/).filter((t) => t !== "");
  const MAX = 1600;
  if (A.length > MAX || B.length > MAX) {
    return [
      { type: "del", value: a },
      { type: "add", value: b },
    ];
  }
  const n = A.length;
  const m = B.length;
  const dp: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ops: DiffOp[] = [];
  let i = 0;
  let j = 0;
  const push = (type: DiffOp["type"], value: string) => {
    const last = ops[ops.length - 1];
    if (last && last.type === type) last.value += value;
    else ops.push({ type, value });
  };
  while (i < n && j < m) {
    if (A[i] === B[j]) {
      push("same", A[i]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      push("del", A[i++]);
    } else {
      push("add", B[j++]);
    }
  }
  while (i < n) push("del", A[i++]);
  while (j < m) push("add", B[j++]);
  return ops;
}

export function download(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "cognify";
}
