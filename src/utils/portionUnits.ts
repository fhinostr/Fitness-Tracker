export type PortionUnit = 'serving' | 'g' | 'oz' | 'lb' | 'cup' | 'tbsp' | 'ml';

export const PORTION_UNIT_OPTIONS: Array<{ id: PortionUnit; label: string }> = [
  { id: 'serving', label: 'serving' },
  { id: 'g', label: 'grams (g)' },
  { id: 'oz', label: 'ounces (oz)' },
  { id: 'lb', label: 'pounds (lb)' },
  { id: 'cup', label: 'cups' },
  { id: 'tbsp', label: 'tbsp' },
  { id: 'ml', label: 'ml' },
];

export function parseBaseGrams(servingLabel: string): number {
  const lower = servingLabel.toLowerCase();

  // Check explicit grams e.g. "(113 g)" or "100g"
  const gMatch = lower.match(/(\d+(?:\.\d+)?)\s*g\b/);
  if (gMatch) {
    const val = parseFloat(gMatch[1]);
    if (val > 0) return val;
  }

  // Check ml e.g. "240 ml" (~1g per ml)
  const mlMatch = lower.match(/(\d+(?:\.\d+)?)\s*ml\b/);
  if (mlMatch) {
    const val = parseFloat(mlMatch[1]);
    if (val > 0) return val;
  }

  // Check oz e.g. "4 oz" or "14 oz"
  const ozMatch = lower.match(/(\d+(?:\.\d+)?)\s*oz\b/);
  if (ozMatch) {
    const val = parseFloat(ozMatch[1]);
    if (val > 0) return val * 28.3495;
  }

  // Check tbsp e.g. "2 tbsp"
  const tbspMatch = lower.match(/(\d+(?:\.\d+)?)\s*tbsp\b/);
  if (tbspMatch) {
    const val = parseFloat(tbspMatch[1]);
    if (val > 0) return val * 15;
  }

  // Check cup e.g. "1 cup" or "1/2 cup"
  const fracCup = lower.match(/(\d+)\s*\/\s*(\d+)\s*cup/);
  if (fracCup) {
    const ratio = parseFloat(fracCup[1]) / Math.max(1, parseFloat(fracCup[2]));
    if (ratio > 0) return ratio * 240;
  }
  const cupMatch = lower.match(/(\d+(?:\.\d+)?)\s*cup/);
  if (cupMatch) {
    const val = parseFloat(cupMatch[1]);
    if (val > 0) return val * 240;
  }

  return 100;
}

export function computeServingMultiplier(
  amount: number,
  unit: PortionUnit,
  servingLabel: string
): number {
  const safeAmount = Math.max(0.05, Number(amount) || 1);
  if (unit === 'serving') return safeAmount;

  const baseGrams = parseBaseGrams(servingLabel);
  switch (unit) {
    case 'g':
      return safeAmount / baseGrams;
    case 'oz':
      return (safeAmount * 28.3495) / baseGrams;
    case 'lb':
      return (safeAmount * 453.592) / baseGrams;
    case 'cup':
      return (safeAmount * 240) / baseGrams;
    case 'tbsp':
      return (safeAmount * 15) / baseGrams;
    case 'ml':
      return safeAmount / baseGrams;
    default:
      return safeAmount;
  }
}

export function getDefaultAmountForUnit(
  unit: PortionUnit,
  servingLabel: string
): string {
  const baseGrams = parseBaseGrams(servingLabel);
  switch (unit) {
    case 'serving':
      return '1';
    case 'g':
      return String(Math.round(baseGrams));
    case 'oz':
      return String(Math.round((baseGrams / 28.3495) * 10) / 10);
    case 'lb':
      return String(Math.round((baseGrams / 453.592) * 100) / 100);
    case 'cup':
      return String(Math.round((baseGrams / 240) * 100) / 100);
    case 'tbsp':
      return String(Math.round((baseGrams / 15) * 10) / 10);
    case 'ml':
      return String(Math.round(baseGrams));
  }
}
