import { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { mains, photo, Recipe } from '../lib/food';
import { useKitchen, useLayout, useNav } from '../lib/kitchen';
import { Words } from '../lib/strings';
import { Button, Icon, Photo, row, Sheet, T, Tap } from './ui';

// Each 4 x 4 sheet contains selected frames from the video lessons. For a
// personalized dish the preparation and cooking tiles depend on the main.
const sheets = [
  require('../assets/images/frames0.jpg'),
  require('../assets/images/frames1.jpg'),
  require('../assets/images/frames2.jpg'),
  require('../assets/images/frames3.jpg'),
  require('../assets/images/frames4.jpg'),
];
const order = [
  'tikka',
  'chicken',
  'rice',
  'bowl',
  'fish',
  'chana',
  'masala',
  'palak',
  'idli',
  'eggs',
  'oats',
  'salmon',
  'dal',
  'poha',
  'lassi',
  'pilaf',
];
export function StepPicture({
  r,
  step,
  width,
  height,
  rounded = 20,
}: {
  r: Recipe;
  step: number;
  width: number;
  height: number;
  rounded?: number;
}) {
  const { c } = useKitchen();
  if (step >= 4) return <Photo source={photo[r.photo]} style={{ width, height, borderRadius: rounded }} />;
  const position = order.indexOf(r.id);
  const main = r.config ? mains.indexOf(r.config.main) : 0;
  const sheet = r.config ? 4 : Math.floor(position / 4);
  const index = r.config ? [main, 7, 8, main + 9][step] : (position % 4) * 4 + step;
  const cellW = Math.ceil(Math.max(width, (height * 16) / 9)) + 2,
    cellH = (cellW * 9) / 16;
  return (
    <View style={{ width, height, borderRadius: rounded, overflow: 'hidden', backgroundColor: c.soft }}>
      <Image
        source={sheets[sheet]}
        contentFit="fill"
        style={{
          position: 'absolute',
          width: cellW * 4,
          height: cellH * 4,
          left: (width - cellW) / 2 - (index % 4) * cellW,
          top: (height - cellH) / 2 - Math.floor(index / 4) * cellH,
        }}
      />
    </View>
  );
}

type Lesson = { title: Words; subtitle: Words; body: Words; example: string; step: number };
const techniques: Lesson[] = [
  {
    title: ['Water sauté', 'पानी में भूनना', 'জলে কষানো'],
    subtitle: ['Brown onions without oil', 'बिना तेल प्याज़ भूनें', 'তেল ছাড়াই পেঁয়াজ ভাজুন'],
    example: 'masala',
    step: 1,
    body: [
      'Set a heavy pan over medium heat. Add finely sliced onions and a tablespoon of water. Keep stirring as the water evaporates. When golden bits start sticking, add just enough water to loosen them and scrape them back into the onions. Repeat until soft and golden.',
      'मोटे तले का पैन मध्यम आँच पर रखें। बारीक कटा प्याज़ और एक बड़ा चम्मच पानी डालें। पानी सूखने तक चलाते रहें। सुनहरे टुकड़े चिपकने लगें तो थोड़ा पानी डालकर उन्हें खुरचकर प्याज़ में मिलाएँ। प्याज़ नरम और सुनहरा होने तक दोहराएँ।',
      'মাঝারি আঁচে ভারী প্যানে পেঁয়াজ কুচি আর এক টেবিল চামচ জল দিন। জল শুকিয়ে আসা পর্যন্ত নাড়ুন। সোনালি হয়ে তলায় লাগতে শুরু করলে সামান্য জল ছিটিয়ে খুন্তি দিয়ে তুলে পেঁয়াজে মেশান। নরম ও সোনালি হওয়া পর্যন্ত একইভাবে কষান।',
    ],
  },
  {
    title: ['Dry toasting', 'सूखा भूनना', 'শুকনো ভাজা'],
    subtitle: [
      'Bring out the aroma of whole spices',
      'साबुत मसालों की खुशबू बढ़ाएँ',
      'গোটা মশলার গন্ধ বাড়ান',
    ],
    example: 'chana',
    step: 1,
    body: [
      'Place cumin seeds in a dry heavy pan over low heat. Keep them moving for about 30 seconds. As soon as they smell fragrant, take the pan off the heat. Crush the toasted seeds or add your next ingredients right away to prevent burning.',
      'सूखे मोटे पैन में धीमी आँच पर जीरा डालें। करीब 30 सेकंड चलाते रहें। खुशबू आते ही पैन आँच से उतारें। भुना जीरा कूट लें या जलने से बचाने के लिए अगली सामग्री तुरंत डालें।',
      'ভারী শুকনো প্যানে কম আঁচে জিরে দিন। প্রায় 30 সেকেন্ড নাড়ুন। গন্ধ বেরোলেই প্যান নামিয়ে নিন। ভাজা জিরে গুঁড়ো করুন বা পুড়ে যাওয়া আটকাতে পরের উপকরণ সঙ্গে সঙ্গে দিন।',
    ],
  },
  {
    title: ['Parchment roasting', 'पेपर पर रोस्ट करना', 'কাগজে রোস্ট'],
    subtitle: [
      'Get golden edges without greasing',
      'बिना चिकनाई के सुनहरे किनारे',
      'তেল না মেখে সোনালি রং আনুন',
    ],
    example: 'tikka',
    step: 3,
    body: [
      'Line a tray with baking parchment rated for the oven temperature, not wax paper. Pat the food dry and coat it lightly in seasoned yogurt or lemon juice. Leave a little space between pieces and turn halfway through cooking. Crowding the tray traps steam instead of browning the edges.',
      'ओवन के तापमान के लिए उपयुक्त बेकिंग पेपर बिछाएँ, वैक्स पेपर नहीं। सामग्री सुखाकर मसाले वाला दही या नींबू का रस हल्का लगाएँ। टुकड़ों में थोड़ी जगह रखें और बीच में पलटें। ट्रे भरने पर भाप फँसती है और किनारे सुनहरे नहीं होते।',
      'ওভেনের তাপমাত্রার উপযোগী বেকিং পার্চমেন্ট পাতুন, মোম কাগজ নয়। উপকরণ মুছে মশলা মেশানো দই বা লেবুর রস পাতলা করে মাখান। ফাঁক রেখে সাজিয়ে মাঝপথে উল্টে দিন। গাদাগাদি হলে ভাপ আটকে ধারগুলো সোনালি হয় না।',
    ],
  },
];
export function Techniques() {
  const { recipe, c, l, t, say } = useKitchen();
  const nav = useNav();
  const { width, wide } = useLayout();
  const [active, show] = useState<Lesson | null>(null);
  const lesson = active ? recipe(active.example) : null;
  const sheetWidth = Math.min(width, 590) - 46;
  return (
    <View style={{ gap: 17, marginTop: 30 }}>
      <T color={c.title} weight="serif" size={23}>
        {say('Oil-free basics', 'बिना तेल की तकनीकें', 'তেল ছাড়া রান্নার কৌশল')}
      </T>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 14 }}>
        {techniques.map((a) => (
          <Tap
            key={a.example}
            label={a.title[l]}
            onPress={() => show(a)}
            style={[
              row,
              {
                gap: 12,
                flex: wide ? 1 : undefined,
                borderWidth: 1,
                borderColor: c.line,
                backgroundColor: c.surface,
                borderRadius: 18,
                padding: 11,
              },
            ]}
          >
            <StepPicture r={recipe(a.example)} step={a.step} width={74} height={61} rounded={12} />
            <View style={{ flex: 1, gap: 5 }}>
              <T size={15.5} weight="bold">
                {a.title[l]}
              </T>
              <T size={13} color={c.muted}>
                {a.subtitle[l]}
              </T>
            </View>
            <Icon name="chevron-forward" size={17} color={c.muted} />
          </Tap>
        ))}
      </View>
      {active && lesson && (
        <Sheet open title={active.title[l]} onClose={() => show(null)}>
          <View style={{ gap: 17 }}>
            <StepPicture
              r={lesson}
              step={active.step}
              width={sheetWidth}
              height={Math.min(215, sheetWidth * 0.54)}
            />
            <T size={16} color={c.sub} style={{ lineHeight: 25 }}>
              {active.body[l]}
            </T>
            <Button
              icon="play-circle-outline"
              label={`${t('watch')} · ${lesson.title[l]}`}
              onPress={() => {
                show(null);
                nav.navigate('Lesson', { id: lesson.id });
              }}
            />
          </View>
        </Sheet>
      )}
    </View>
  );
}
