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
    throw new Error(`Vision request failed (${res.status})`);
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
    throw new Error('No items detected');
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

// =========================================================================
// ON-DEVICE STANDALONE PHOTO VISION (MobileNet + Visual Color-Zone Analyzer)
// =========================================================================
let cachedMobilenet: {
  classify: (img: HTMLImageElement) => Promise<Array<{ className: string; probability: number }>>;
} | null = null;

async function getMobilenetModel() {
  if (cachedMobilenet) return cachedMobilenet;
  const tf = await import('@tensorflow/tfjs');
  await tf.ready();
  const mobilenet = await import('@tensorflow-models/mobilenet');
  cachedMobilenet = await mobilenet.load({ version: 2, alpha: 0.5 });
  return cachedMobilenet;
}

const MOBILENET_MEAL_MAP: Array<{
  terms: string[];
  ingredients: Array<Omit<DetectedIngredient, 'id' | 'multiplier'>>;
}> = [
  {
    terms: ['cheeseburger', 'hamburger', 'burger'],
    ingredients: [
      { name: 'Beef Patty (85% Lean)', portionLabel: '5 oz', calories: 300, protein: 26, carbs: 0, fat: 21 },
      { name: 'Burger Bun', portionLabel: '1 bun (55 g)', calories: 150, protein: 5, carbs: 28, fat: 2 },
      { name: 'Cheddar Cheese', portionLabel: '1 slice (21 g)', calories: 85, protein: 5, carbs: 0.5, fat: 7 },
    ],
  },
  {
    terms: ['burrito', 'taco', 'enchilada'],
    ingredients: [
      { name: 'Grilled Chicken / Beef', portionLabel: '5 oz', calories: 220, protein: 35, carbs: 0, fat: 8 },
      { name: 'White Rice & Black Beans', portionLabel: '1 cup', calories: 215, protein: 7, carbs: 42, fat: 1.5 },
      { name: 'Flour Tortilla / Cheese / Salsa', portionLabel: '1 serving', calories: 210, protein: 7, carbs: 32, fat: 7 },
    ],
  },
  {
    terms: ['pizza'],
    ingredients: [
      { name: 'Cheese & Pepperoni Pizza', portionLabel: '2 slices (220 g)', calories: 560, protein: 24, carbs: 62, fat: 24 },
    ],
  },
  {
    terms: ['steak', 'meat loaf', 'rotisserie', 'drumstick', 'chicken'],
    ingredients: [
      { name: 'Grilled Chicken Breast / Steak', portionLabel: '6 oz (170 g)', calories: 270, protein: 46, carbs: 0, fat: 8 },
      { name: 'Roasted Potatoes / Rice', portionLabel: '1 cup (160 g)', calories: 195, protein: 4, carbs: 42, fat: 1 },
      { name: 'Steamed Vegetables', portionLabel: '1 cup (140 g)', calories: 50, protein: 3, carbs: 10, fat: 0.5 },
    ],
  },
  {
    terms: ['salmon', 'fish', 'tuna', 'shrimp'],
    ingredients: [
      { name: 'Atlantic Salmon Fillet', portionLabel: '5 oz (142 g)', calories: 290, protein: 31, carbs: 0, fat: 18 },
      { name: 'Jasmine Rice', portionLabel: '1 cup (158 g)', calories: 205, protein: 4.3, carbs: 45, fat: 0.4 },
    ],
  },
  {
    terms: ['broccoli', 'cauliflower', 'salad', 'cucumber', 'spinach', 'cabbage'],
    ingredients: [
      { name: 'Mixed Greens / Veggies', portionLabel: '2 cups (150 g)', calories: 55, protein: 3.5, carbs: 10, fat: 0.5 },
      { name: 'Olive Oil Dressing', portionLabel: '1 tbsp (14 g)', calories: 119, protein: 0, carbs: 0, fat: 13.5 },
      { name: 'Grilled Chicken Breast', portionLabel: '4 oz (113 g)', calories: 136, protein: 26, carbs: 0, fat: 3 },
    ],
  },
  {
    terms: ['pasta', 'spaghetti', 'carbonara', 'lasagna', 'ravioli'],
    ingredients: [
      { name: 'Cooked Pasta', portionLabel: '1.5 cups (210 g)', calories: 330, protein: 12, carbs: 64, fat: 2 },
      { name: 'Marinara / Meat Sauce', portionLabel: '1/2 cup (125 g)', calories: 140, protein: 8, carbs: 12, fat: 6 },
    ],
  },
  {
    terms: ['bagel', 'toast', 'bread', 'croissant', 'muffin'],
    ingredients: [
      { name: 'Bagel / Artisan Bread', portionLabel: '1 piece (90 g)', calories: 245, protein: 9, carbs: 48, fat: 1.5 },
      { name: 'Eggs / Butter / Spread', portionLabel: '1 serving', calories: 140, protein: 7, carbs: 1, fat: 12 },
    ],
  },
  {
    terms: ['banana'],
    ingredients: [
      { name: 'Banana', portionLabel: '1 medium (118 g)', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
    ],
  },
  {
    terms: ['apple', 'pomegranate', 'orange', 'strawberry'],
    ingredients: [
      { name: 'Fresh Fruit', portionLabel: '1 medium (180 g)', calories: 95, protein: 0.8, carbs: 24, fat: 0.3 },
    ],
  },
  {
    terms: ['ice cream', 'cake', 'doughnut', 'cookie', 'chocolate'],
    ingredients: [
      { name: 'Dessert / Pastry', portionLabel: '1 serving (100 g)', calories: 320, protein: 4, carbs: 42, fat: 15 },
    ],
  },
  {
    terms: ['coffee', 'espresso', 'cup', 'mug', 'latte'],
    ingredients: [
      { name: 'Coffee / Latte', portionLabel: '12 oz cup', calories: 90, protein: 5, carbs: 8, fat: 4 },
    ],
  },
];

function analyzeColorZonesOnCanvas(img: HTMLImageElement): DetectedIngredient[] {
  const canvas = document.createElement('canvas');
  canvas.width = 48;
  canvas.height = 48;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, 48, 48);
  const data = ctx.getImageData(0, 0, 48, 48).data;

  let greenCount = 0;
  let warmProteinCount = 0;
  let brightCarbCount = 0;
  const totalPixels = 48 * 48;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (g > r + 10 && g > b + 10 && g > 60) {
      greenCount += 1;
    } else if (r > 180 && g > 170 && b > 140) {
      brightCarbCount += 1;
    } else if (r > g + 15 && r > b + 20 && r > 90) {
      warmProteinCount += 1;
    }
  }

  const results: DetectedIngredient[] = [];
  const stamp = Date.now();

  if (warmProteinCount / totalPixels > 0.12) {
    results.push({
      id: `vis_pro_${stamp}`,
      name: 'Grilled Protein (Chicken / Beef / Fish)',
      portionLabel: '6 oz (170 g)',
      multiplier: 1,
      calories: 256,
      protein: 44,
      carbs: 0,
      fat: 7,
    });
  } else {
    results.push({
      id: `vis_pro_${stamp}`,
      name: 'Lean Protein Portion',
      portionLabel: '4 oz (113 g)',
      multiplier: 1,
      calories: 165,
      protein: 28,
      carbs: 0,
      fat: 5,
    });
  }

  if (brightCarbCount / totalPixels > 0.14) {
    results.push({
      id: `vis_carb_${stamp}`,
      name: 'Rice / Potatoes / Grains',
      portionLabel: '1 cup (160 g)',
      multiplier: 1,
      calories: 205,
      protein: 4.5,
      carbs: 45,
      fat: 0.5,
    });
  }

  if (greenCount / totalPixels > 0.08) {
    results.push({
      id: `vis_veg_${stamp}`,
      name: 'Vegetables / Greens',
      portionLabel: '1.5 cups (150 g)',
      multiplier: 1,
      calories: 45,
      protein: 3,
      carbs: 9,
      fat: 0.5,
    });
  }

  results.push({
    id: `vis_fat_${stamp}`,
    name: 'Cooking Oil / Sauce',
    portionLabel: '1/2 tbsp (7 g)',
    multiplier: 1,
    calories: 60,
    protein: 0,
    carbs: 0,
    fat: 6.8,
  });

  return results;
}

export async function analyzeMealPhotoStandalone(
  previewUrl: string,
  geminiKey?: string,
  base64?: string,
  mimeType?: string
): Promise<{ ingredients: DetectedIngredient[]; source: string }> {
  // 1. If Gemini API key is provided, try Gemini 2.5 Flash first
  if (geminiKey?.trim() && base64 && mimeType) {
    try {
      const items = await analyzeMealPhotoWithGemini(base64, mimeType, geminiKey);
      return { ingredients: items, source: 'AI Vision (Gemini)' };
    } catch {
      // Fall through cleanly to on-device analyzer
    }
  }

  // 2. Load image element for on-device analysis
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load image'));
    el.src = previewUrl;
  });

  // 3. Try On-Device TensorFlow.js MobileNet Classifier
  try {
    const model = await getMobilenetModel();
    const predictions = await model.classify(img);
    const topLabelText = predictions
      .slice(0, 3)
      .map((p) => p.className.toLowerCase())
      .join(' ');

    for (const mapping of MOBILENET_MEAL_MAP) {
      if (mapping.terms.some((term) => topLabelText.includes(term))) {
        return {
          ingredients: mapping.ingredients.map((item, idx) => ({
            ...item,
            id: `mn_${Date.now()}_${idx}`,
            multiplier: 1,
          })),
          source: `On-Device Vision (${predictions[0]?.className.split(',')[0] ?? 'Meal'})`,
        };
      }
    }
  } catch {
    // Offline or model fetch unavailable -> fall back to color-zone plate estimator
  }

  // 4. Built-in Color-Zone Plate Analyzer (100% offline, instant)
  return {
    ingredients: analyzeColorZonesOnCanvas(img),
    source: 'Smart Plate Estimator (Offline)',
  };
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
