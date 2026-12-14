import { Choice, Creation, Food, foods, Item, Main, mains, Recipe, Style, Vegetable, veggies } from './food';
import { Words } from './strings';

type MainRule = {
  qty: number;
  cal: number;
  protein: number;
  minutes: number;
  prep: Words;
  finish: Words;
  styles: [number, number, number];
  best: Vegetable[];
  images: [Recipe['photo'], Recipe['photo'], Recipe['photo']];
};
const rules: Record<Main, MainRule> = {
  paneer: {
    qty: 160,
    cal: 425,
    protein: 30,
    minutes: 3,
    styles: [4, 4, 3],
    best: ['spinach', 'peas', 'capsicum'],
    images: ['palak', 'tikka', 'tofurice'],
    prep: ['Cut paneer into 2 cm cubes.', 'पनीर के 2 सेमी के टुकड़े करें।', 'পনির 2 সেমি টুকরো করে কাটুন।'],
    finish: [
      'Fold in paneer gently and warm for 3 minutes without a hard boil.',
      'पनीर मिलाकर 3 मिनट बिना उबाले गर्म करें।',
      'আলতো করে পনির দিয়ে না ফুটিয়ে 3 মিনিট গরম করুন।',
    ],
  },
  chickpeas: {
    qty: 260,
    cal: 425,
    protein: 23,
    minutes: 7,
    styles: [5, 2, 3],
    best: ['tomato', 'onion', 'spinach'],
    images: ['chana', 'bowl', 'rice'],
    prep: [
      'Rinse the cooked chickpeas and drain them.',
      'उबले चनों को धोकर छानें।',
      'সেদ্ধ ছোলা ধুয়ে জল ঝরান।',
    ],
    finish: [
      'Stir in the chickpeas. Cook for 7 minutes, mashing a few to bind the spices.',
      'चने मिलाकर 7 मिनट पकाएँ। कुछ चने मसलकर मसाला गाढ़ा करें।',
      'ছোলা দিয়ে 7 মিনিট রান্না করুন। মশলা মাখাতে কিছু ছোলা চটকান।',
    ],
  },
  tofu: {
    qty: 260,
    cal: 300,
    protein: 32,
    minutes: 5,
    styles: [3, 5, 4],
    best: ['capsicum', 'mushroom', 'carrot'],
    images: ['tofu', 'tofu', 'tofurice'],
    prep: [
      'Pat the firm tofu dry and cut into bite-sized cubes.',
      'टोफू सुखाकर छोटे टुकड़े करें।',
      'টোফু মুছে ছোট টুকরো করুন।',
    ],
    finish: [
      'Gently turn the tofu in the spices. Cover for 5 minutes to absorb the flavor.',
      'मसाले में टोफू पलटें और स्वाद आने के लिए 5 मिनट ढकें।',
      'মশলায় টোফু আলতো করে ঘুরিয়ে 5 মিনিট ঢাকুন।',
    ],
  },
  potato: {
    qty: 360,
    cal: 280,
    protein: 8,
    minutes: 14,
    styles: [4, 4, 1],
    best: ['cauliflower', 'peas', 'tomato'],
    images: ['potato', 'potato', 'rice'],
    prep: [
      'Scrub the potatoes and cut into small 1 cm cubes.',
      'आलू धोकर 1 सेमी के टुकड़े करें।',
      'আলু ধুয়ে 1 সেমি টুকরো করুন।',
    ],
    finish: [
      'Cover and cook the potato for 14 minutes or until fork tender. Top up with water if dry.',
      'आलू ढककर 14 मिनट या गलने तक पकाएँ। सूखने पर पानी मिलाएँ।',
      'আলু ঢেকে 14 মিনিট বা নরম হওয়া পর্যন্ত রান্না করুন। শুকিয়ে গেলে জল দিন।',
    ],
  },
  chicken: {
    qty: 280,
    cal: 342,
    protein: 63,
    minutes: 14,
    styles: [5, 2, 4],
    best: ['onion', 'capsicum', 'carrot'],
    images: ['masala', 'chicken', 'pilaf'],
    prep: [
      'On a separate board, cut the chicken into even 2 cm pieces. Wash hands and utensils.',
      'अलग बोर्ड पर चिकन के 2 सेमी के टुकड़े करें। हाथ और बर्तन धोएँ।',
      'আলাদা বোর্ডে মুরগি 2 সেমি টুকরো করুন। হাত ও বাসন ধুয়ে নিন।',
    ],
    finish: [
      'Add chicken and cover. Simmer for 14 minutes or until every piece reaches 74°C inside.',
      'चिकन डालकर ढकें। 14 मिनट या सभी टुकड़ों में 74°C होने तक पकाएँ।',
      'মুরগি দিয়ে ঢাকুন। 14 মিনিট বা প্রতিটি টুকরোর ভিতরে 74°C হওয়া পর্যন্ত ফুটিয়ে নিন।',
    ],
  },
  fish: {
    qty: 260,
    cal: 534,
    protein: 53,
    minutes: 10,
    styles: [6, 1, 3],
    best: ['tomato', 'spinach', 'onion'],
    images: ['fish', 'salmon', 'salmon'],
    prep: [
      'Pat the salmon dry. Divide into equal portions and keep chilled.',
      'सैल्मन सुखाएँ और बराबर हिस्से करके ठंडा रखें।',
      'স্যামন মুছে সমান ভাগ করে ঠান্ডায় রাখুন।',
    ],
    finish: [
      'Lay the salmon on top. Cover and simmer about 10 minutes, until the center reaches 63°C.',
      'सैल्मन ऊपर रखें। ढककर लगभग 10 मिनट पकाएँ, बीच में 63°C होना चाहिए।',
      'উপরে স্যামন রেখে ঢেকে প্রায় 10 মিনিট ফোটান। ভিতরে 63°C হওয়া চাই।',
    ],
  },
  boiled: {
    qty: 4,
    cal: 312,
    protein: 25,
    minutes: 4,
    styles: [5, 2, 4],
    best: ['tomato', 'onion', 'peas'],
    images: ['eggs', 'eggs', 'eggs'],
    prep: [
      'Peel the cooked eggs and halve them lengthwise.',
      'उबले अंडे छीलकर लंबाई में दो हिस्से करें।',
      'সেদ্ধ ডিম ছাড়িয়ে লম্বালম্বি দু ভাগ করুন।',
    ],
    finish: [
      'Set the eggs cut side down in the pan. Cover and heat gently for 4 minutes.',
      'अंडों का कटा हिस्सा नीचे रखकर ढकें और 4 मिनट गर्म करें।',
      'ডিম কাটা দিক নিচে রেখে ঢেকে 4 মিনিট গরম করুন।',
    ],
  },
};
export const isVeg = (main: Main) => !['chicken', 'fish', 'boiled'].includes(main);
export const defaultChoice: Choice = {
  main: 'paneer',
  veg: ['spinach'],
  style: 'best',
  heat: 'medium',
  serves: 2,
};
export const styleList: Style[] = ['curry', 'skillet', 'rice'];
const names: Record<Main, Words> = {
  paneer: foods.paneer,
  tofu: ['Tofu', 'टोफू', 'টোফু'],
  potato: foods.potato,
  fish: ['Salmon', 'सैल्मन', 'স্যামন'],
  chickpeas: ['Chickpea', 'चना', 'ছোলা'],
  boiled: ['Egg', 'अंडा', 'ডিম'],
  chicken: ['Chicken', 'चिकन', 'চিকেন'],
};
const aliases: Record<Main | Vegetable, string[]> = {
  paneer: ['paneer', 'panir', 'cottage cheese'],
  chickpeas: ['chana', 'channa', 'chole', 'chickpea', 'garbanzo', 'चना', 'छोले', 'ছোলা'],
  tofu: ['tofu', 'bean curd'],
  potato: ['potato', 'aloo', 'alu'],
  chicken: ['chicken', 'murgh', 'मुर्ग', 'चिकन', 'মুরগি', 'চিকেন'],
  boiled: ['egg', 'anda', 'अंड', 'ডিম'],
  fish: ['fish', 'salmon', 'mach', 'मछली', 'মাছ', 'স্যামন'],
  spinach: ['palak', 'পালং', 'শাক'],
  peas: ['pea', 'matar', 'মটর'],
  capsicum: ['capsicum', 'bell pepper', 'red pepper', 'green pepper'],
  carrot: ['carrot'],
  tomato: ['tomato', 'tamatar'],
  onion: ['onion', 'pyaaz', 'प्याज', 'পেঁয়াজ'],
  mushroom: ['mushroom', 'मशरूम', 'মাশরুম'],
  cauliflower: ['gobi', 'cauliflower'],
  eggplant: ['eggplant', 'brinjal', 'aubergine', 'egg plant'],
};
const contains = (text: string, keys: string[]) =>
  keys.some((k) =>
    /^[a-z ]+$/i.test(k)
      ? new RegExp(`\\b${k}(?:s|es)?\\b`, 'i').test(text)
      : text.includes(k.toLowerCase().normalize('NFC')),
  );
const hasFood = (text: string, key: Main | Vegetable) => contains(text, [...foods[key], ...aliases[key]]);
const styleFrom = (s: string): Choice['style'] =>
  contains(s, [
    'rice',
    'biryani',
    'pulao',
    'risotto',
    'चावल',
    'बिरयानी',
    'भात',
    'ভাত',
    'বিরিয়ানি',
    'চাল',
    'পোলাও',
  ])
    ? 'rice'
    : contains(s, ['curry', 'masala', 'gravy', 'soup', 'stew', 'करी', 'मसाला', 'ঝোল', 'কারি'])
      ? 'curry'
      : contains(s, ['dry', 'saute', 'sauté', 'fry', 'grill', 'सूखी', 'শুকনো', 'কষা'])
        ? 'skillet'
        : 'best';
export function parseIdea(text: string, prev: Choice): Choice | null {
  const raw = text
    .toLowerCase()
    .normalize('NFC')
    .replace(/egg\s+plants?/g, 'eggplant');
  const txt = raw.replace(/\b(no|without|skip|avoid)\s+([a-z]+)(?:\s+(?:or|and)\s+[a-z]+)?/g, ' ');
  const noAlliums =
    prev.noAlliums ||
    /\b(no|without|skip|avoid) (garlic|onions?)|बिना (प्याज|प्याज़|लहसुन)|রসুন ছাড়া|পেঁয়াজ ছাড়া|jain/.test(
      raw,
    );
  const vegan = contains(txt, ['vegan', 'plant based', 'वीगन', 'ভেগান']);
  const meat =
    contains(txt, ['non veg', 'non-veg', 'nonveg', 'non vegetarian', 'मांसाहारी', 'আমিষ']) &&
    !txt.includes('নিরামিষ');
  const vegetarian =
    vegan ||
    (noAlliums && txt.includes('jain')) ||
    (!meat && contains(txt, ['veg', 'vegetarian', 'meatless', 'शाकाहारी', 'নিরামিষ']));
  const matches = (key: Main | Vegetable) => hasFood(txt, key);
  const excluded = (key: Main) =>
    (vegetarian && !isVeg(key)) || (vegan && key === 'paneer') || (!matches(key) && hasFood(raw, key));
  const found = mains
    .filter((m) => !excluded(m) && matches(m))
    .sort((a, b) => Number(a === 'potato') - Number(b === 'potato'));
  const first = found[0] as Main | undefined;
  const fallback = meat ? 'chicken' : vegan ? 'tofu' : excluded(prev.main) ? 'chickpeas' : prev.main;
  const main = first || fallback;
  const veg = veggies.filter((k) => k !== main && (!noAlliums || k !== 'onion') && matches(k)).slice(0, 3);
  const style = styleFrom(txt);
  const heat = contains(raw, [
    'mild',
    'less spice',
    'not spicy',
    'no chili',
    'हल्का',
    'कम तीखा',
    'হালকা',
    'কম ঝাল',
  ])
    ? 'mild'
    : contains(txt, ['spicy', 'hot', 'तीख', 'ঝাল'])
      ? 'hot'
      : null;
  const requested = raw.match(
    /(?:for|serves?|servings?)\s*(10|[1-9])\b|\b(10|[1-9])\s*(?:servings?|people|लोग|জন)/,
  );
  if (!first && !veg.length && style === 'best' && !heat && !meat && !vegetarian && !requested) return null;
  return {
    main,
    veg,
    style: style === 'best' ? prev.style : style,
    heat: heat || prev.heat,
    serves: requested ? Number(requested[1] || requested[2]) : prev.serves,
    noAlliums,
  };
}
// Pull real recipes for the selected main, but use only allow-listed produce and
// techniques. Remote directions, quantities and added fats never enter a plan.
export async function getInspiration(previous: Choice): Promise<Choice> {
  const abort = new AbortController();
  const stop = setTimeout(() => abort.abort(), 9000);
  const key = previous.main;
  const terms: Record<Main, string> = {
    paneer: 'paneer',
    chickpeas: 'chickpea',
    tofu: 'tofu',
    potato: 'potato',
    chicken: 'chicken',
    fish: 'salmon',
    boiled: 'egg',
  };
  try {
    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${terms[key]}`, {
      signal: abort.signal,
    });
    if (!response.ok) throw Error('Unreachable');
    const meals: Record<string, string>[] = (await response.json()).meals || [];
    const choices: Choice[] = [];
    for (const meal of meals) {
      if (typeof meal.strMeal !== 'string') continue;
      const ingredients = Array.from({ length: 20 }, (_, n) => meal['strIngredient' + (n + 1)])
        .filter(
          (n) =>
            typeof n === 'string' && !/\boil|butter|fat|ghee|margarine|lard|shortening|mayonnaise/i.test(n),
        )
        .join(' ')
        .toLowerCase()
        .replace(/egg\s+plants?/g, 'eggplant');
      if (!hasFood(ingredients, key)) continue;
      if (
        isVeg(key) &&
        /egg[s ]|beef|lamb|pork|chicken|bacon|sausage|fish|prawn|chorizo|squid|oyster|tuna|salmon/.test(
          ingredients,
        )
      )
        continue;
      const selected = veggies
        .filter((v) => v !== key && hasFood(ingredients, v) && (!previous.noAlliums || v !== 'onion'))
        .slice(0, 3);
      if (!selected.length && choices.length) continue;
      const style = styleFrom(
        meal.strMeal.toLowerCase() + ' ' + ingredients.replace(/rice (noodles|vinegar)/g, ''),
      );
      choices.push({ ...previous, source: meal.strMeal.trim().slice(0, 70), veg: selected, style });
    }
    if (!choices.length) throw Error('No match');
    const highest = Math.max(...choices.map((i) => i.veg.length));
    const options = choices.filter(
      (i) => i.veg.length >= Math.min(1, highest) && i.source !== previous.source,
    );
    return options.length
      ? options[Math.floor(Math.random() * options.length)]
      : choices.find((i) => i.veg.length === highest)!;
  } finally {
    clearTimeout(stop);
  }
}
const vegKcal: Record<Vegetable, number> = {
  spinach: 23,
  peas: 81,
  capsicum: 27,
  carrot: 41,
  mushroom: 22,
  onion: 40,
  tomato: 18,
  cauliflower: 25,
  potato: 77,
  eggplant: 25,
};
const blendNames: Words[] = [
  ['Golden', 'सुनहरा', 'হলদি'],
  ['Pepper', 'पेपर', 'গোলমরিচ'],
  ['Mustard', 'सरसों', 'সর্ষে'],
];
const methodName: Record<Style, Words> = {
  curry: ['Curry', 'करी', 'কারি'],
  skillet: ['Sauté', 'मसाला', 'কষা'],
  rice: ['Rice Bowl', 'राइस बाउल', 'রাইস বোল'],
};
// Score feasible moisture/technique combinations for this protein and the selected vegetables.
export function planOf(conf: Choice) {
  const { main } = conf;
  const rule = rules[main];
  const compatible = (v: Vegetable) => v !== main && (!conf.noAlliums || v !== 'onion');
  const selection = conf.veg.filter(compatible);
  const veg = selection.length ? selection : rule.best.filter(compatible).slice(0, 2);
  const waterRich = veg.filter((v) => ['spinach', 'tomato', 'mushroom'].includes(v)).length;
  const scores = rule.styles.map(
    (s, i) =>
      s +
      (i === 0 ? waterRich * 2 : 0) +
      (i === 1 && veg.includes('capsicum') ? 3 : 0) +
      (i === 2 && veg.includes('peas') && veg.includes('carrot') ? 5 : 0),
  );
  const st = conf.style === 'best' ? styleList[scores.indexOf(Math.max(...scores))] : conf.style;
  const prepTime: 4 | 7 | 12 = veg.includes('potato')
    ? 12
    : veg.some((v) => ['cauliflower', 'carrot', 'eggplant'].includes(v))
      ? 7
      : 4;
  return { st, veg, waterRich, prepTime } as const;
}
export function generate(conf: Creation): Recipe {
  const { main, heat } = conf;
  const rule = rules[main];
  const { st, veg, waterRich, prepTime } = planOf(conf);
  const bowl = st === 'rice',
    gravy = st === 'curry';
  const blend =
    main === 'fish' || (main === 'potato' && gravy) ? 2 : st === 'skillet' || main === 'tofu' ? 1 : 0;
  const flavor: Food = (['garam', 'pepper', 'mustard'] as const)[blend];
  const liquid = Math.max(70, (gravy ? 275 : 125) - waterRich * 30 + (main === 'potato' ? 45 : 0));
  const items: Item[] = [
    [main, rule.qty, main === 'boiled' ? undefined : 'g'],
    ...veg.map((v): Item => [v, 100, 'g']),
    ['seeds', 0.5, 'tsp'],
    ['ginger', 1, 'tsp'],
    ['garlic', 1, 'tsp'],
    ['turmeric', 0.25, 'tsp'],
    [flavor, blend === 1 ? 0.5 : 1, 'tsp'],
    ['salt', 0.5, 'tsp'],
    ['water', liquid, 'ml'],
    ['lemon', 1, 'tbsp'],
  ];
  if (conf.noAlliums)
    items.splice(
      items.findIndex((x) => x[0] === 'garlic'),
      1,
    );
  if (heat !== 'mild') items.push(['chili', heat === 'hot' ? 1 : 0.25, 'tsp']);
  if (bowl) items.push(['cookedRice', 250, 'g']);
  const styles = methodName[st];
  const base = names[main];
  const paired: Partial<Record<Vegetable, Words>> = {
    spinach: foods.spinach,
    tomato: foods.tomato,
    peas: ['Pea', 'मटर', 'মটর'],
    capsicum: ['Pepper', 'शिमला मिर्च', 'ক্যাপসিকাম'],
    mushroom: ['Mushroom', 'मशरूम', 'মাশরুম'],
    cauliflower: foods.cauliflower,
    potato: foods.potato,
    eggplant: foods.eggplant,
    carrot: foods.carrot,
  };
  const spice = blend === 2 ? blendNames[blend] : paired[veg[0]] || blendNames[blend];
  const english =
    main === 'paneer' && veg[0] === 'peas'
      ? `Matar Paneer ${styles[0]}`
      : veg[0] === 'potato' && main !== 'fish'
        ? `${base[0]} & Potato ${styles[0]}`
        : `${spice[0]} ${base[0]} ${styles[0]}`;
  const title: Words = [
    english,
    `${spice[1]} ${base[1]} ${styles[1]}`,
    `${spice[2]} ${base[2]} ${styles[2]}`,
  ];
  const vegNames = (n: 0 | 1 | 2) => veg.map((v) => foods[v][n].toLowerCase()).join(', ');
  const wet: Words = gravy
    ? [
        'Pour in the remaining water. Crush some of the softened vegetables into the gravy.',
        'बचा पानी डालें। कुछ नरम सब्ज़ियाँ मसलकर ग्रेवी में मिलाएँ।',
        'বাকি জল ঢালুন। নরম সবজি একটু চটকে ঝোলে মেশান।',
      ]
    : [
        'Add the remaining water a spoonful at a time to keep the pan moist.',
        'पैन में नमी रखने के लिए बचा पानी एक-एक चम्मच डालें।',
        'প্যান ভিজে রাখতে বাকি জল এক চামচ করে দিন।',
      ];
  const both = (x: Words, y: Words): Words => [x[0] + '|' + y[0], x[1] + '|' + y[1], x[2] + '|' + y[2]];
  const steps: Words[] = [
    both(
      [
        `Wash and finely chop: ${vegNames(0)}.`,
        `धोएँ और बारीक काटें: ${vegNames(1)}।`,
        `ধুয়ে ছোট করে কাটুন: ${vegNames(2)}।`,
      ],
      rule.prep,
    ),
    both(
      [
        'Dry-toast cumin seeds in a wide pan over low heat for 30 seconds.',
        'चौड़े पैन में धीमी आँच पर जीरा 30 सेकंड सूखा भूनें।',
        'চওড়া প্যানে কম আঁচে জিরে 30 সেকেন্ড শুকনো ভাজুন।',
      ],
      conf.noAlliums
        ? [
            'Add a splash of water, then stir in ginger for 1 minute.',
            'थोड़ा पानी डालकर अदरक 1 मिनट चलाएँ।',
            'অল্প জল দিয়ে আদা 1 মিনিট নাড়ুন।',
          ]
        : [
            'Add a splash of water, then stir in ginger and garlic for 1 minute.',
            'थोड़ा पानी डालकर अदरक और लहसुन 1 मिनट चलाएँ।',
            'অল্প জল দিয়ে আদা ও রসুন 1 মিনিট নাড়ুন।',
          ],
    ),
    [
      `Mix the ground seasonings and salt with a splash of water.|Stir in the vegetables, cover and steam for ${prepTime} minutes on medium-low heat.`,
      `पिसे मसाले और नमक थोड़े पानी में घोलें।|सब्ज़ियाँ मिला कर ढकें और मध्यम-धीमी आँच पर ${prepTime} मिनट भाप में पकाएँ।`,
      `অল্প জলে গুঁড়ো মশলা ও লবণ গুলে সবজি মেশান।|ঢেকে মাঝারি কম আঁচে ${prepTime} মিনিট ভাপে রান্না করুন।`,
    ],
    both(wet, rule.finish),
    bowl
      ? [
          'Heat freshly cooked rice until steaming hot.|Spoon the pan mixture over the rice and finish with lemon.',
          'ताज़ा पके चावल अच्छी तरह गर्म करें।|ऊपर पैन का मिश्रण डालें और नींबू निचोड़ें।',
          'সদ্য রান্না করা ভাত ভালো করে গরম করুন।|উপরে প্যানের পদটি দিয়ে লেবুর রস দিন।',
        ]
      : gravy
        ? [
            'Uncover and simmer for 2 minutes to thicken.|Add lemon juice off the heat.',
            'ढक्कन हटाकर 2 मिनट ग्रेवी गाढ़ी करें।|आँच बंद करके नींबू का रस डालें।',
            'ঢাকনা খুলে 2 মিনিট ফুটিয়ে ঘন করুন।|নামিয়ে লেবুর রস দিন।',
          ]
        : [
            'Let any extra moisture evaporate over medium heat, stirring gently.|Finish with lemon juice.',
            'मध्यम आँच पर हल्के से चलाकर बचा पानी सुखाएँ।|नींबू का रस डालें।',
            'মাঝারি আঁচে আলতো করে নেড়ে বাড়তি জল শুকিয়ে|লেবুর রস দিন।',
          ],
  ];
  const kcal = Math.round((rule.cal + veg.reduce((s, v) => s + vegKcal[v], 0) + (bowl ? 325 : 0) + 32) / 2);
  const image =
    main === 'paneer' && gravy && !veg.includes('spinach') ? 'fresh' : rule.images[styleList.indexOf(st)];
  return {
    id: conf.id,
    photo: image,
    title,
    steps,
    items,
    kcal,
    protein: Math.round(rule.protein / 2) + (bowl ? 5 : 2),
    minutes: Math.ceil((10 + prepTime + rule.minutes + (gravy ? 2 : 0)) / 5) * 5,
    level: 0,
    meal: gravy ? 'dinner' : 'lunch',
    veg: isVeg(main),
    timers: [0, 60, prepTime * 60, rule.minutes * 60, gravy ? 120 : 0],
    tip: waterRich
      ? [
          'These vegetables release water as they cook. Add liquid gradually so you can control the consistency.',
          'इन सब्ज़ियों से पानी निकलता है। गाढ़ापन नियंत्रित रखने के लिए थोड़ा-थोड़ा पानी डालें।',
          'এই সবজি রান্নায় জল ছাড়ে। ঘনত্ব বুঝে অল্প অল্প জল দিন।',
        ]
      : [
          'Use a heavy pan and loosen the browned bits with water instead of oil. Never let the spices scorch.',
          'भारी पैन लें और चिपका मसाला तेल के बजाय पानी से छुड़ाएँ। मसाला जलने न दें।',
          'ভারি প্যান নিন। আটকে থাকা মশলা তেলের বদলে জল দিয়ে তুলুন, পোড়াবেন না।',
        ],
    config: conf,
  };
}
