import { FoodItem } from '../types/nutrition';

interface OffProduct {
  code?: string;
  product_name?: string;
  brands?: string;
  serving_size?: string;
  nutriments?: Record<string, number | undefined>;
}

interface UsdaNutrient {
  nutrientId?: number;
  nutrientName?: string;
  value?: number;
}

interface UsdaFood {
  fdcId: number;
  description?: string;
  brandOwner?: string;
  brandName?: string;
  servingSize?: number;
  servingSizeUnit?: string;
  foodNutrients?: UsdaNutrient[];
}

async function searchOpenFoodFacts(
  query: string,
  signal?: AbortSignal
): Promise<FoodItem[]> {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
    query
  )}&search_simple=1&action=process&json=1&page_size=16&fields=code,product_name,brands,serving_size,nutriments`;

  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { products?: OffProduct[] };
  if (!Array.isArray(data.products)) return [];

  const items: FoodItem[] = [];
  for (const p of data.products) {
    const name = p.product_name?.trim();
    if (!name) continue;
    const n = p.nutriments ?? {};
    const cal = Math.round(
      n['energy-kcal_serving'] ?? n['energy-kcal_100g'] ?? 0
    );
    const pro =
      Math.round((n.proteins_serving ?? n.proteins_100g ?? 0) * 10) / 10;
    const carb =
      Math.round(
        (n.carbohydrates_serving ?? n.carbohydrates_100g ?? 0) * 10
      ) / 10;
    const fat = Math.round((n.fat_serving ?? n.fat_100g ?? 0) * 10) / 10;

    if (cal === 0 && pro === 0 && carb === 0 && fat === 0) continue;

    const usingServing = n['energy-kcal_serving'] !== undefined;
    items.push({
      id: `off_${p.code || name.toLowerCase().replace(/\W+/g, '_')}`,
      name,
      brand: p.brands?.split(',')[0]?.trim() || 'OpenFoodFacts',
      servingLabel: usingServing ? p.serving_size || '1 serving' : '100 g',
      calories: cal,
      protein: pro,
      carbs: carb,
      fat,
      fiber:
        Math.round((n.fiber_serving ?? n.fiber_100g ?? 0) * 10) / 10 || 0,
      sugar:
        Math.round((n.sugars_serving ?? n.sugars_100g ?? 0) * 10) / 10 || 0,
      sodium: Math.round(
        (n.sodium_serving ?? n.sodium_100g ?? 0) * 1000
      ),
      barcode: p.code,
      category: 'Global DB',
    });
  }
  return items;
}

async function searchUsdaFoodData(
  query: string,
  signal?: AbortSignal
): Promise<FoodItem[]> {
  const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&query=${encodeURIComponent(
    query
  )}&pageSize=10`;

  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = (await res.json()) as { foods?: UsdaFood[] };
  if (!Array.isArray(data.foods)) return [];

  const items: FoodItem[] = [];
  for (const f of data.foods) {
    const desc = f.description?.trim();
    if (!desc) continue;
    const nutrients = f.foodNutrients ?? [];
    const getNut = (id: number) =>
      nutrients.find((n) => n.nutrientId === id)?.value ?? 0;

    const cal = Math.round(getNut(1008));
    const pro = Math.round(getNut(1003) * 10) / 10;
    const carb = Math.round(getNut(1005) * 10) / 10;
    const fat = Math.round(getNut(1004) * 10) / 10;
    const fiber = Math.round(getNut(1079) * 10) / 10;
    const sugar = Math.round(getNut(2000) * 10) / 10;
    const sodium = Math.round(getNut(1093));

    if (cal === 0 && pro === 0 && carb === 0 && fat === 0) continue;

    const servingLabel =
      f.servingSize && f.servingSizeUnit
        ? `${Math.round(f.servingSize)} ${f.servingSizeUnit}`
        : '100 g';

    items.push({
      id: `usda_${f.fdcId}`,
      name: desc,
      brand: f.brandName || f.brandOwner || 'USDA',
      servingLabel,
      calories: cal,
      protein: pro,
      carbs: carb,
      fat,
      fiber,
      sugar,
      sodium,
      category: 'USDA',
    });
  }
  return items;
}

export async function searchGlobalFoodDatabases(
  query: string,
  signal?: AbortSignal
): Promise<FoodItem[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const [usdaRes, offRes] = await Promise.allSettled([
    searchUsdaFoodData(q, signal),
    searchOpenFoodFacts(q, signal),
  ]);

  const combined: FoodItem[] = [];
  if (usdaRes.status === 'fulfilled') combined.push(...usdaRes.value);
  if (offRes.status === 'fulfilled') combined.push(...offRes.value);

  const seen = new Set<string>();
  return combined.filter((item) => {
    const key = `${item.name.toLowerCase()}|${(item.brand ?? '').toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
