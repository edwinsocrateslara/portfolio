// The document's typography folded to plain ASCII: Nuance refuses a prompt
// or tool list with non-English characters (instructions_refused), and tool
// results are folded the same way so she reads one spelling of everything.
// Imported under type-stripping: relative imports only.

/** The document's typography, folded to what the prompt may carry. A
 *  character outside this map fails check:avatar rather than being dropped. */
export const ASCII_FOLD: Readonly<Record<string, string>> = {
  "\u2014": "-", // em dash
  "\u2013": "-", // en dash
  "\u2018": "'",
  "\u2019": "'",
  "\u201C": '"',
  "\u201D": '"',
  "\u00E9": "e", // é
  "\u00B7": "-", // middle dot
  "\u2022": "*", // bullet
}

export function foldAscii(s: string): string {
  return s.replace(/[^\x00-\x7f]/g, (c) => ASCII_FOLD[c] ?? c)
}
