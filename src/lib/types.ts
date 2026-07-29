export type Mode = "adapt" | "summarize" | "expand" | "translate" | "ask";

export type LockStrategy = "strict" | "balanced" | "relaxed";

export type EntityType =
  | "proper-noun"
  | "number"
  | "date"
  | "url"
  | "citation"
  | "math";

export interface LockedEntity {
  id: string;
  type: EntityType;
  value: string;
  start: number;
  end: number;
}

export interface LockReport {
  entities: LockedEntity[];
  counts: Record<EntityType, number>;
  warnings: string[];
  preserved: number;
  missing: LockedEntity[];
  integrity: number;
}

export interface AdaptOptions {
  mode: Mode;
  text: string;
  grade: string;
  audience: string;
  language: string;
  lock: LockStrategy;
  tone: string;
  persona: string;
  instructions: string;
  question?: string;
}

export interface AdaptResult {
  output: string;
  expression: string;
  tier: "gemini" | "sdk" | "simulation";
  note?: string;
  warnings: string[];
}

export interface Version {
  id: string;
  createdAt: number;
  mode: Mode;
  input: string;
  output: string;
  options: Omit<AdaptOptions, "text">;
  expression: string;
  tier: string;
  warnings: string[];
  title?: string;
}

export interface SessionRecord {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  mode: Mode;
  input: string;
  output: string;
  grade: string;
  tier: string;
  words: number;
  starred: boolean;
}

export interface HistoryEntry {
  id: string;
  at: number;
  mode: Mode;
  grade: string;
  inWords: number;
  outWords: number;
  tier: string;
  locks: number;
  integrity: number;
  preview: string;
}
