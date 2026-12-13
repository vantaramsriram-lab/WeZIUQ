export const LETTERS = ["A", "B", "C", "D"];

// Unmarked records contain literal text, which can itself be a letter.
export function optionLetter(options, value, usesLetters) {
  if (usesLetters) return LETTERS.includes(value) ? value : null;
  if (!Array.isArray(options) || typeof value !== "string") return null;
  const index = options.indexOf(value);
  return index >= 0 && index === options.lastIndexOf(value) ? LETTERS[index] ?? null : null;
}
