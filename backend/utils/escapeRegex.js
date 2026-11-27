// Treat the user's search text literally instead of as a regular expression.
export default function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
