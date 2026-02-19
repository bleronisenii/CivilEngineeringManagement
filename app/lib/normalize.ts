export function normalize(text: string) {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}