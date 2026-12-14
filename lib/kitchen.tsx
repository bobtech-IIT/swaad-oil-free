import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, useColorScheme, useWindowDimensions } from 'react-native';
import { NavigatorScreenParams, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { copy, Label, Lang } from './strings';
import { Creation, Food, Recipe, Unit } from './food';
import { Filters, highlights, library } from './recipes';
import { generate } from './chef';

export type TabScreens = {
  Home: undefined;
  Videos: undefined;
  Chef: { edit?: string; stamp?: number } | undefined;
  Saved: undefined;
  Groceries: undefined;
};
export type RootScreens = {
  Main: NavigatorScreenParams<TabScreens> | undefined;
  Search: { filters?: Filters; focus?: boolean; query?: string } | undefined;
  Details: { id: string };
  Lesson: { id: string; fromDetails?: boolean };
  Cooking: { id: string; serves: number; step: number };
  Profile: undefined;
  MealPlan: undefined;
};
export function useNav() {
  return useNavigation<NativeStackNavigationProp<RootScreens>>();
}
export const light = {
  dark: false,
  bg: '#fdfcf8',
  surface: '#ffffff',
  text: '#202921',
  muted: '#737870',
  sub: '#515e55',
  accent: '#146444',
  title: '#1d3025',
  green: '#176345',
  line: '#e5e7df',
  soft: '#f2f3ed',
  tint: '#e7f2e9',
  field: '#f2f2ed',
  tab: '#7e847d',
  orange: '#e58a35',
  red: '#b44230',
  pill: '#ffffff',
};
export const dark = {
  dark: true,
  bg: '#111a16',
  surface: '#1c2922',
  text: '#f5f6ed',
  muted: '#aab6ab',
  sub: '#c1cdc2',
  accent: '#83d9a7',
  title: '#f1f7ed',
  green: '#196b49',
  line: '#314139',
  soft: '#223029',
  tint: '#213e30',
  field: '#222f28',
  tab: '#b0b9b2',
  orange: '#ffad60',
  red: '#fc917f',
  pill: '#1b2821',
};
export function useLayout(narrow = false) {
  const { width, height } = useWindowDimensions();
  const max = narrow ? 705 : 1090;
  const inset = width < 355 ? 16 : width < 520 ? 20 : width < 850 ? 28 : 42;
  const w = Math.min(width - inset * 2, max),
    edge = (width - w) / 2,
    cols = w >= 850 ? 4 : w >= 545 ? 3 : 2,
    gap = w >= 560 ? 20 : 14;
  return { width, height, w, edge, cols, gap, wide: w >= 720, small: width < 370 };
}
export function haptic() {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
}
export type Grocery = {
  key: string;
  food?: Food;
  amount?: number;
  unit?: Unit;
  label?: string;
  done: boolean;
};
function localDay() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}
export type AiProvider = 'openrouter' | 'gemini' | 'local';
export type AiSettings = {
  provider: AiProvider;
  openrouterKey: string;
  geminiKey: string;
  openrouterModel: string;
  geminiModel?: string;
};
export type DaySlot = { breakfast?: string; lunch?: string; dinner?: string };
type Store = {
  firstDay: number;
  lang: Lang;
  theme: 'auto' | 'light' | 'dark';
  name: string;
  cc: boolean;
  saved: string[];
  custom: Creation[];
  aiRecipes: Recipe[];
  aiSettings: AiSettings;
  cooked: number;
  shopping: Grocery[];
  portions: Record<string, number>;
  mealPlan: Record<string, DaySlot>;
  notes: Record<string, string>;
  ratings: Record<string, number>;
};
const initial: Store = {
  firstDay: localDay(),
  lang: 0,
  theme: 'auto',
  name: '',
  cc: true,
  saved: [],
  custom: [],
  aiRecipes: [],
  aiSettings: {
    provider: 'openrouter',
    openrouterKey: '',
    geminiKey: '',
    openrouterModel: 'openrouter/free',
    geminiModel: 'gemini-3.5-flash',
  },
  cooked: 0,
  shopping: [],
  portions: {},
  mealPlan: {},
  notes: {},
  ratings: {},
};
const KEY = 'swaad.kitchen.1';
type Update = (partial: Partial<Store> | ((d: Store) => Partial<Store>)) => void;
type ContextValue = {
  data: Store;
  daily: string;
  update: Update;
  ready: boolean;
  c: typeof light;
  l: Lang;
  t: (key: Label) => string;
  say: (a: string, b: string, c: string) => string;
  recipes: Recipe[];
  recipe: (id: string) => Recipe;
  bookmark: (id: string) => void;
  languageOpen: boolean;
  languages: (open: boolean) => void;
  message: string;
  toast: (txt: string) => void;
};
const Kitchen = createContext<ContextValue>(null!);
export const useKitchen = () => useContext(Kitchen);
export function KitchenProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState(initial),
    [ready, setReady] = useState(false),
    [languageOpen, languages] = useState(false),
    [message, setMessage] = useState('');
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saving = useRef(Promise.resolve());
  const scheme = useColorScheme();
  const c = (data.theme === 'auto' ? scheme : data.theme) === 'dark' ? dark : light;
  const toast = useCallback((txt: string) => {
    if (timeout.current) clearTimeout(timeout.current);
    setMessage(txt);
    timeout.current = setTimeout(() => setMessage(''), 2100);
  }, []);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw && live) {
          const stored = JSON.parse(raw);
          if (stored && [0, 1, 2].includes(stored.lang)) setData({ ...initial, ...stored });
        }
      })
      .catch(() => toast('Could not open saved preferences'))
      .finally(() => {
        if (live) setReady(true);
      });
    return () => {
      live = false;
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, [toast]);
  useEffect(() => {
    if (!ready) return;
    const json = JSON.stringify(data);
    saving.current = saving.current
      .then(() => AsyncStorage.setItem(KEY, json))
      .catch(() => toast('Device storage is unavailable'));
  }, [ready, data, toast]);
  const update = useCallback<Update>(
    (change) => setData((d) => ({ ...d, ...(typeof change === 'function' ? change(d) : change) })),
    [],
  );
  const recipes = useMemo(
    () => [...library, ...(data.aiRecipes || []), ...data.custom.map(generate)],
    [data.aiRecipes, data.custom],
  );
  const [day, setDay] = useState(localDay);
  useEffect(() => {
    const timer = setInterval(() => setDay(localDay()), 60000);
    return () => clearInterval(timer);
  }, []);
  const daily = highlights[Math.max(0, day - data.firstDay) % highlights.length];
  const l = data.lang;
  const t = useCallback((key: Label) => copy[key][l], [l]);
  const say = useCallback((en: string, hi: string, bn: string) => [en, hi, bn][l], [l]);
  const bookmark = useCallback(
    (id: string) => {
      const remove = data.saved.includes(id);
      haptic();
      update({ saved: remove ? data.saved.filter((k) => k !== id) : [id, ...data.saved] });
      toast(t(remove ? 'removed' : 'savedNote'));
    },
    [data.saved, update, toast, t],
  );
  return (
    <Kitchen.Provider
      value={{
        data,
        daily,
        update,
        ready,
        c,
        l,
        t,
        say,
        recipes,
        recipe: (id) => recipes.find((r) => r.id === id) ?? library[0],
        bookmark,
        languageOpen,
        languages,
        message,
        toast,
      }}
    >
      {children}
    </Kitchen.Provider>
  );
}
