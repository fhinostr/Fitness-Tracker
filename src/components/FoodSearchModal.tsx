import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Barcode,
  Bookmark,
  Camera,
  Globe,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';
import { FoodItem, MealType, SavedMeal } from '../types/nutrition';
import { searchGlobalFoodDatabases } from '../utils/globalFoodSearch';
import {
  analyzeMealPhotoStandalone,
  compressImageToBase64,
  DetectedIngredient,
  estimateMealFromDescription,
  getSavedGeminiApiKey,
  saveGeminiApiKey,
} from '../utils/mealPhotoAnalyzer';
import {
  computeServingMultiplier,
  getDefaultAmountForUnit,
  PORTION_UNIT_OPTIONS,
  PortionUnit,
} from '../utils/portionUnits';

export type FoodModalTab = 'search' | 'photo' | 'quick' | 'barcode' | 'meals' | 'create';

interface FoodSearchModalProps {
  open: boolean;
  meal: MealType;
  initialTab?: FoodModalTab;
  allFoods: FoodItem[];
  recentFoodIds: string[];
  savedMeals: SavedMeal[];
  onClose: () => void;
  onAddFood: (food: FoodItem, servings: number) => void;
  onQuickAdd: (payload: {
    name?: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  }) => void;
  onCreateFood: (food: Omit<FoodItem, 'id' | 'isCustom'>) => FoodItem;
  onLogSavedMeal: (savedMealId: string) => void;
  onDeleteSavedMeal: (savedMealId: string) => void;
}

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks',
};

const CATEGORIES = [
  'All',
  'Recent',
  'Protein',
  'Carbs',
  'Dairy',
  'Fruit',
  'Restaurant',
  'Snacks',
];

export const FoodSearchModal: React.FC<FoodSearchModalProps> = ({
  open,
  meal,
  initialTab = 'search',
  allFoods,
  recentFoodIds,
  savedMeals,
  onClose,
  onAddFood,
  onQuickAdd,
  onCreateFood,
  onLogSavedMeal,
  onDeleteSavedMeal,
}) => {
  const [tab, setTab] = useState<FoodModalTab>(initialTab);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [servings, setServings] = useState<string>('1');
  const [portionUnit, setPortionUnit] = useState<PortionUnit>('serving');
  const [globalResults, setGlobalResults] = useState<FoodItem[]>([]);
  const [globalLoading, setGlobalLoading] = useState(false);

  // Photo Meal Estimator state
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<{ base64: string; mimeType: string } | null>(null);
  const [photoNote, setPhotoNote] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoSource, setPhotoSource] = useState<string | null>(null);
  const [detectedIngredients, setDetectedIngredients] = useState<DetectedIngredient[]>([]);
  const [geminiKey, setGeminiKey] = useState<string>(() => getSavedGeminiApiKey());
  const [showKeyInput, setShowKeyInput] = useState<boolean>(false);

  // Quick Add state
  const [qaName, setQaName] = useState('');
  const [qaCal, setQaCal] = useState('');
  const [qaPro, setQaPro] = useState('');
  const [qaCarb, setQaCarb] = useState('');
  const [qaFat, setQaFat] = useState('');

  // Barcode state
  const [upcInput, setUpcInput] = useState('');
  const [upcStatus, setUpcStatus] = useState<string | null>(null);
  const [upcLoading, setUpcLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const zxingControlsRef = useRef<IScannerControls | null>(null);

  // Create custom food state
  const [cfName, setCfName] = useState('');
  const [cfBrand, setCfBrand] = useState('');
  const [cfServing, setCfServing] = useState('1 serving');
  const [cfCal, setCfCal] = useState('');
  const [cfPro, setCfPro] = useState('');
  const [cfCarb, setCfCarb] = useState('');
  const [cfFat, setCfFat] = useState('');
  const [cfFiber, setCfFiber] = useState('');
  const [cfSugar, setCfSugar] = useState('');
  const [cfSodium, setCfSodium] = useState('');

  const stopCamera = () => {
    if (zxingControlsRef.current) {
      try {
        zxingControlsRef.current.stop();
      } catch {
        // ignore stop errors
      }
      zxingControlsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    } else {
      stopCamera();
      setSelectedFood(null);
      setUpcStatus(null);
      setPhotoError(null);
    }
  }, [open, initialTab]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!open || tab !== 'search' || q.length < 2) {
      setGlobalResults([]);
      setGlobalLoading(false);
      return;
    }

    const controller = new AbortController();
    setGlobalLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const items = await searchGlobalFoodDatabases(q, controller.signal);
        if (!controller.signal.aborted) {
          setGlobalResults(items);
        }
      } catch {
        if (!controller.signal.aborted) setGlobalResults([]);
      } finally {
        if (!controller.signal.aborted) setGlobalLoading(false);
      }
    }, 380);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, query, tab]);

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    let base = allFoods;
    if (category === 'Recent') {
      const map = new Map(allFoods.map((f) => [f.id, f]));
      base = recentFoodIds
        .map((id) => map.get(id))
        .filter((f): f is FoodItem => Boolean(f));
    } else if (category !== 'All') {
      base = allFoods.filter(
        (f) => (f.category ?? '').toLowerCase() === category.toLowerCase()
      );
    }

    if (!q) return base.slice(0, 45);
    return base.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        (f.brand ?? '').toLowerCase().includes(q) ||
        (f.category ?? '').toLowerCase().includes(q)
    );
  }, [allFoods, category, query, recentFoodIds]);

  if (!open) return null;

  const lookupBarcode = async (codeRaw: string) => {
    const code = codeRaw.replace(/\s+/g, '').trim();
    if (!code) return;
    setUpcStatus(null);
    const localHit = allFoods.find(
      (f) => f.barcode === code || f.barcode === `0${code}`
    );
    if (localHit) {
      setSelectedFood(localHit);
      setPortionUnit('serving');
      setServings('1');
      setTab('search');
      stopCamera();
      return;
    }

    setUpcLoading(true);
    try {
      const candidates = code.length === 12 ? [code, `0${code}`] : [code];
      let foundProduct: Record<string, unknown> | null = null;
      for (const candidate of candidates) {
        const res = await fetch(
          `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(candidate)}.json`
        );
        if (res.ok) {
          const json = await res.json();
          if (json.status === 1 && json.product) {
            foundProduct = json.product;
            break;
          }
        }
      }

      if (!foundProduct) {
        setUpcStatus(`No product found for UPC ${code}. Try Quick Add or Create Food.`);
        return;
      }
      const p = foundProduct as {
        product_name?: string;
        brands?: string;
        serving_size?: string;
        nutriments?: Record<string, number | undefined>;
      };
      const n = p.nutriments ?? {};
      const item = onCreateFood({
        name: p.product_name || `Scanned Item (${code})`,
        brand: p.brands || 'OpenFoodFacts',
        servingLabel: p.serving_size || '100 g',
        calories: Math.round(
          n['energy-kcal_serving'] ?? n['energy-kcal_100g'] ?? 0
        ),
        protein: Math.round((n.proteins_serving ?? n.proteins_100g ?? 0) * 10) / 10,
        carbs:
          Math.round(
            (n.carbohydrates_serving ?? n.carbohydrates_100g ?? 0) * 10
          ) / 10,
        fat: Math.round((n.fat_serving ?? n.fat_100g ?? 0) * 10) / 10,
        fiber: Math.round((n.fiber_serving ?? n.fiber_100g ?? 0) * 10) / 10,
        sugar: Math.round((n.sugars_serving ?? n.sugars_100g ?? 0) * 10) / 10,
        sodium: Math.round(((n.sodium_serving ?? n.sodium_100g ?? 0) * 1000) || 0),
        barcode: code,
        category: 'Scanned',
      });
      setSelectedFood(item);
      setPortionUnit('serving');
      setServings('1');
      setTab('search');
      stopCamera();
    } catch {
      setUpcStatus(
        `Could not reach online barcode database for ${code}. Use local UPCs or Quick Add.`
      );
    } finally {
      setUpcLoading(false);
    }
  };

  const startBarcodeCamera = async () => {
    setUpcStatus(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setUpcStatus(
        'Camera access is unavailable in this browser. Enter the UPC number manually below.'
      );
      return;
    }

    try {
      setCameraActive(true);
      await new Promise((r) => setTimeout(r, 80));
      if (!videoRef.current) {
        setCameraActive(false);
        return;
      }

      const reader = new BrowserMultiFormatReader();
      const controls = await reader.decodeFromConstraints(
        {
          video: {
            facingMode: { ideal: 'environment' },
          },
        },
        videoRef.current,
        (result) => {
          if (result) {
            const text = result.getText();
            if (text) {
              setUpcInput(text);
              stopCamera();
              lookupBarcode(text);
            }
          }
        }
      );
      zxingControlsRef.current = controls;
    } catch {
      setCameraActive(false);
      setUpcStatus(
        'Could not start camera (check camera permission). You can still type or paste the UPC code below.'
      );
    }
  };

  const servingMult = selectedFood
    ? computeServingMultiplier(Number(servings) || 1, portionUnit, selectedFood.servingLabel)
    : Math.max(0.1, Number(servings) || 1);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card food-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Add to {MEAL_LABELS[meal]}</h3>
            <p className="account-modal-subtitle">
              Search verified foods, scan barcodes, quick-add macros, or log a meal
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="food-modal-tabs">
          <button
            type="button"
            className={`food-tab-btn ${tab === 'search' ? 'active' : ''}`}
            onClick={() => {
              stopCamera();
              setTab('search');
            }}
          >
            <Search size={14} /> Search
          </button>
          <button
            type="button"
            className={`food-tab-btn ${tab === 'photo' ? 'active' : ''}`}
            onClick={() => {
              stopCamera();
              setTab('photo');
            }}
          >
            <Camera size={14} /> Photo
          </button>
          <button
            type="button"
            className={`food-tab-btn ${tab === 'quick' ? 'active' : ''}`}
            onClick={() => {
              stopCamera();
              setTab('quick');
            }}
          >
            <Zap size={14} /> Quick Add
          </button>
          <button
            type="button"
            className={`food-tab-btn ${tab === 'barcode' ? 'active' : ''}`}
            onClick={() => setTab('barcode')}
          >
            <Barcode size={14} /> Barcode
          </button>
          <button
            type="button"
            className={`food-tab-btn ${tab === 'meals' ? 'active' : ''}`}
            onClick={() => {
              stopCamera();
              setTab('meals');
            }}
          >
            <Bookmark size={14} /> Meals ({savedMeals.length})
          </button>
          <button
            type="button"
            className={`food-tab-btn ${tab === 'create' ? 'active' : ''}`}
            onClick={() => {
              stopCamera();
              setTab('create');
            }}
          >
            <Plus size={14} /> My Food
          </button>
        </div>

        {tab === 'photo' && (
          <div className="photo-meal-pane">
            <label className="photo-capture-box">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setPhotoError(null);
                  setPhotoSource(null);
                  try {
                    const compressed = await compressImageToBase64(file);
                    setPhotoPreview(compressed.previewUrl);
                    setPhotoBase64({
                      base64: compressed.base64,
                      mimeType: compressed.mimeType,
                    });
                    setPhotoLoading(true);
                    try {
                      const res = await analyzeMealPhotoStandalone(
                        compressed.previewUrl,
                        geminiKey,
                        compressed.base64,
                        compressed.mimeType
                      );
                      setDetectedIngredients(res.ingredients);
                      setPhotoSource(res.source);
                    } catch (err) {
                      setPhotoError(
                        err instanceof Error
                          ? err.message
                          : 'Could not analyze photo.'
                      );
                    } finally {
                      setPhotoLoading(false);
                    }
                  } catch {
                    setPhotoError('Could not load selected image.');
                  }
                }}
              />
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Meal preview"
                  className="photo-meal-preview"
                />
              ) : (
                <div className="photo-capture-placeholder">
                  <Camera size={24} />
                  <strong>Take Photo or Upload Meal</strong>
                  <span>
                    Estimates ingredients, portions, calories &amp; macros
                  </span>
                </div>
              )}
            </label>

            {/* Optional Gemini AI Vision Key Bar */}
            <div className="photo-ai-bar">
              <button
                type="button"
                className="photo-key-toggle"
                onClick={() => setShowKeyInput((v) => !v)}
              >
                <Sparkles size={13} />
                <span>
                  {geminiKey.trim()
                    ? 'AI Photo Vision Active (Gemini) · Edit Key'
                    : 'Enable AI Photo Vision (Free Gemini Key)'}
                </span>
              </button>

              {showKeyInput && (
                <div className="photo-key-form">
                  <input
                    type="password"
                    placeholder="Paste Gemini API key (saved locally)"
                    value={geminiKey}
                    onChange={(e) => {
                      setGeminiKey(e.target.value);
                      saveGeminiApiKey(e.target.value);
                    }}
                  />
                  {photoBase64 && (
                    <button
                      type="button"
                      className="btn-primary-sm"
                      disabled={photoLoading}
                      onClick={async () => {
                        if (!photoPreview) return;
                        setPhotoError(null);
                        setPhotoLoading(true);
                        try {
                          const res = await analyzeMealPhotoStandalone(
                            photoPreview,
                            geminiKey,
                            photoBase64.base64,
                            photoBase64.mimeType
                          );
                          setDetectedIngredients(res.ingredients);
                          setPhotoSource(res.source);
                        } catch (err) {
                          setPhotoError(
                            err instanceof Error
                              ? err.message
                              : 'Could not analyze photo.'
                          );
                        } finally {
                          setPhotoLoading(false);
                        }
                      }}
                    >
                      {photoLoading ? 'Scanning...' : 'Re-Scan'}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Quick Ingredient Breakdown Fallback (works offline without API key) */}
            <form
              className="barcode-manual-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!photoNote.trim()) return;
                const est = estimateMealFromDescription(photoNote);
                if (est.length === 0) {
                  setPhotoError(
                    'No matching ingredients recognized. Try e.g. "chicken, rice, avocado" or enable AI Photo Vision.'
                  );
                } else {
                  setPhotoError(null);
                  setDetectedIngredients(est);
                }
              }}
            >
              <input
                type="text"
                placeholder="Or list items: e.g. chicken, white rice, avocado"
                value={photoNote}
                onChange={(e) => setPhotoNote(e.target.value)}
              />
              <button type="submit" className="btn-primary-sm">
                Estimate
              </button>
            </form>

            {photoLoading && (
              <div className="photo-loading-pill">
                Analyzing meal photo, estimating portions &amp; macros...
              </div>
            )}

            {photoError && (
              <div className="account-error-banner">{photoError}</div>
            )}

            {photoSource && detectedIngredients.length > 0 && (
              <div className="photo-source-badge">
                <Sparkles size={12} /> Detected via {photoSource} · Adjust portions below
              </div>
            )}

            {detectedIngredients.length > 0 && (
              <div className="photo-detected-wrap">
                <div className="photo-detected-list">
                  {detectedIngredients.map((ing) => {
                    const cal = Math.round(ing.calories * ing.multiplier);
                    const pro =
                      Math.round(ing.protein * ing.multiplier * 10) / 10;
                    const carb =
                      Math.round(ing.carbs * ing.multiplier * 10) / 10;
                    const fat = Math.round(ing.fat * ing.multiplier * 10) / 10;
                    return (
                      <div key={ing.id} className="photo-ing-row">
                        <div className="photo-ing-info">
                          <strong>{ing.name}</strong>
                          <span>
                            {ing.portionLabel} · {cal} kcal · P {pro}g · C {carb}g ·
                            F {fat}g
                          </span>
                        </div>
                        <div className="photo-ing-controls">
                          <input
                            type="number"
                            step="0.25"
                            min="0.25"
                            value={ing.multiplier}
                            onChange={(e) => {
                              const val = Math.max(
                                0.25,
                                Number(e.target.value) || 1
                              );
                              setDetectedIngredients((prev) =>
                                prev.map((x) =>
                                  x.id === ing.id ? { ...x, multiplier: val } : x
                                )
                              );
                            }}
                          />
                          <button
                            type="button"
                            className="mfp-remove-btn"
                            onClick={() =>
                              setDetectedIngredients((prev) =>
                                prev.filter((x) => x.id !== ing.id)
                              )
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {(() => {
                  const totCal = Math.round(
                    detectedIngredients.reduce(
                      (s, i) => s + i.calories * i.multiplier,
                      0
                    )
                  );
                  const totPro =
                    Math.round(
                      detectedIngredients.reduce(
                        (s, i) => s + i.protein * i.multiplier,
                        0
                      ) * 10
                    ) / 10;
                  const totCarb =
                    Math.round(
                      detectedIngredients.reduce(
                        (s, i) => s + i.carbs * i.multiplier,
                        0
                      ) * 10
                    ) / 10;
                  const totFat =
                    Math.round(
                      detectedIngredients.reduce(
                        (s, i) => s + i.fat * i.multiplier,
                        0
                      ) * 10
                    ) / 10;
                  return (
                    <>
                      <div className="food-macro-preview">
                        <div className="macro-chip">
                          <span>Calories</span>
                          <strong>{totCal}</strong>
                        </div>
                        <div className="macro-chip pro">
                          <span>Protein</span>
                          <strong>{totPro}g</strong>
                        </div>
                        <div className="macro-chip carb">
                          <span>Carbs</span>
                          <strong>{totCarb}g</strong>
                        </div>
                        <div className="macro-chip fat">
                          <span>Fat</span>
                          <strong>{totFat}g</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-primary-full"
                        onClick={() => {
                          detectedIngredients.forEach((ing) => {
                            onAddFood(
                              {
                                id: ing.id,
                                name: ing.name,
                                brand: 'Photo Estimate',
                                servingLabel: ing.portionLabel,
                                calories: ing.calories,
                                protein: ing.protein,
                                carbs: ing.carbs,
                                fat: ing.fat,
                                category: 'Photo Scan',
                              },
                              ing.multiplier
                            );
                          });
                          setDetectedIngredients([]);
                          setPhotoPreview(null);
                          setPhotoBase64(null);
                          setPhotoNote('');
                          onClose();
                        }}
                      >
                        Log {detectedIngredients.length} Items ({totCal} kcal) to{' '}
                        {MEAL_LABELS[meal]}
                      </button>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {tab === 'search' && (
          <div className="food-search-pane">
            {selectedFood ? (
              <div className="food-detail-confirm">
                <button
                  type="button"
                  className="food-back-link"
                  onClick={() => setSelectedFood(null)}
                >
                  ← Back to search
                </button>

                <div className="food-detail-head">
                  <div>
                    <h4>{selectedFood.name}</h4>
                    <span>
                      {selectedFood.brand || 'Verified'} · {selectedFood.servingLabel}
                    </span>
                  </div>
                  <div className="food-detail-cal">
                    <strong>{Math.round(selectedFood.calories * servingMult)}</strong>
                    <span>kcal</span>
                  </div>
                </div>

                <div className="serving-picker-row">
                  <label>
                    <span>Amount</span>
                    <input
                      type="number"
                      step="any"
                      min="0.05"
                      value={servings}
                      onChange={(e) => setServings(e.target.value)}
                    />
                  </label>
                  <label className="portion-unit-label">
                    <span>Unit</span>
                    <select
                      value={portionUnit}
                      onChange={(e) => {
                        const nextUnit = e.target.value as PortionUnit;
                        setPortionUnit(nextUnit);
                        setServings(
                          getDefaultAmountForUnit(
                            nextUnit,
                            selectedFood.servingLabel
                          )
                        );
                      }}
                    >
                      {PORTION_UNIT_OPTIONS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="serving-presets">
                    {(portionUnit === 'serving'
                      ? ['0.5', '1', '1.5', '2']
                      : portionUnit === 'g'
                      ? ['50', '100', '150', '200']
                      : portionUnit === 'oz'
                      ? ['2', '4', '6', '8']
                      : ['0.5', '1', '1.5', '2']
                    ).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`serving-preset-btn ${servings === preset ? 'active' : ''}`}
                        onClick={() => setServings(preset)}
                      >
                        {preset}
                        {portionUnit === 'serving' ? 'x' : portionUnit}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="food-macro-preview">
                  <div className="macro-chip pro">
                    <span>Protein</span>
                    <strong>{Math.round(selectedFood.protein * servingMult * 10) / 10}g</strong>
                  </div>
                  <div className="macro-chip carb">
                    <span>Carbs</span>
                    <strong>{Math.round(selectedFood.carbs * servingMult * 10) / 10}g</strong>
                  </div>
                  <div className="macro-chip fat">
                    <span>Fat</span>
                    <strong>{Math.round(selectedFood.fat * servingMult * 10) / 10}g</strong>
                  </div>
                  <div className="macro-chip micro">
                    <span>Fiber</span>
                    <strong>{Math.round((selectedFood.fiber ?? 0) * servingMult * 10) / 10}g</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-primary-full"
                  onClick={() => {
                    onAddFood(selectedFood, servingMult);
                    onClose();
                  }}
                >
                  Log to {MEAL_LABELS[meal]}
                </button>
              </div>
            ) : (
              <>
                <div className="food-search-input-wrap">
                  <Search size={15} />
                  <input
                    type="text"
                    placeholder="Search chicken, rice, eggs, Chipotle, Fairlife..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="food-cat-pills">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`food-cat-pill ${category === c ? 'active' : ''}`}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <div className="food-results-list">
                  {filteredFoods.length === 0 && !globalLoading && globalResults.length === 0 ? (
                    <div className="food-empty-state">
                      No matching foods. Try Quick Add or create a custom food!
                    </div>
                  ) : (
                    <>
                      {filteredFoods.map((item) => (
                        <div key={item.id} className="food-result-row">
                          <button
                            type="button"
                            className="food-result-main"
                            onClick={() => {
                              setSelectedFood(item);
                              setServings('1');
                            }}
                          >
                            <div className="food-result-title">
                              <strong>{item.name}</strong>
                              <span>
                                {item.brand ? `${item.brand} · ` : ''}
                                {item.servingLabel}
                              </span>
                            </div>
                            <div className="food-result-macros">
                              <strong>{item.calories} kcal</strong>
                              <span>
                                P {item.protein}g · C {item.carbs}g · F {item.fat}g
                              </span>
                            </div>
                          </button>
                          <button
                            type="button"
                            className="food-quick-plus"
                            title={`Quick add 1 serving to ${MEAL_LABELS[meal]}`}
                            onClick={() => {
                              onAddFood(item, 1);
                              onClose();
                            }}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ))}

                      {query.trim().length >= 2 && (
                        <div className="global-db-divider">
                          <Globe size={12} />
                          <span>
                            {globalLoading
                              ? 'Searching USDA & OpenFoodFacts (3M+ foods)...'
                              : `USDA & OpenFoodFacts (${globalResults.length} matches)`}
                          </span>
                        </div>
                      )}

                      {globalResults.map((item) => (
                        <div key={item.id} className="food-result-row global-hit">
                          <button
                            type="button"
                            className="food-result-main"
                            onClick={() => {
                              setSelectedFood(item);
                              setServings('1');
                            }}
                          >
                            <div className="food-result-title">
                              <strong>{item.name}</strong>
                              <span>
                                {item.brand ? `${item.brand} · ` : ''}
                                {item.servingLabel}
                              </span>
                            </div>
                            <div className="food-result-macros">
                              <strong>{item.calories} kcal</strong>
                              <span>
                                P {item.protein}g · C {item.carbs}g · F {item.fat}g
                              </span>
                            </div>
                          </button>
                          <button
                            type="button"
                            className="food-quick-plus"
                            title={`Quick add 1 serving to ${MEAL_LABELS[meal]}`}
                            onClick={() => {
                              onAddFood(item, 1);
                              onClose();
                            }}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'quick' && (
          <form
            className="auth-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!qaCal) return;
              onQuickAdd({
                name: qaName || 'Quick Add',
                calories: Number(qaCal) || 0,
                protein: Number(qaPro) || 0,
                carbs: Number(qaCarb) || 0,
                fat: Number(qaFat) || 0,
              });
              onClose();
            }}
          >
            <label className="auth-field">
              <span>Description (optional)</span>
              <input
                type="text"
                placeholder="e.g. Post-workout snack"
                value={qaName}
                onChange={(e) => setQaName(e.target.value)}
              />
            </label>
            <label className="auth-field">
              <span>Calories (kcal) *</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 350"
                value={qaCal}
                onChange={(e) => setQaCal(e.target.value)}
                required
                autoFocus
              />
            </label>
            <div className="auth-row-3">
              <label className="auth-field">
                <span>Protein (g)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0"
                  value={qaPro}
                  onChange={(e) => setQaPro(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Carbs (g)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0"
                  value={qaCarb}
                  onChange={(e) => setQaCarb(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Fat (g)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0"
                  value={qaFat}
                  onChange={(e) => setQaFat(e.target.value)}
                />
              </label>
            </div>
            <button type="submit" className="btn-primary-full">
              Quick Add to {MEAL_LABELS[meal]}
            </button>
          </form>
        )}

        {tab === 'barcode' && (
          <div className="barcode-pane">
            <div className="barcode-cam-box">
              {cameraActive ? (
                <div className="barcode-video-wrap">
                  <video ref={videoRef} playsInline muted className="barcode-video" />
                  <button
                    type="button"
                    className="btn-ghost-danger"
                    onClick={stopCamera}
                  >
                    Stop Camera
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="barcode-start-btn"
                  onClick={startBarcodeCamera}
                >
                  <Camera size={18} />
                  <span>Open Camera Barcode Scanner</span>
                </button>
              )}
            </div>

            <form
              className="barcode-manual-row"
              onSubmit={(e) => {
                e.preventDefault();
                lookupBarcode(upcInput);
              }}
            >
              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter UPC / EAN barcode..."
                value={upcInput}
                onChange={(e) => setUpcInput(e.target.value)}
              />
              <button
                type="submit"
                className="btn-primary-sm"
                disabled={upcLoading}
              >
                {upcLoading ? 'Searching...' : 'Lookup'}
              </button>
            </form>

            {upcStatus && <div className="account-error-banner">{upcStatus}</div>}

            <div className="barcode-samples">
              <span>Quick test UPCs:</span>
              <div className="barcode-sample-pills">
                {[
                  { label: 'Fairlife Milk', code: '811620020169' },
                  { label: 'ON Whey', code: '748927028638' },
                  { label: 'Quest Bar', code: '888849000012' },
                  { label: 'Chicken Breast', code: '001111000101' },
                ].map((s) => (
                  <button
                    key={s.code}
                    type="button"
                    className="food-cat-pill"
                    onClick={() => {
                      setUpcInput(s.code);
                      lookupBarcode(s.code);
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'meals' && (
          <div className="saved-meals-pane">
            {savedMeals.length === 0 ? (
              <div className="food-empty-state">
                <Sparkles size={18} />
                <p>
                  No saved meals yet. Add foods to a meal in your Diary and click{' '}
                  <strong>Save Meal</strong> to reuse it in 1 tap!
                </p>
              </div>
            ) : (
              savedMeals.map((sm) => {
                const totalCal = Math.round(
                  sm.items.reduce(
                    (sum, i) => sum + i.caloriesPerServing * i.servings,
                    0
                  )
                );
                const totalPro = Math.round(
                  sm.items.reduce(
                    (sum, i) => sum + i.proteinPerServing * i.servings,
                    0
                  )
                );
                return (
                  <div key={sm.id} className="saved-meal-card">
                    <div>
                      <strong>{sm.name}</strong>
                      <span>
                        {sm.items.length} items · {totalCal} kcal · {totalPro}g P
                      </span>
                    </div>
                    <div className="saved-meal-actions">
                      <button
                        type="button"
                        className="btn-primary-sm"
                        onClick={() => {
                          onLogSavedMeal(sm.id);
                          onClose();
                        }}
                      >
                        + Add
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Delete saved meal"
                        onClick={() => onDeleteSavedMeal(sm.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'create' && (
          <form
            className="auth-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!cfName.trim() || !cfCal) return;
              const created = onCreateFood({
                name: cfName.trim(),
                brand: cfBrand.trim() || 'My Food',
                servingLabel: cfServing.trim() || '1 serving',
                calories: Number(cfCal) || 0,
                protein: Number(cfPro) || 0,
                carbs: Number(cfCarb) || 0,
                fat: Number(cfFat) || 0,
                fiber: Number(cfFiber) || 0,
                sugar: Number(cfSugar) || 0,
                sodium: Number(cfSodium) || 0,
                category: 'Custom',
              });
              onAddFood(created, 1);
              onClose();
            }}
          >
            <div className="auth-row-2">
              <label className="auth-field">
                <span>Food Name *</span>
                <input
                  type="text"
                  placeholder="e.g. Homemade Shake"
                  value={cfName}
                  onChange={(e) => setCfName(e.target.value)}
                  required
                />
              </label>
              <label className="auth-field">
                <span>Brand</span>
                <input
                  type="text"
                  placeholder="Optional"
                  value={cfBrand}
                  onChange={(e) => setCfBrand(e.target.value)}
                />
              </label>
            </div>
            <div className="auth-row-2">
              <label className="auth-field">
                <span>Serving Size *</span>
                <input
                  type="text"
                  placeholder="1 cup / 100g"
                  value={cfServing}
                  onChange={(e) => setCfServing(e.target.value)}
                  required
                />
              </label>
              <label className="auth-field">
                <span>Calories *</span>
                <input
                  type="number"
                  min="0"
                  placeholder="250"
                  value={cfCal}
                  onChange={(e) => setCfCal(e.target.value)}
                  required
                />
              </label>
            </div>
            <div className="auth-row-3">
              <label className="auth-field">
                <span>Protein (g)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0"
                  value={cfPro}
                  onChange={(e) => setCfPro(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Carbs (g)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0"
                  value={cfCarb}
                  onChange={(e) => setCfCarb(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Fat (g)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0"
                  value={cfFat}
                  onChange={(e) => setCfFat(e.target.value)}
                />
              </label>
            </div>
            <div className="auth-row-3">
              <label className="auth-field">
                <span>Fiber (g)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0"
                  value={cfFiber}
                  onChange={(e) => setCfFiber(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Sugar (g)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0"
                  value={cfSugar}
                  onChange={(e) => setCfSugar(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Sodium (mg)</span>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={cfSodium}
                  onChange={(e) => setCfSodium(e.target.value)}
                />
              </label>
            </div>
            <button type="submit" className="btn-primary-full">
              Save &amp; Log to {MEAL_LABELS[meal]}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
