/**
 * Turn typed-in text or an uploaded file's contents into numbers.
 * Ports of the R6 `DataFromString` and `DataFromFile` classes.
 */

export interface ParseResult {
  values: number[];
  /** How many entries were not valid numbers and were left out. */
  dropped: number;
}

/** Convert text fields to numbers, keeping count of any that aren't numbers. */
function toNumbers(fields: string[]): ParseResult {
  const values: number[] = [];
  let dropped = 0;
  for (const raw of fields) {
    const field = raw.trim().replace(/^["']|["']$/g, '');
    if (field === '') continue;
    const value = Number(field);
    if (Number.isFinite(value)) values.push(value);
    else dropped++;
  }
  return { values, dropped };
}

/**
 * Typed-in data: values separated by commas, semicolons, slashes, spaces,
 * tabs or new lines, in any combination.
 */
export function parseText(text: string): ParseResult {
  return toNumbers(text.split(/[\s,;/]+/));
}

/** Separators offered for uploaded files. An empty string means "any white space". */
export const separators = [
  { value: '', label: 'Any white space (spaces, tabs, new lines)' },
  { value: ',', label: 'Comma ( , )' },
  { value: ' ', label: 'Single space' },
  { value: ';', label: 'Semicolon ( ; )' },
  { value: '\t', label: 'Tab' },
] as const;

/**
 * An uploaded text file. Every column is read, and any entry that isn't a
 * number (such as a column heading) is left out.
 */
export function parseFile(text: string, separator: string): ParseResult {
  const lines = text.split(/\r?\n/);
  const fields = lines.flatMap((line) =>
    separator === '' ? line.trim().split(/\s+/) : line.split(separator),
  );
  return toNumbers(fields);
}
