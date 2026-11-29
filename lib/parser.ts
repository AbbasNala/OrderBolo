import { MenuItem, ParsedOrderItem, ParsedOrderResponse } from "./types";
import { INITIAL_MENU } from "./menu";

// English + Hinglish number map including common speech recognition phonetic misrecognitions
const NUMBER_WORDS: Record<string, number> = {
  // 1
  ek: 1,
  one: 1,
  "1": 1,
  a: 1,
  an: 1,
  single: 1,
  egg: 1,  // Web Speech common error for "ek"
  ache: 1, // Web Speech common error for "ek"
  aik: 1,
  eck: 1,
  
  // 2
  do: 2,
  two: 2,
  "2": 2,
  dough: 2,  // Web Speech hears "do" / "two" as "dough" (e.g. "dough filter coffee")
  though: 2,
  doe: 2,
  dow: 2,
  to: 2,     // Web Speech common error for "two" or "do"
  too: 2,
  due: 2,
  du: 2,
  double: 2,
  
  // 3
  teen: 3,
  three: 3,
  "3": 3,
  tin: 3,
  thin: 3,
  triple: 3,
  
  // 4
  char: 4,
  chaar: 4,
  four: 4,
  "4": 4,
  for: 4,
  
  // 5
  paanch: 5,
  panch: 5,
  five: 5,
  "5": 5,
  punch: 5,
  
  // 6
  chhe: 6,
  che: 6,
  six: 6,
  "6": 6,
};

const TABLE_WORD_MAP: Record<string, string> = {
  "1": "1",
  one: "1",
  first: "1",
  ek: "1",
  "2": "2",
  two: "2",
  to: "2",
  too: "2",
  dough: "2",
  second: "2",
  do: "2",
  "3": "3",
  three: "3",
  third: "3",
  teen: "3",
  tin: "3",
  "4": "4",
  four: "4",
  fourth: "4",
  char: "4",
  chaar: "4",
  "5": "5",
  five: "5",
  fifth: "5",
  paanch: "5",
  panch: "5",
  "6": "6",
  six: "6",
  sixth: "6",
  chhe: "6",
  che: "6",
};

// Known cooking modifiers/customizations
const COOKING_MODIFIERS = [
  "extra crispy",
  "crispy",
  "less spicy",
  "very spicy",
  "spicy",
  "grilled",
  "grill",
  "no onion",
  "no garlic",
  "jain",
  "less sugar",
  "no sugar",
  "extra sugar",
  "without sugar",
  "strong",
  "light",
  "extra butter",
  "without butter",
];

// Pre-process transcript for common Indian accent & phonetic speech-to-text variations
export function normalizeSpokenTranscript(raw: string): string {
  let text = raw.trim();
  const lower = text.toLowerCase();

  // Voice shortcut detection for "sample 1", "sample 2", "sample 3"
  if (/\b(?:sample|test|example)\s*(?:one|1|first)\b/i.test(lower)) {
    return "Table 3 wants two masala dosa, one filter coffee, and make the dosa extra crispy.";
  }
  if (/\b(?:sample|test|example)\s*(?:two|to|too|2|second)\b/i.test(lower)) {
    return "Table 5 ek paneer tikka sandwich grilled aur do cold coffee.";
  }
  if (/\b(?:sample|test|example)\s*(?:three|3|third)\b/i.test(lower)) {
    return "Table 2 one chicken biryani and one butter naan.";
  }

  // Phonetic corrections for common browser speech recognition errors
  text = text
    // "dough filter coffee" / "dough cold coffee" -> "do filter coffee" / "do cold coffee"
    .replace(/\bdough\s+(filter|cold|coffee|masala|dosa|naan|sandwich|biryani)/gi, "do $1")
    .replace(/\bthough\s+(filter|cold|coffee|masala|dosa|naan|sandwich|biryani)/gi, "do $1")
    .replace(/\bdue\s+(filter|cold|coffee|masala|dosa|naan|sandwich|biryani)/gi, "do $1")
    // "egg paneer" / "egg sandwich" / "ache sandwich" -> "ek paneer"
    .replace(/\b(egg|ache|aik)\s+(paneer|sandwich|tikka|dosa|masala|filter|coffee|biryani|naan)/gi, "ek $2")
    // "filer coffee" / "filler coffee" -> "filter coffee"
    .replace(/\b(filer|filler)\s*coffee\b/gi, "filter coffee")
    .replace(/\b(filer|filler)\s*cofee\b/gi, "filter coffee")
    .replace(/\bsand\s*which\b/gi, "sandwich")
    .replace(/\bpaneer\s*tika\b/gi, "paneer tikka")
    .replace(/\bpanner\s*tikka\b/gi, "paneer tikka")
    .replace(/\bpanner\b/gi, "paneer")
    .replace(/\bpanir\b/gi, "paneer")
    .replace(/\bbutton\s*naan\b/gi, "butter naan")
    .replace(/\bbetter\s*naan\b/gi, "butter naan")
    .replace(/\bchickan\b/gi, "chicken")
    .replace(/\bchickin\b/gi, "chicken")
    .replace(/\bbriyani\b/gi, "biryani")
    .replace(/\bbiriyani\b/gi, "biryani");

  return text;
}

export function parseOrderHeuristic(
  transcript: string,
  menu: MenuItem[] = INITIAL_MENU
): ParsedOrderResponse {
  // Normalize speech input
  const normalizedText = normalizeSpokenTranscript(transcript);
  const lower = normalizedText.toLowerCase();

  // 1. Extract Table Number (Support digits and word representations like "Table two", "Table to", "Table 5", "Table dough")
  let table: string | null = null;
  const tableMatch = lower.match(
    /\b(?:table|tbl|table\s*no\.?|table\s*number|t)\s*([0-9]{1,2}|one|two|to|too|dough|three|four|five|six|first|second|third|fourth|fifth|sixth|ek|do|teen|char|paanch|chhe)\b/i
  );
  if (tableMatch) {
    const rawVal = tableMatch[1].toLowerCase();
    table = TABLE_WORD_MAP[rawVal] || (parseInt(rawVal, 10) ? String(parseInt(rawVal, 10)) : null);
  }

  // 2. Separate instruction clauses like "and make the dosa extra crispy"
  let cleanText = lower;
  const instructionModifiers: { targetDish?: string; modifier: string }[] = [];

  const instructionRegex = /\b(?:and\s+)?(?:make|keep|serve|with|aur)\s+(?:the\s+)?([a-z\s]+?)\s+(extra crispy|crispy|less spicy|very spicy|spicy|grilled|grill|no onion|no garlic|less sugar|no sugar|extra sugar|strong)\b/gi;
  let instMatch: RegExpExecArray | null;
  while ((instMatch = instructionRegex.exec(lower)) !== null) {
    const modClean = instMatch[2].trim().toUpperCase() === "GRILL" ? "GRILLED" : instMatch[2].trim().toUpperCase();
    instructionModifiers.push({
      targetDish: instMatch[1].trim(),
      modifier: modClean,
    });
    cleanText =
      cleanText.substring(0, instMatch.index) +
      " ".repeat(instMatch[0].length) +
      cleanText.substring(instMatch.index + instMatch[0].length);
  }

  // 3. Match menu items from longest to shortest aliases
  type MatchCandidate = {
    menuItem: MenuItem;
    phrase: string;
    index: number;
    length: number;
  };

  const candidates: MatchCandidate[] = [];

  for (const item of menu) {
    const targets = [item.name.toLowerCase(), ...item.aliases.map((a) => a.toLowerCase())];
    targets.sort((a, b) => b.length - a.length);

    for (const target of targets) {
      let startIndex = 0;
      while (startIndex < cleanText.length) {
        const found = cleanText.indexOf(target, startIndex);
        if (found === -1) break;

        const before = found === 0 ? " " : cleanText[found - 1];
        const after =
          found + target.length >= cleanText.length ? " " : cleanText[found + target.length];

        if (/[\s,.;:!?]/.test(before) && /[\s,.;:!?]/.test(after)) {
          candidates.push({
            menuItem: item,
            phrase: target,
            index: found,
            length: target.length,
          });
        }
        startIndex = found + target.length;
      }
    }
  }

  // Sort candidates by position
  candidates.sort((a, b) => a.index - b.index);

  // Filter out overlapping candidates
  const nonOverlapping: MatchCandidate[] = [];
  for (const cand of candidates) {
    const overlaps = nonOverlapping.some(
      (c) =>
        (cand.index >= c.index && cand.index < c.index + c.length) ||
        (cand.index + cand.length > c.index && cand.index + cand.length <= c.index + c.length)
    );
    if (!overlaps) {
      nonOverlapping.push(cand);
    }
  }

  const items: ParsedOrderItem[] = [];

  for (let i = 0; i < nonOverlapping.length; i++) {
    const cand = nonOverlapping[i];
    const prevEnd = i === 0 ? 0 : nonOverlapping[i - 1].index + nonOverlapping[i - 1].length;
    const nextStart =
      i < nonOverlapping.length - 1 ? nonOverlapping[i + 1].index : cleanText.length;

    // A. Detect Quantity
    const beforeSnippet = cleanText.substring(
      Math.max(prevEnd, cand.index - 35),
      cand.index
    );
    let qty = 1;

    const wordsBefore = beforeSnippet.replace(/[^a-z0-9]/g, " ").trim().split(/\s+/);
    for (let w = wordsBefore.length - 1; w >= 0; w--) {
      const word = wordsBefore[w];
      if (/^[0-9]+$/.test(word)) {
        qty = parseInt(word, 10);
        break;
      }
      if (NUMBER_WORDS[word]) {
        qty = NUMBER_WORDS[word];
        break;
      }
    }

    // B. Detect Item-specific Modifiers
    const afterSnippet = cleanText.substring(cand.index + cand.length, nextStart);
    const itemMods: string[] = [];

    for (const mod of COOKING_MODIFIERS) {
      const regex = new RegExp(`\\b${mod}\\b`, "i");
      if (regex.test(afterSnippet)) {
        const modUpper = mod.toUpperCase() === "GRILL" ? "GRILLED" : mod.toUpperCase();
        if (!itemMods.includes(modUpper)) {
          itemMods.push(modUpper);
        }
      }
    }

    // Check instruction modifiers matched earlier
    for (const inst of instructionModifiers) {
      const cleanTarget = (inst.targetDish || "").replace(/^(?:the|this|that|ye|yeh)\s+/i, "").trim();
      const targetMatches =
        cleanTarget &&
        (cand.menuItem.name.toLowerCase().includes(cleanTarget) ||
          cleanTarget.includes(cand.phrase) ||
          cand.menuItem.aliases.some((a) => a.toLowerCase().includes(cleanTarget) || cleanTarget.includes(a.toLowerCase())));

      if (targetMatches) {
        if (!itemMods.includes(inst.modifier)) {
          itemMods.push(inst.modifier);
        }
      }
    }

    items.push({
      spoken_name: cand.phrase,
      matched_sku: cand.menuItem.sku,
      name: cand.menuItem.name,
      quantity: qty,
      unit_price: cand.menuItem.price,
      modifiers: itemMods,
    });
  }

  return {
    table,
    items,
    unrecognized_phrases: [],
    raw_transcript: normalizedText,
    source: "heuristic",
  };
}
