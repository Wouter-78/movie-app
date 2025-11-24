// commaListToArray.ts
/**
 * Converts a comma-separated string into a trimmed string array.
 * Example: "Drama, Action, Comedy" -> ["Drama", "Action", "Comedy"]
 */
export function commaListToArray(input?: string): string[] {
  return input
    ? input.split(',').map((x) => x.trim()).filter(Boolean)
    : [];
}