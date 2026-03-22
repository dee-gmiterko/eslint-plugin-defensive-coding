// Emoji regex covering common Unicode ranges
// Excludes U+2300-23FF (Miscellaneous Technical) which contains legitimate symbols like ⌘ ⌥ ⌃
const emojiRegex =
  /[\u{1F300}-\u{1F9FF}\u{2600}-\u{27BF}\u{1FA00}-\u{1FAFF}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}]/gu;

// Check if file is a JSX/TSX component file (frontend)
function isComponentFile(filename) {
  return /\.(jsx|tsx|astro)$/.test(filename);
}