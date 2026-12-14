# 🌿 Swaad — 100% Oil-Free Culinary Studio

> **Michelin-inspired, 100% oil-free cooking** with an interactive **AI Chef** (OpenRouter + Google Gemini + BYOK), **7-Day Meal Planner**, **Guided Step-by-Step Cooking Mode**, **Video Lessons**, and **Trilingual Support** (English · हिन्दी · বাংলা).

[![Live Demo](https://img.shields.io/badge/Live%20App-swaad--oil--free.vercel.app-146444?style=for-the-badge&logo=vercel&logoColor=white)](https://swaad-oil-free.vercel.app)
[![Expo](https://img.shields.io/badge/Expo%2057-React%20Native%20Web-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-e58a35?style=for-the-badge)](LICENSE)

---

### 🌐 Try It Live
👉 **[https://swaad-oil-free.vercel.app](https://swaad-oil-free.vercel.app)** — Open for everyone, no login required.

---

## ✨ Key Features

- **🤖 Unlimited AI Chef (OpenRouter + Gemini + BYOK)**
  - Type *any* ingredients or dish idea in English, Hindi, or Bengali to generate a complete **100% oil-free** recipe with scaled ingredients, step timers, nutrition breakdown, and oil-free technique tips.
  - **Server-Side Proxy (`/api/chef`):** Uses Vercel Serverless Functions with `OPENROUTER_API_KEY` securely hidden on the server so visitors can generate AI recipes immediately.
  - **BYOK Settings:** Tap the gear button in AI Chef to switch between **OpenRouter Free** (`openrouter/free`, `gemma-3-27b-it:free`, `llama-3.3-70b-instruct:free`), **Google Gemini Free** (`gemini-3.5-flash`, `gemini-3.6-flash`, `gemini-3.8-flash`, `gemini-3.5-flash-lite`), or the **Offline Rule Engine**, or plug in your own API key stored locally on-device.
  - **Live AI Provenance:** Every AI-generated recipe displays the exact routed model ID, token count, and original prompt.

- **📅 7-Day Meal Planner & Oil-Saved Tracker**
  - Plan **Breakfast**, **Lunch**, and **Dinner** across Monday–Sunday (or tap **Auto-fill** for a full week).
  - Real-time daily **Calories**, **Protein**, and **Oil Avoided (ml)** summary.
  - One-tap **Add week's groceries** to aggregate all ingredients into your shopping list.

- **🎬 Video Lessons & Dynamic Timeline Stitching**
  - Curated step-by-step video recipes with synchronized auto-captions in English, Hindi, and Bengali.
  - Custom offline recipes dynamically stitch segments from a pre-rendered master reel on-device.

- **📊 Nutrition, Star Ratings & Personal Chef Notes**
  - Visual macro progress bars (**Protein**, **Carbs**, **Fiber**, **Oil Avoided**).
  - Persistent **1–5 Star Ratings** and **Personal Chef Notes** per recipe.

- **🛒 Smart Grocery List & Quick Pantry**
  - Interactive ingredient checklist with serving-size scaling, pull-to-sort, and one-tap **Quick Pantry** search chips.

- **🌍 Trilingual & Adaptive Themes**
  - Instant switching between **English**, **हिन्दी (Hindi)**, and **বাংলা (Bengali)** with dedicated typography (`DM Sans`, `Lora`, `Noto Sans Devanagari`, `Noto Sans Bengali`).
  - Automatic, Light, and Dark themes.

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Expo SDK 57 · React Native 0.86 · React 19 · React Native Web |
| **Navigation** | React Navigation 7 (Native Stack + Bottom Tabs) |
| **AI & APIs** | Vercel Serverless (`/api/chef`) · OpenRouter (`openrouter/free`) · Google Gemini (`gemini-3.5-flash`) · TheMealDB |
| **Media & UI** | `expo-video` · `expo-image` · `expo-linear-gradient` · `react-native-reanimated` · `react-native-svg` |
| **Storage** | `@react-native-async-storage/async-storage` |
| **Hosting** | Vercel (Static Web Export + Serverless API Functions) |

---

## 🚀 Local Development

```bash
# 1. Install dependencies
npm install --ignore-scripts

# 2. Run TypeScript check
npx tsc --noEmit

# 3. Start Expo dev server (Web / iOS / Android)
npx expo start
```

### Environment Variables (for `/api/chef` on Vercel)
Copy `.env.example` to `.env.local` (for local testing) or configure in **Vercel Project → Settings → Environment Variables**:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
GEMINI_API_KEY=your_gemini_api_key
```

---

## 📦 Deploy to Vercel

```bash
# Export static web bundle
npx expo export --platform web

# Deploy to production
vercel --prod --yes
```

---

## 📄 License

MIT © [bobtech-IIT](https://github.com/bobtech-IIT)
