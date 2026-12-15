import { FOOD_DATABASE } from '../data/foodDatabase';

export interface DetectedIngredient {
  id: string;
  name: string;
  portionLabel: string;
  multiplier: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const GEMINI_KEY_STORAGE = 'bench275_gemini_api_key';

export function getSavedGeminiApiKey(): string {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (!trimmed) {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    } else {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    }
  } catch {
    // ignore storage errors
  }
}

export function compressImageToBase64(
  file: File
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.split(',')[1] ?? '';
        resolve({
          base64,
          mimeType: 'image/jpeg',
          previewUrl: dataUrl,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function analyzeMealPhotoWithGemini(
  base64: string,
  mimeType: string,
  apiKey: string
): Promise<DetectedIngredient[]> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey.trim()
  )}`;

  const prompt = `Analyze this meal photo. Identify each distinct food/ingredient visible, estimate its realistic portion size (e.g. "6 oz", "1 cup", "2 tbsp", "2 large"), and estimate calories, protein_g, carbs_g, and fat_g for that portion.
Return ONLY a JSON array of objects with exact keys:
[
  {
    "name": "Grilled Chicken Breast",
    "portionLabel": "6 oz",
    "calories": 256,
    "protein": 48,
    "carbs": 0,
    "fat": 5.5
  }
]`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      res.status === 400 || res.status === 403
        ? 'Invalid Gemini API key. Check your key and try again.'
        : `Vision request failed (${res.status}): ${errText.slice(0, 120)}`
    );
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '[]';
  const parsed = JSON.parse(rawText) as Array<{
    name?: string;
    portionLabel?: string;
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  }>;

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Could not detect any foods in that photo.');
  }

  return parsed.map((item, idx) => ({
    id: `photo_${Date.now()}_${idx}`,
    name: String(item.name || 'Food Item'),
    portionLabel: String(item.portionLabel || '1 serving'),
    multiplier: 1,
    calories: Math.max(0, Math.round(Number(item.calories) || 0)),
    protein: Math.max(0, Math.round((Number(item.protein) || 0) * 10) / 10),
    carbs: Math.max(0, Math.round((Number(item.carbs) || 0) * 10) / 10),
    fat: Math.max(0, Math.round((Number(item.fat) || 0) * 10) / 10),
  }));
}

const KEYWORD_ALIASES: Array<{ keywords: string[]; foodId: string }> = [
  { keywords: ['chicken', 'breast'], foodId: 'chicken-breast-6oz' },
  { keywords: ['thigh'], foodId: 'chicken-thigh-skinless' },
  { keywords: ['steak', 'sirloin'], foodId: 'sirloin-steak' },
  { keywords: ['beef', 'burger', 'meat'], foodId: 'ground-beef-93-7' },
  { keywords: ['turkey'], foodId: 'ground-turkey-93-7' },
  { keywords: ['salmon'], foodId: 'salmon-atlantic' },
  { keywords: ['shrimp'], foodId: 'shrimp-cooked' },
  { keywords: ['tuna'], foodId: 'tuna-canned-water' },
  { keywords: ['egg white'], foodId: 'egg-whites-liquid' },
  { keywords: ['egg', 'eggs'], foodId: 'egg-whole-large' },
  { keywords: ['white rice', 'jasmine', 'rice'], foodId: 'white-rice-cooked' },
  { keywords: ['brown rice'], foodId: 'brown-rice-cooked' },
  { keywords: ['oats', 'oatmeal'], foodId: 'oats-rolled-dry' },
  { keywords: ['sweet potato'], foodId: 'sweet-potato-baked' },
  { keywords: ['potato', 'fries'], foodId: 'russet-potato-baked' },
  { keywords: ['pasta', 'spaghetti', 'noodles'], foodId: 'pasta-cooked' },
  { keywords: ['toast', 'bread'], foodId: 'sourdough-bread' },
  { keywords: ['bagel'], foodId: 'bagel-plain' },
  { keywords: ['tortilla', 'wrap', 'burrito'], foodId: 'flour-tortilla-large' },
  { keywords: ['quinoa'], foodId: 'quinoa-cooked' },
  { keywords: ['broccoli'], foodId: 'broccoli-steamed' },
  { keywords: ['spinach'], foodId: 'spinach-raw' },
  { keywords: ['asparagus'], foodId: 'asparagus-spears' },
  { keywords: ['salad', 'greens'], foodId: 'mixed-greens-salad' },
  { keywords: ['avocado', 'guac'], foodId: 'avocado-half' },
  { keywords: ['peanut butter'], foodId: 'peanut-butter-tbsp' },
  { keywords: ['almonds', 'nuts'], foodId: 'almonds-1oz' },
  { keywords: ['olive oil', 'oil'], foodId: 'olive-oil-tbsp' },
  { keywords: ['butter'], foodId: 'butter-tbsp' },
  { keywords: ['cheese'], foodId: 'cheddar-cheese-oz' },
  { keywords: ['banana'], foodId: 'banana-medium' },
  { keywords: ['apple'], foodId: 'apple-medium' },
  { keywords: ['blueberries', 'berries'], foodId: 'blueberries-cup' },
  { keywords: ['yogurt'], foodId: 'greek-yogurt-0' },
  { keywords: ['whey', 'protein shake', 'shake'], foodId: 'whey-protein-gold' },
  { keywords: ['chipotle'], foodId: 'chipotle-chicken-bowl' },
];

export function estimateMealFromDescription(
  description: string
): DetectedIngredient[] {
  const lower = description.toLowerCase();
  const matchedIds = new Set<string>();
  const results: DetectedIngredient[] = [];

  for (const entry of KEYWORD_ALIASES) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      if (matchedIds.has(entry.foodId)) continue;
      const food = FOOD_DATABASE.find((f) => f.id === entry.foodId);
      if (!food) continue;
      matchedIds.add(entry.foodId);
      results.push({
        id: `est_${Date.now()}_${results.length}`,
        name: food.name,
        portionLabel: food.servingLabel,
        multiplier: 1,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
      });
    }
  }

  return results;
}
