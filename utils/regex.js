/**
 * Escape special regular expression characters in user-supplied search strings.
 */
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
