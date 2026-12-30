/** Convert straight quotes in a display string to typographic ones. */
export const smartQuotes = (text: string) =>
  text
    .replace(/(^|[\s([{—–-])"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(^|[\s([{—–-])'/g, "$1‘")
    .replace(/'/g, "’");
