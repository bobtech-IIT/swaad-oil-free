import { Lang, Words } from './strings';

export const foods = {
  paneer: ['Paneer', 'पनीर', 'পনির'],
  chicken: ['Boneless chicken', 'बोनलेस चिकन', 'হাড় ছাড়া মুরগি'],
  legs: ['Skinless chicken legs', 'बिना त्वचा के चिकन लेग', 'চামড়াহীন মুরগির লেগ'],
  fish: ['Salmon fillets', 'सैल्मन फ़िले', 'স্যামন ফিলে'],
  tofu: ['Firm tofu', 'टोफू', 'টোফু'],
  eggs: ['Eggs', 'अंडे', 'ডিম'],
  boiled: ['Hard-boiled eggs', 'उबले अंडे', 'সেদ্ধ ডিম'],
  chickpeas: ['Cooked chickpeas', 'उबले काबुली चने', 'সেদ্ধ কাবুলি ছোলা'],
  salt: ['Salt', 'नमक', 'লবণ'],
  lemon: ['Lemon juice', 'नींबू का रस', 'লেবুর রস'],
  capsicum: ['Bell pepper', 'शिमला मिर्च', 'ক্যাপসিকাম'],
  onion: ['Onion', 'प्याज़', 'পেঁয়াজ'],
  ginger: ['Grated ginger', 'कद्दूकस अदरक', 'আদা কুচি'],
  garlic: ['Minced garlic', 'लहसुन', 'রসুন কুচি'],
  tomato: ['Tomato', 'टमाटर', 'টমেটো'],
  water: ['Water', 'पानी', 'জল'],
  chilies: ['Green chili', 'हरी मिर्च', 'কাঁচা লঙ্কা'],
  yogurt: ['Plain low-fat yogurt', 'सादा कम वसा वाला दही', 'কম ফ্যাটের টক দই'],
  paprika: ['Smoked paprika', 'स्मोक्ड पेपरिका', 'স্মোকড পাপরিকা'],
  cumin: ['Ground cumin', 'जीरा पाउडर', 'জিরে গুঁড়ো'],
  seeds: ['Cumin seeds', 'साबुत जीरा', 'গোটা জিরে'],
  turmeric: ['Turmeric', 'हल्दी', 'হলুদ'],
  coriander: ['Fresh coriander', 'हरा धनिया', 'ধনেপাতা'],
  mint: ['Fresh mint', 'पुदीना', 'পুদিনা পাতা'],
  garam: ['Garam masala', 'गरम मसाला', 'গরম মশলা'],
  chili: ['Red chili powder', 'लाल मिर्च पाउडर', 'লঙ্কা গুঁড়ো'],
  pepper: ['Black pepper', 'काली मिर्च', 'গোলমরিচ'],
  mustard: ['Yellow mustard powder', 'पीली सरसों पाउडर', 'হলুদ সর্ষে গুঁড়ো'],
  fenugreek: ['Dried fenugreek leaves', 'कसूरी मेथी', 'কাসুরি মেথি'],
  saffron: ['Saffron strands', 'केसर के धागे', 'কেশর'],
  cinnamon: ['Ground cinnamon', 'दालचीनी पाउडर', 'দারুচিনি গুঁড়ো'],
  stick: ['Cinnamon stick', 'दालचीनी', 'দারুচিনি'],
  rice: ['Basmati rice', 'बासमती चावल', 'বাসমতী চাল'],
  cookedRice: ['Cooked basmati rice', 'पके बासमती चावल', 'রান্না করা বাসমতী ভাত'],
  peas: ['Green peas', 'मटर', 'কড়াইশুঁটি'],
  carrot: ['Carrot', 'गाजर', 'গাজর'],
  potato: ['Potato', 'आलू', 'আলু'],
  sweetPotato: ['Sweet potato', 'शकरकंद', 'মিষ্টি আলু'],
  lettuce: ['Lettuce', 'सलाद पत्ता', 'লেটুস'],
  cabbage: ['Red cabbage', 'लाल पत्तागोभी', 'লাল বাঁধাকপি'],
  cucumber: ['Cucumber', 'खीरा', 'শসা'],
  avocado: ['Avocado', 'एवोकाडो', 'অ্যাভোকাডো'],
  spinach: ['Spinach', 'पालक', 'পালং শাক'],
  mushroom: ['Button mushrooms', 'बटन मशरूम', 'বাটন মাশরুম'],
  cauliflower: ['Cauliflower', 'फूलगोभी', 'ফুলকপি'],
  eggplant: ['Eggplant', 'बैंगन', 'বেগুন'],
  rava: ['Semolina (rava)', 'सूजी (रवा)', 'সুজি'],
  baking: ['Baking soda', 'बेकिंग सोडा', 'বেকিং সোডা'],
  oats: ['Rolled oats', 'रोल्ड ओट्स', 'রোলড ওটস'],
  almonds: ['Sliced almonds', 'कटे बादाम', 'কাঠবাদাম কুচি'],
  berries: ['Mixed berries', 'मिक्स बेरी', 'মিশ্র বেরি'],
  milk: ['Low-fat milk', 'कम वसा वाला दूध', 'কম ফ্যাটের দুধ'],
  lentils: ['Red lentils', 'मसूर दाल', 'মুসুর ডাল'],
  flakes: ['Thick rice flakes (poha)', 'मोटा पोहा', 'মোটা চিঁড়ে'],
  peanuts: ['Raw peanuts', 'कच्ची मूँगफली', 'কাঁচা চিনাবাদাম'],
  mango: ['Ripe mango', 'पका आम', 'পাকা আম'],
  cardamom: ['Ground cardamom', 'इलायची पाउडर', 'এলাচ গুঁড়ো'],
  hotwater: ['Hot water', 'गर्म पानी', 'গরম জল'],
  moongDal: ['Split yellow moong dal', 'पीली मूँग दाल', 'হলুদ মুগ ডাল'],
  ragi: ['Finger millet (ragi) flour', 'रागी का आटा', 'রাগি আটা'],
  chia: ['Chia seeds', 'चिया बीज', 'চিয়া সিডস'],
  pistachio: ['Crushed pistachios', 'कुटे पिस्ता', 'পেস্তা কুচি'],
  pomegranate: ['Pomegranate jewels', 'अनार के दाने', 'বেদানার দানা'],
  basil: ['Fresh basil leaves', 'ताज़ी तुलसी के पत्ते', 'তাজা তুলসী পাতা'],
  coconut: ['Grated fresh coconut', 'कद्दूकस ताज़ा नारियल', 'কোরানো তাজা নারকেল'],
  rose: ['Dried rose petals', 'सूखी गुलाब की पंखुड़ियाँ', 'শুকনো গোলাপের পাপড়ি'],
} satisfies Record<string, Words>;
export type Food = keyof typeof foods;
export const measures = {
  g: ['g', 'ग्राम', 'গ্রাম'],
  ml: ['ml', 'मिली', 'মিলি'],
  tsp: ['tsp', 'छोटी चम्मच', 'চা চামচ'],
  tbsp: ['tbsp', 'बड़ी चम्मच', 'টেবিল চামচ'],
  cup: ['cup', 'कप', 'কাপ'],
  pinch: ['pinch', 'चुटकी', 'চিমটি'],
} satisfies Record<string, Words>;
export type Unit = keyof typeof measures;
export type Item = [Food, number, Unit?];
export function qty(value: number, unit: Unit | undefined, lang: Lang) {
  const n = Math.floor(value),
    f = Math.round((value - n) * 8),
    fractions = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
  const display =
    value < 0.125 ? value.toFixed(2) : f === 8 ? String(n + 1) : (n ? String(n) : '') + fractions[f];
  if (!unit) return display;
  const suffix = !lang && value > 1 ? (unit === 'cup' ? 's' : unit === 'pinch' ? 'es' : '') : '';
  return display + ' ' + measures[unit][lang] + suffix;
}
export const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type Meal = (typeof mealTypes)[number];
export const photo = {
  tikka: require('../assets/images/tikka.jpg'),
  chicken: require('../assets/images/chicken.jpg'),
  rice: require('../assets/images/rice.jpg'),
  bowl: require('../assets/images/bowl.jpg'),
  fish: require('../assets/images/fish.jpg'),
  chana: require('../assets/images/chana.jpg'),
  masala: require('../assets/images/masala.jpg'),
  palak: require('../assets/images/palak.jpg'),
  idli: require('../assets/images/idli.jpg'),
  eggs: require('../assets/images/eggs.jpg'),
  oats: require('../assets/images/oats.jpg'),
  salmon: require('../assets/images/salmon.jpg'),
  dal: require('../assets/images/dal.jpg'),
  poha: require('../assets/images/poha.jpg'),
  lassi: require('../assets/images/lassi.jpg'),
  pilaf: require('../assets/images/pilaf.jpg'),
  tofu: require('../assets/images/tofu.jpg'),
  potato: require('../assets/images/potato.jpg'),
  tofurice: require('../assets/images/tofurice.jpg'),
  fresh: require('../assets/images/fresh.jpg'),
  spices: require('../assets/images/spices.jpg'),
  khichdi: require('../assets/images/khichdi.jpg'),
  dosa: require('../assets/images/dosa.jpg'),
  buddha: require('../assets/images/buddha.jpg'),
  rasam: require('../assets/images/rasam.jpg'),
  kheer: require('../assets/images/kheer.jpg'),
};
export const movies = {
  tikka: require('../assets/films/tikka.mp4'),
  chicken: require('../assets/films/chicken.mp4'),
  rice: require('../assets/films/rice.mp4'),
  bowl: require('../assets/films/bowl.mp4'),
  fish: require('../assets/films/fish.mp4'),
  chana: require('../assets/films/chana.mp4'),
  masala: require('../assets/films/masala.mp4'),
  palak: require('../assets/films/palak.mp4'),
  idli: require('../assets/films/idli.mp4'),
  eggs: require('../assets/films/eggs.mp4'),
  oats: require('../assets/films/oats.mp4'),
  salmon: require('../assets/films/salmon.mp4'),
  dal: require('../assets/films/dal.mp4'),
  poha: require('../assets/films/poha.mp4'),
  lassi: require('../assets/films/lassi.mp4'),
  pilaf: require('../assets/films/pilaf.mp4'),
};
export type Film = keyof typeof movies;
export const mains = ['paneer', 'chickpeas', 'tofu', 'potato', 'chicken', 'fish', 'boiled'] as const;
export const veggies = [
  'spinach',
  'peas',
  'capsicum',
  'carrot',
  'mushroom',
  'onion',
  'tomato',
  'cauliflower',
  'potato',
  'eggplant',
] as const;
export type Main = (typeof mains)[number];
export type Vegetable = (typeof veggies)[number];
export type Style = 'curry' | 'skillet' | 'rice';
export type Choice = {
  main: Main;
  veg: Vegetable[];
  style: Style | 'best';
  heat: 'mild' | 'medium' | 'hot';
  serves: number;
  source?: string;
  noAlliums?: boolean;
};
export type CustomItem = { name: Words; qty: number; unit: string };
export type Creation = Choice & { id: string };
export type Recipe = {
  id: string;
  title: Words;
  photo: keyof typeof photo;
  movie?: Film;
  minutes: number;
  kcal: number;
  protein: number;
  carbs?: number;
  fiber?: number;
  oilSavedMl?: number;
  veg: boolean;
  meal: Meal;
  level: 0 | 1;
  items: Item[];
  customItems?: CustomItem[];
  steps: Words[];
  timers: number[];
  tip: Words;
  config?: Creation;
  isAi?: boolean;
  aiProvider?: string;
  aiModel?: string;
  aiTokens?: number;
  aiPrompt?: string;
};
