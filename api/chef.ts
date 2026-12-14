export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { prompt, serves = 2, heat = 'medium', noAlliums = false, vegOnly = false, provider = 'openrouter', model = 'openrouter/free' } = req.body || {};

  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'Missing prompt' });
    return;
  }

  const systemPrompt = `You are Swaad AI Chef, a Michelin-trained culinary expert specializing exclusively in 100% OIL-FREE cooking (zero oil, zero butter, zero ghee, zero cooking spray — use dry roasting, steaming, water/broth deglazing).
Return ONLY a valid JSON object (no markdown fences) with:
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
  "photo": "bowl",
  "items": [{ "en": "Ingredient", "hi": "सामग्री", "bn": "উপকরণ", "qty": 100, "unit": "g" }],
  "steps": [{ "en": "Step", "hi": "चरण", "bn": "ধাপ", "timerSeconds": 180 }],
  "tip": { "en": "Tip", "hi": "टिप", "bn": "টিপস" }
}`;

  const userPrompt = [
    `Create a 100% oil-free recipe for: "${prompt}".`,
    `Servings: ${serves}. Spice: ${heat}.`,
    noAlliums ? 'Strictly NO onion and NO garlic.' : '',
    vegOnly ? 'Strictly vegetarian.' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const useGemini = provider === 'gemini';
  const openrouterKey = process.env.OPENROUTER_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (useGemini && !geminiKey) {
    res.status(401).json({ code: 'NO_KEY', error: 'No Gemini API key configured. Add your free key in AI Settings.' });
    return;
  }
  if (!useGemini && !openrouterKey) {
    res.status(401).json({ code: 'NO_KEY', error: 'No OpenRouter API key configured. Add your free key in AI Settings.' });
    return;
  }

  try {
    let text = '';
    let usedModel = useGemini ? (model && String(model).startsWith('gemini-') ? String(model).trim() : 'gemini-3.5-flash') : (model || 'openrouter/free');
    let usedTokens: number | undefined;
    if (useGemini) {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(usedModel)}:generateContent?key=${encodeURIComponent(geminiKey!)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: { temperature: 0.7, responseMimeType: 'application/json' },
          }),
        },
      );
      if (!r.ok) {
        res.status(r.status).json({ error: `Gemini upstream error (${r.status})` });
        return;
      }
      const data = await r.json();
      text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      usedTokens = data?.usageMetadata?.totalTokenCount;
    } else {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openrouterKey}`,
          'HTTP-Referer': 'https://swaad-oil-free.vercel.app',
          'X-Title': 'Swaad Oil-Free Chef',
        },
        body: JSON.stringify({
          model: usedModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.7,
        }),
      });
      if (!r.ok) {
        res.status(r.status).json({ error: `OpenRouter upstream error (${r.status})` });
        return;
      }
      const data = await r.json();
      text = data?.choices?.[0]?.message?.content || '';
      if (data?.model) usedModel = data.model;
      usedTokens = data?.usage?.total_tokens;
    }

    const cleaned = text.trim().replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1) {
      res.status(502).json({ error: 'Invalid JSON returned by AI provider' });
      return;
    }
    const recipe = JSON.parse(cleaned.slice(start, end + 1));
    res.status(200).json({
      recipe,
      provider: useGemini ? `Gemini (${usedModel})` : `OpenRouter (${usedModel})`,
      model: usedModel,
      tokens: usedTokens,
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'AI request failed' });
  }
}
