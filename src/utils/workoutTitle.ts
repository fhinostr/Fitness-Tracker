export function getShortWorkoutTitle(fullTitle: string): string {
  const cleaned = fullTitle.trim();
  const firstWord = cleaned.split(/[\s·—\-/(:]+/)[0]?.trim();
  return firstWord || cleaned;
}
