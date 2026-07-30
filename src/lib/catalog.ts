import type { Mode } from "./types";

export const LEVELS = [
  { id: "l1", label: "1 — Early Reader", hint: "One idea per sentence, only the most common words. For beginning readers, young children, or absolute-beginner ESL learners." },
  { id: "l2", label: "2 — Plain Language", hint: "Jargon stripped, short sentences, everyday vocabulary. For government notices, safety instructions, public-health communication." },
  { id: "l3", label: "3 — Conversational", hint: "Casual, natural speech rhythm with contractions. For blog posts, social captions, podcast scripts." },
  { id: "l4", label: "4 — Everyday Professional", hint: "Clear workplace tone, domain terms kept but briefly explained. For internal memos, customer support emails." },
  { id: "l5", label: "5 — Standard / Neutral", hint: "Balanced general-audience nonfiction — the default register of most published writing." },
  { id: "l6", label: "6 — Polished Professional", hint: "Precise vocabulary, tighter structure. For reports, cover letters, press releases, executive summaries." },
  { id: "l7", label: "7 — Formal / Elevated", hint: "Sophisticated vocabulary and more complex sentences. For college application essays, grant letters, policy briefs." },
  { id: "l8", label: "8 — Scholarly", hint: "Discipline-specific terminology and dense argumentation. For journal articles, graduate coursework." },
  { id: "l9", label: "9 — Technical / Specialist", hint: "Dense field jargon where precision matters more than accessibility. For legal contracts, engineering specs." },
  { id: "l10", label: "10 — Maximum Density", hint: "The most compressed, abstract register possible. For theoretical philosophy, regulatory code, patent filings." },
] as const;

export const AUDIENCES = [
  { id: "kindergarten", label: "Kindergarten", note: "Ages 5–6" },
  { id: "elementary", label: "Elementary reader", note: "Ages 7–10" },
  { id: "middle", label: "Middle school", note: "Ages 11–13" },
  { id: "high", label: "High school", note: "Ages 14–18" },
  { id: "undergrad", label: "Undergraduate", note: "Survey-course level" },
  { id: "academic", label: "Academic", note: "Peer register, hedged claims" },
  { id: "esl", label: "English learner", note: "Short clauses, common words" },
  { id: "dyslexia", label: "Dyslexia-friendly", note: "Short lines, no clutter" },
  { id: "executive", label: "Executive brief", note: "Decision-first" },
  { id: "legal", label: "Legal register", note: "Precise, non-committal" },
  { id: "medical", label: "Patient-facing medical", note: "Plain clinical" },
  { id: "journalist", label: "Newsroom", note: "Inverted pyramid" },
  { id: "policy", label: "Policy staffer", note: "Implications first" },
] as const;

export const TONES = [
  "Neutral","Plain","Warm","Encouraging","Formal","Conversational","Journalistic",
  "Academic","Clinical","Legal","Playful","Curious","Direct","Reassuring","Urgent",
  "Analytical","Narrative","Instructional","Skeptical","Optimistic","Deadpan",
] as const;

export const PERSONAS = [
  { id: "scrybe", label: "Scrybe", note: "Careful, curious, precise" },
  { id: "tutor", label: "Patient tutor", note: "Checks understanding" },
  { id: "editor", label: "Ruthless editor", note: "Cuts everything soft" },
  { id: "librarian", label: "Reference librarian", note: "Sources & caveats" },
  { id: "engineer", label: "Systems engineer", note: "Mechanisms first" },
  { id: "storyteller", label: "Storyteller", note: "Sequence and stakes" },
  { id: "analyst", label: "Policy analyst", note: "Tradeoffs, second-order" },
] as const;

export const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "es", label: "Spanish" },
  { id: "fr", label: "French" },
  { id: "de", label: "German" },
  { id: "zh", label: "Chinese (Simplified)" },
  { id: "ar", label: "Arabic" },
] as const;

export const MODES: {
  id: Mode;
  label: string;
  route: string;
  verb: string;
  blurb: string;
  expression: string;
}[] = [
  { id: "adapt", label: "Adapt", route: "/adapt", verb: "Adapt", blurb: "Re-level dense text to one of ten precision levels — from Early Reader to Maximum Density.", expression: "focused" },
  { id: "summarize", label: "Summarize", route: "/summarize", verb: "Summarize", blurb: "Compress to roughly one third, keep every locked fact.", expression: "decisive" },
  { id: "expand", label: "Expand", route: "/expand", verb: "Expand", blurb: "Roughly double the length with scaffolding, not filler.", expression: "expansive" },
  { id: "translate", label: "Translate", route: "/translate", verb: "Translate", blurb: "Cross languages while names and numbers stay put.", expression: "worldly" },
  { id: "ask", label: "Ask Scrybe", route: "/ask", verb: "Answer", blurb: "Source-grounded Q&A. No answer without evidence.", expression: "inquisitive" },
];

export interface PromptCard {
  id: string;
  title: string;
  category: string;
  mode: Mode;
  body: string;
}

const P = (id: string, title: string, category: string, mode: Mode, body: string): PromptCard => ({ id, title, category, mode, body });

export const PROMPTS: PromptCard[] = [
  P("p01", "Eighth-grade explainer", "Education", "adapt", "Rewrite this at a grade 7–8 level. Keep every statistic and proper noun exactly. Define each technical term the first time it appears."),
  P("p02", "Kindergarten read-aloud", "Education", "adapt", "Rewrite for a five-year-old listening, not reading. Six words per sentence. Concrete images only. Keep all names."),
  P("p03", "IEP accommodation text", "Education", "adapt", "Rewrite for a student with a reading disability: short lines, one idea per sentence, no idioms, no nested clauses."),
  P("p04", "English learner draft", "Education", "adapt", "Rewrite using the 2000 most common English words. Keep sentences under 14 words. Preserve all technical nouns and gloss them."),
  P("p05", "Study guide from a chapter", "Education", "summarize", "Produce a study guide: 5 key claims, 5 terms with definitions, 3 likely exam questions. Cite paragraph numbers."),
  P("p06", "Lecture to notes", "Education", "summarize", "Convert this lecture transcript into structured notes with headers and nested bullets. Keep every figure verbatim."),
  P("p07", "Socratic follow-ups", "Education", "ask", "Ask me six Socratic questions about this passage, ordered from literal recall to evaluation."),
  P("p08", "Misconception hunt", "Education", "ask", "List the three misconceptions a novice is most likely to form from this text, and the sentence that causes each."),
  P("p09", "Bill section to plain English", "Civic", "adapt", "Rewrite this statutory language in plain English at a grade 9 level. Keep section numbers, dollar amounts and dates exactly as written."),
  P("p10", "Who is affected", "Civic", "summarize", "Summarize strictly in terms of who is affected, how, and starting when. Keep effective dates verbatim."),
  P("p11", "Constituent letter reply", "Civic", "expand", "Expand these bullet points into a two-paragraph constituent reply. Warm but non-committal. No promises."),
  P("p12", "Ballot measure card", "Civic", "summarize", "Write a neutral voter guide card: what it does, what a yes means, what a no means, who funds each side."),
  P("p13", "Public notice rewrite", "Civic", "adapt", "Rewrite this public notice for a grade 6 reader while keeping all deadlines, addresses and case numbers unchanged."),
  P("p14", "Testimony compression", "Civic", "summarize", "Compress this testimony to one third. Preserve every quoted number and named agency."),
  P("p15", "Abstract to lay summary", "Research", "adapt", "Turn this abstract into a lay summary for a curious adult. Keep sample sizes, p-values and instrument names verbatim."),
  P("p16", "Methods walkthrough", "Research", "expand", "Expand the methods section so a first-year graduate student could replicate it. Flag every ambiguity."),
  P("p17", "Limitations audit", "Research", "ask", "What does this study NOT show? List overreaches and the exact sentence that overreaches."),
  P("p18", "Citation integrity check", "Research", "ask", "List every citation marker in this text and what claim it is attached to."),
  P("p19", "Literature note", "Research", "summarize", "Write a 120-word literature note: question, method, finding, caveat. Keep all citation markers."),
  P("p20", "Peer review opener", "Research", "expand", "Draft a constructive peer review: summary of contribution, three major points, three minor points."),
  P("p21", "Patient handout", "Medical", "adapt", "Rewrite at a grade 5 reading level for a patient. Keep every dosage, drug name and frequency exactly. Never soften a warning."),
  P("p22", "Discharge instruction check", "Medical", "ask", "What could a worried patient misread here? Quote each risky sentence."),
  P("p23", "Consent form plain text", "Medical", "adapt", "Rewrite this consent form in plain language. Keep all risk percentages verbatim and keep them adjacent to the risk they describe."),
  P("p24", "Symptom triage summary", "Medical", "summarize", "Summarize as: when to wait, when to call, when to go now. Keep all thresholds exact."),
  P("p25", "Executive one-pager", "Business", "summarize", "One page: decision required, three options with cost, recommendation, risk. Keep all figures exact."),
  P("p26", "Board note expansion", "Business", "expand", "Expand this outline into a board note with context, options, and a decision ask. Neutral register."),
  P("p27", "Customer-safe rewrite", "Business", "adapt", "Rewrite for customers: no internal jargon, no blame, no speculation. Keep dates and SLA numbers exact."),
  P("p28", "Risk register lines", "Business", "summarize", "Extract every stated or implied risk as a line item with likelihood and impact if given."),
  P("p29", "Release notes", "Business", "adapt", "Rewrite these commits as user-facing release notes grouped by Added, Changed, Fixed. Keep version numbers exactly."),
  P("p30", "Contract clause explainer", "Legal", "adapt", "Explain this clause at a grade 10 level without giving legal advice. Keep defined terms capitalized and unchanged."),
  P("p31", "Obligation extraction", "Legal", "summarize", "List every obligation: who must do what, by when, with what consequence. Keep all dates verbatim."),
  P("p32", "Definition table", "Legal", "summarize", "Build a table of every defined term and its definition, in order of first appearance."),
  P("p33", "Ambiguity flags", "Legal", "ask", "Flag every ambiguous term and explain the two most plausible readings."),
  P("p34", "Newsroom lede", "Journalism", "summarize", "Write a 35-word lede and three supporting grafs. Attribute every number."),
  P("p35", "Interview to quotes", "Journalism", "summarize", "Pull the five most quotable lines verbatim with speaker attribution."),
  P("p36", "Fact-check checklist", "Journalism", "ask", "List every checkable claim in this piece and what source would verify it."),
  P("p37", "Spanish patient version", "Multilingual", "translate", "Translate to Spanish at a grade 6 reading level. Keep drug names, dosages and phone numbers unchanged."),
  P("p38", "French policy brief", "Multilingual", "translate", "Translate to French, formal register. Keep agency names in English with a parenthetical gloss."),
  P("p39", "Simplified Chinese notice", "Multilingual", "translate", "Translate to Simplified Chinese. Keep all dates in ISO format and all URLs unchanged."),
  P("p40", "Arabic community flyer", "Multilingual", "translate", "Translate to Arabic for a community flyer. Keep street addresses and phone numbers in Latin script."),
  P("p41", "Function docstrings", "Technical", "expand", "Explain what this code does line by line, then write a docstring for each function."),
  P("p42", "Bug hypothesis", "Technical", "ask", "Given this code, list the three most likely failure modes and the line that causes each."),
  P("p43", "API doc rewrite", "Technical", "adapt", "Rewrite these API docs for a junior developer. Keep every endpoint path, parameter name and status code exact."),
];

export const PROMPT_CATEGORIES = Array.from(new Set(PROMPTS.map((p) => p.category)));

export const SAMPLES: { id: string; label: string; text: string }[] = [
  {
    id: "policy",
    label: "Federal rule",
    text: `Pursuant to Section 402(b) of the Clean Air Act, the Administrator of the Environmental Protection Agency shall, not later than December 31, 2027, promulgate final regulations establishing performance standards for stationary combustion sources exceeding 25 megawatts of nameplate capacity. Preliminary modeling conducted by Argonne National Laboratory indicates that compliance would reduce aggregate nitrogen oxide emissions by approximately 1.4 million tons annually, at an estimated industry cost of $3.2 billion over the 2027–2035 compliance window (Chen and Ruiz, 2024). Affected entities must submit an initial compliance demonstration within 180 days of the effective date; the Agency estimates that 62% of covered facilities already satisfy the proposed threshold. Further guidance will be published at https://www.epa.gov/stationary-sources.`,
  },
  {
    id: "science",
    label: "Research abstract",
    text: `We report a randomized, double-blind trial (n = 1,204) evaluating whether a 12-week structured reading intervention improves comprehension among adolescents identified as struggling readers. Participants at Lincoln High School and Riverside Academy were assigned to either the intervention arm or an active control on March 4, 2024. Comprehension was assessed using the Gates-MacGinitie Reading Test, fourth edition. The intervention group showed a mean gain of 1.7 grade equivalents (95% CI: 1.2–2.2, p < 0.001) relative to 0.4 in controls. Effect sizes were largest among students whose baseline scores fell below the 25th percentile (d = 0.81). Results replicate earlier findings from Novak et al. (2021) but diverge from the null result reported in [14].`,
  },
  {
    id: "medical",
    label: "Discharge note",
    text: `Patient was discharged on 09/14/2025 following laparoscopic cholecystectomy performed by Dr. Amara Osei at St. Vincent Medical Center. Prescribed acetaminophen 500 mg every 6 hours as needed for pain, not to exceed 3,000 mg in 24 hours. Ondansetron 4 mg may be taken every 8 hours for nausea. The patient should avoid lifting more than 10 lb for 14 days. Surgical site should be kept dry for 48 hours. Return to the emergency department immediately if temperature exceeds 101.5°F, if drainage becomes purulent, or if abdominal pain increases. Follow-up appointment scheduled for October 2, 2025 at 10:30 AM.`,
  },
  {
    id: "history",
    label: "Historical passage",
    text: `The Treaty of Westphalia, concluded in 1648 after eight months of negotiation at Osnabrück and Münster, is conventionally credited with inaugurating the modern system of sovereign states. Yet as Osiander (2001) argues, this attribution is largely a nineteenth-century retrojection. The treaties themselves say nothing of sovereignty as such; they resolved confessional disputes within the Holy Roman Empire and adjusted territorial claims among France, Sweden, and roughly 300 imperial estates. The durable innovation was procedural: a multilateral congress in which parties of unequal power negotiated simultaneously rather than sequentially.`,
  },
  {
    id: "code",
    label: "Code snippet",
    text: `export function debounce<T extends (...args: any[]) => void>(fn: T, waitMs = 250) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, waitMs);
  };
}`,
  },
];

export const SHORTCUTS: { keys: string; label: string; group: string }[] = [
  { keys: "mod+P", label: "Command palette", group: "Global" },

  { keys: "mod+/", label: "Keyboard shortcuts", group: "Global" },
  { keys: "?", label: "Keyboard shortcuts", group: "Global" },
  { keys: "mod+Enter", label: "Run adaptation", group: "Workspace" },
  { keys: "mod+B", label: "Toggle bionic reading", group: "Workspace" },
  { keys: "mod+D", label: "Toggle word-level diff", group: "Workspace" },
  { keys: "mod+R", label: "Open RSVP reader", group: "Workspace" },
  { keys: "mod+Shift+C", label: "Copy output", group: "Workspace" },
  { keys: "mod+J", label: "Cycle theme", group: "Appearance" },
  { keys: "Esc", label: "Close overlay / cancel run", group: "Global" },
];

export const FAQS: { q: string; a: string }[] = [
  { q: "What exactly does the lock engine lock?", a: "Six classes: proper nouns, numbers (including currency, percentages and units), dates, URLs and emails, citation markers, and math expressions. Detection runs on the source before a single word is rewritten, and verification runs again on the output." },
  { q: "What happens if the model drops a locked token?", a: "verifyLocks() compares the output against the detected set and appends a warning naming each missing token. Integrity is reported as a percentage in the stats bar. Nothing is silently corrected." },
  { q: "Do you store my text anywhere?", a: "No. There is no account system, no server database of your writing, and no analytics. Sessions and history live in your browser's localStorage under the key cognify-store-v4. Clearing site data erases everything." },
  { q: "What is the three-tier fallback?", a: "Tier one is Gemini 2.5 Flash through @google/genai. If no key is configured, tier two attempts the z-ai-web-dev-sdk server-side. If neither is available, tier three runs a deterministic offline simulation engine so the instrument never dead-ends." },
  { q: "Is the offline simulation as good as the model?", a: "No, and it does not pretend to be. It is a rules-based re-leveller: sentence splitting, a vocabulary substitution table, hedge removal and structural scaffolding. It is honest about being a simulation and it still respects every lock." },
  { q: "Why the three lock strategies?", a: "Strict is for statutes, dosages and figures where a synonym is a defect. Balanced is the default for most prose. Relaxed lets Scrybe add a short parenthetical gloss after a hard term — useful for young readers — without ever replacing the term." },
  { q: "What is bionic reading?", a: "The first portion of each word is bolded so the eye can anchor faster. It helps some readers and distracts others, which is why it is off by default and toggleable per-session." },
  { q: "What is RSVP?", a: "Rapid Serial Visual Presentation. Words are flashed one at a time in a fixed position so your eyes stop making saccades. Adjustable from 150 to 900 words per minute." },
  { q: "Does Scrybe's expression mean anything?", a: "Yes. The model is asked to name its own expression from the fifty-name vocabulary. If it does not, keyword detection reads the output, and only if that fails does the mode default apply. Scrybe is never neutral by accident." },
  { q: "Is any of this accessible?", a: "prefers-reduced-motion disables every animation including all 23 Scrybe idles. Diff output is announced through an aria-live region. All three themes meet contrast targets and no information is conveyed by color alone." },
];
