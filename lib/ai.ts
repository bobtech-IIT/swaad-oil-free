import { CustomItem, Meal, photo, Recipe } from './food';
import { AiSettings } from './kitchen';
import { Words } from './strings';

const PHOTO_KEYS = Object.keys(photo) as (keyof typeof photo)[];

export const SYSTEM_PROMPT = `You are Swaad AI Chef, a Michelin-trained culinary expert specializing exclusively in 100% OIL-FREE cooking (zero oil, zero butter, zero ghee, zero cooking spray — use dry roasting, steaming, water/broth deglazing, yogurt/tomato caramelization).

Return ONLY a valid JSON object (no markdown fences, no commentary) with this exact shape:
{
  "title": { "en": "string", "hi": "Hindi title", "bn": "Bengali title" },
  "veg": true,
  "meal": "breakfast" | "lunch" | "dinner" | "snack",
  "minutes": 20,
  "kcal": 310,
  "protein": 18,
  "carbs": 42,
  "fiber": 8,
  "oilSavedMl": 20,
  "photo": "one of: ${PHOTO_KEYS.join(', ')}",
  "items": [
    { "en": "Broccoli florets", "hi": "ब्रोकली", "bn": "ব্রকলি", "qty": 200, "unit": "g" }
  ],
  "steps": [
    { "en": "Step text", "hi": "Hindi step", "bn": "Bengali step", "timerSeconds": 180 }
  ],
  "tip": { "en": "Oil-free technique tip", "hi": "Hindi tip", "bn": "Bengali tip" }
}`;

export type AiRequest = {
  prompt: string;
  serves: number;
  heat: 'mild' | 'medium' | 'hot';
  noAlliums?: boolean;
  vegOnly?: boolean;
};

function buildUserPrompt(req: AiRequest) {
  return [
    `Create a 100% oil-free recipe for: "${req.prompt}".`,
    `Base quantities for ${req.serves} servings.`,
    `Spice level: ${req.heat}.`,
    req.noAlliums ? 'Strictly NO onion and NO garlic (Satvik/Jain friendly).' : '',
    req.vegOnly ? 'Strictly vegetarian.' : '',
    'Keep steps practical, clear, and appetizing (4 to 6 steps).',
  ]
    .filter(Boolean)
    .join(' ');
}

function extractJson(raw: string): Record<string, any> {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('Invalid AI response format');
  return JSON.parse(cleaned.slice(start, end + 1));
}

function toWords(obj: any, fallback = ''): Words {
  if (typeof obj === 'string') return [obj, obj, obj];
  const en = String(obj?.en || fallback || 'Custom Oil-Free Dish');
  const hi = String(obj?.hi || en);
  const bn = String(obj?.bn || en);
  return [en, hi, bn];
}

function normalizeRecipe(
  raw: Record<string, any>,
  providerLabel: string,
  meta?: { model?: string; tokens?: number; prompt?: string },
): Recipe {
  const chosenPhoto = PHOTO_KEYS.includes(raw.photo) ? (raw.photo as keyof typeof photo) : 'bowl';
  const meal: Meal = ['breakfast', 'lunch', 'dinner', 'snack'].includes(raw.meal) ? raw.meal : 'lunch';

  const customItems: CustomItem[] = Array.isArray(raw.items)
    ? raw.items.slice(0, 16).map((it: any) =>
        typeof it === 'string'
          ? { name: [it, it, it] as Words, qty: 1, unit: '' }
          : {
              name: toWords(it, 'Ingredient'),
              qty: Math.max(0.25, Number(it?.qty) || 1),
              unit: typeof it?.unit === 'string' ? it.unit : '',
            },
      )
    : [];

  const rawSteps = Array.isArray(raw.steps) && raw.steps.length ? raw.steps : [{ en: 'Cook gently with a splash of water until tender.', timerSeconds: 300 }];
  const steps: Words[] = rawSteps.slice(0, 8).map((s: any) => toWords(s));
  const timers: number[] = rawSteps.slice(0, 8).map((s: any) => Math.max(0, Math.round(Number(s?.timerSeconds) || 0)));

  return {
    id: 'ai-' + Date.now(),
    title: toWords(raw.title, 'AI Oil-Free Creation'),
    photo: chosenPhoto,
    minutes: Math.max(5, Math.min(120, Math.round(Number(raw.minutes) || 20))),
    kcal: Math.max(50, Math.round(Number(raw.kcal) || 280)),
    protein: Math.max(1, Math.round(Number(raw.protein) || 14)),
    carbs: Math.max(1, Math.round(Number(raw.carbs) || 35)),
    fiber: Math.max(1, Math.round(Number(raw.fiber) || 6)),
    oilSavedMl: Math.max(5, Math.round(Number(raw.oilSavedMl) || 18)),
    veg: typeof raw.veg === 'boolean' ? raw.veg : true,
    meal,
    level: 0,
    items: [],
    customItems,
    steps,
    timers,
    tip: toWords(raw.tip, 'Use a splash of hot water to deglaze spices instead of oil.'),
    isAi: true,
    aiProvider: providerLabel,
    aiModel: meta?.model,
    aiTokens: meta?.tokens,
    aiPrompt: meta?.prompt,
  };
}

async function callOpenRouter(req: AiRequest, apiKey: string, model: string): Promise<Recipe> {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
      'HTTP-Referer': 'https://swaad-oil-free.vercel.app',
      'X-Title': 'Swaad Oil-Free Chef',
    },
    body: JSON.stringify({
      model: model.trim() || 'openrouter/free',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(req) },
      ],
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`OpenRouter error (${res.status}): ${txt.slice(0, 120)}`);
  }
  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty OpenRouter response');
  return normalizeRecipe(extractJson(content), `OpenRouter (${json?.model || model.trim() || 'openrouter/free'})`, {
    model: json?.model || model.trim() || 'openrouter/free',
    tokens: json?.usage?.total_tokens,
    prompt: req.prompt,
  });
}

async function callGemini(req: AiRequest, apiKey: string, model = 'gemini-3.5-flash'): Promise<Recipe> {
  const chosenModel = model.trim() || 'gemini-3.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosenModel)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: buildUserPrompt(req) }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: 'application/json',
      },
    }),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Gemini error (${res.status}): ${txt.slice(0, 120)}`);
  }
  const json = await res.json();
  const content = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) throw new Error('Empty Gemini response');
  return normalizeRecipe(extractJson(content), `Gemini (${chosenModel})`, {
    model: chosenModel,
    tokens: json?.usageMetadata?.totalTokenCount,
    prompt: req.prompt,
  });
}

async function callServerProxy(req: AiRequest, settings: AiSettings): Promise<Recipe> {
  const res = await fetch('/api/chef', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...req,
      provider: settings.provider,
      model: settings.provider === 'gemini' ? settings.geminiModel || 'gemini-3.5-flash' : settings.openrouterModel,
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 || json?.code === 'NO_KEY') {
      const err = new Error('NO_KEY');
      err.name = 'NO_KEY';
      throw err;
    }
    throw new Error(json?.error || `Server error (${res.status})`);
  }
  return normalizeRecipe(json.recipe, json.provider || settings.provider, {
    model: json.model,
    tokens: json.tokens,
    prompt: req.prompt,
  });
}

export async function generateAiRecipe(req: AiRequest, settings: AiSettings): Promise<Recipe> {
  if (settings.provider === 'openrouter') {
    if (settings.openrouterKey?.trim()) {
      return callOpenRouter(req, settings.openrouterKey, settings.openrouterModel);
    }
    return callServerProxy(req, settings);
  }
  if (settings.provider === 'gemini') {
    if (settings.geminiKey?.trim()) {
      return callGemini(req, settings.geminiKey, settings.geminiModel);
    }
    return callServerProxy(req, settings);
  }
  throw new Error('LOCAL_ONLY');
}
