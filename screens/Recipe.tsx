import { useEffect, useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { RootScreens, haptic, useKitchen, useLayout } from '../lib/kitchen';
import { foods, Item, photo, qty, Recipe } from '../lib/food';
import { textStep } from '../lib/recipes';
import { clock } from '../lib/strings';
import {
  between,
  Bookmark,
  Button,
  center,
  Check,
  CircleButton,
  DietMark,
  Empty,
  fill,
  Header,
  Icon,
  LangButton,
  Photo,
  row,
  Screen,
  SelectRow,
  Sheet,
  Stepper,
  T,
  Tap,
  tf,
  clearOutline,
} from '../components/ui';
import { Metadata } from '../components/cards';
import { StepPicture } from '../components/Techniques';

function Tip({ r }: { r: Recipe }) {
  const { c, l, t } = useKitchen();
  return (
    <View style={{ borderRadius: 17, backgroundColor: c.tint, padding: 17, gap: 7 }}>
      <View style={[row, { gap: 7 }]}>
        <Icon name="leaf" size={18} color={c.accent} />
        <T color={c.accent} weight="bold">
          {t('tip')}
        </T>
      </View>
      <T color={c.sub} size={14} style={{ lineHeight: 22 }}>
        {r.tip[l]}
      </T>
    </View>
  );
}
function Ingredient({
  it,
  serves,
  checked,
  onPress,
}: {
  it: Item;
  serves: number;
  checked?: boolean;
  onPress?: () => void;
}) {
  const { l, c } = useKitchen();
  const [key, n, unit] = it;
  const content = (
    <View style={[row, { gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line }]}>
      {onPress && <Check on={!!checked} />}
      <T
        weight="medium"
        color={checked ? c.muted : c.text}
        style={{ flex: 1, textDecorationLine: checked ? 'line-through' : 'none' }}
      >
        {foods[key][l]}
      </T>
      <T size={14} weight="semi" color={c.sub}>
        {qty((n * serves) / 2, unit, l)}
      </T>
    </View>
  );
  return onPress ? (
    <Tap accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={onPress}>
      {content}
    </Tap>
  ) : (
    content
  );
}
export function Details({ route, navigation: nav }: NativeStackScreenProps<RootScreens, 'Details'>) {
  const { c, l, data, update, t, recipe, toast, say } = useKitchen();
  const { edge, w, width } = useLayout(true);
  const insets = useSafeAreaInsets();
  const r = recipe(route.params.id);
  const [mode, setMode] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const [added, setAdded] = useState('');
  const servings = data.portions[r.id] || r.config?.serves || 2;
  const token = servings + '-' + checked.join(',');
  const [deleting, askDelete] = useState(false);
  const deleteLabel = say('Delete recipe', 'रेसिपी हटाएँ', 'রেসিপি মুছুন');
  function removeCustom() {
    if (!r.config && !r.isAi) return;
    askDelete(false);
    nav.goBack();
    update((prev) => {
      const portions = { ...prev.portions };
      delete portions[r.id];
      return {
        custom: prev.custom.filter((x) => x.id !== r.id),
        aiRecipes: (prev.aiRecipes || []).filter((x) => x.id !== r.id),
        saved: prev.saved.filter((id) => id !== r.id),
        portions,
      };
    });
    toast(say('Recipe deleted', 'रेसिपी हटा दी गई', 'রেসিপি মুছে ফেলা হয়েছে'));
  }
  function cart() {
    const list = [...data.shopping];
    if (r.customItems?.length) {
      r.customItems
        .filter((ci) => !checked.includes(ci.name[0]))
        .forEach((ci) => {
          const key = 'ai-' + ci.name[0].toLowerCase().replace(/\s+/g, '-') + '-' + (ci.unit || 'each');
          const i = list.findIndex((x) => x.key === key);
          const amount = Math.round(((ci.qty * servings) / 2) * 100) / 100;
          const label = ci.unit ? `${ci.name[l]} (${amount} ${ci.unit})` : `${ci.name[l]} (${amount})`;
          if (i === -1) list.push({ key, label, done: false });
        });
    } else {
      const items = r.items.filter(([key]) => !checked.includes(key));
      items.forEach(([food, n, unit]) => {
        const key = food + '-' + (unit || 'each');
        const i = list.findIndex((x) => x.key === key);
        const amount = (n * servings) / 2;
        if (i === -1) list.push({ key, food, amount, unit, done: false });
        else list[i] = { ...list[i], amount: (list[i].amount || 0) + amount, done: false };
      });
    }
    haptic();
    update({ shopping: list });
    toast(t('added'));
    setAdded(token);
  }
  const start = (step = 0) => nav.navigate('Cooking', { id: r.id, serves: servings, step });
  const heroWidth = width > 745 ? w : width;
  const header = (
    <View>
      <View
        style={{
          width: heroWidth,
          marginLeft: width > 745 ? 0 : -edge,
          height: Math.min(360, Math.max(245, heroWidth * 0.68)),
          borderBottomRightRadius: 27,
          borderBottomLeftRadius: 27,
          overflow: 'hidden',
        }}
      >
        <Photo source={photo[r.photo]} style={fill} shade />
        <View style={[between, { marginHorizontal: 18, marginTop: 16 }]}>
          <CircleButton icon="chevron-back" label={t('back')} onPress={nav.goBack} tint="#14261b" bg="#fff" />
          <View style={[row, { gap: 10 }]}>
            <LangButton />
            <Bookmark id={r.id} size={40} />
          </View>
        </View>
        {!!(r.movie || r.config) ? (
          <Tap
            label={t('watch')}
            onPress={() => nav.navigate('Lesson', { id: r.id, fromDetails: true })}
            style={[
              row,
              {
                position: 'absolute',
                bottom: 19,
                right: 19,
                gap: 6,
                paddingHorizontal: 15,
                height: 42,
                backgroundColor: '#fff',
                borderRadius: 22,
              },
            ]}
          >
            <Icon name="play" color="#175d40" size={19} />
            <T weight="bold" size={14} color="#175d40">
              {t('watch')}
            </T>
          </Tap>
        ) : (
          <View
            style={[
              row,
              {
                position: 'absolute',
                bottom: 19,
                right: 19,
                gap: 6,
                paddingHorizontal: 14,
                height: 38,
                backgroundColor: 'rgba(20, 40, 29, 0.82)',
                borderRadius: 20,
              },
            ]}
          >
            <Icon name="sparkles" color="#fde68a" size={15} />
            <T weight="bold" size={12.5} color="#fff">
              {say('Chef Curated', 'शेफ़ विशेष', 'শেফ স্পেশাল')}
            </T>
          </View>
        )}
        {(r.config || r.isAi) && (
          <View
            style={[
              row,
              {
                position: 'absolute',
                bottom: 20,
                left: 18,
                backgroundColor: c.green,
                borderRadius: 22,
                paddingHorizontal: 14,
                paddingVertical: 8,
                gap: 6,
              },
            ]}
          >
            <Icon name="sparkles" size={17} color="#fff" />
            <T color="#fff" weight="semi" size={14}>
              {r.aiProvider || t('chef')}
            </T>
          </View>
        )}
      </View>
      <View style={{ gap: 10, marginTop: 20 }}>
        <View style={[row, { gap: 8 }]}>
          <DietMark veg={r.veg} size={16} />
          <T size={13} weight="semi" color={c.sub}>
            {t(r.veg ? 'veg' : 'non')}
          </T>
          <View style={{ height: 13, width: 1, backgroundColor: c.line, marginHorizontal: 3 }} />
          <Icon name="leaf" size={16} color={c.accent} />
          <T size={13} weight="bold" color={c.accent}>
            {t('oilFree')}
          </T>
        </View>
        <T size={28} weight="serif" color={c.title}>
          {r.title[l]}
        </T>
        <View style={[row, { gap: 14, flexWrap: 'wrap' }]}>
          <Metadata r={r} />
          <View style={[row, { gap: 5 }]}>
            <Icon name="bar-chart-outline" size={15} color={c.muted} />
            <T size={13} color={c.muted} weight="medium">
              {t(r.level ? 'moderate' : 'easy')}
            </T>
          </View>
        </View>
        {/* Nutrition & Oil-Free Impact Card */}
        {(() => {
          const carbs = r.carbs ?? Math.round((r.kcal * 0.55) / 4);
          const fiber = r.fiber ?? Math.max(3, Math.round(r.kcal / 45));
          const oilMl = r.oilSavedMl ?? 18;
          const rating = data.ratings?.[r.id] || 0;
          return (
            <View
              style={{
                marginTop: 6,
                borderRadius: 18,
                backgroundColor: c.surface,
                borderWidth: 1,
                borderColor: c.line,
                padding: 15,
                gap: 12,
              }}
            >
              <View style={between}>
                <T size={13} weight="bold" color={c.title}>
                  {t('nutrition')}
                </T>
                <View style={[row, { gap: 4 }]}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Tap
                      key={star}
                      onPress={() => {
                        haptic();
                        update({ ratings: { ...(data.ratings || {}), [r.id]: star } });
                      }}
                      hitSlop={4}
                    >
                      <Icon
                        name={star <= rating ? 'star' : 'star-outline'}
                        size={17}
                        color={star <= rating ? '#f59e0b' : c.muted}
                      />
                    </Tap>
                  ))}
                </View>
              </View>
              <View style={[row, { justifyContent: 'space-between', gap: 10 }]}>
                <View style={{ flex: 1, gap: 4 }}>
                  <T size={16} weight="bold" color={c.accent}>
                    {r.protein}g
                  </T>
                  <T size={11.5} color={c.muted}>
                    {t('proteinLabel')}
                  </T>
                  <View style={{ height: 4, borderRadius: 2, backgroundColor: c.soft }}>
                    <View style={{ height: 4, borderRadius: 2, backgroundColor: c.accent, width: `${Math.min(100, r.protein * 2.5)}%` }} />
                  </View>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <T size={16} weight="bold" color={c.title}>
                    {carbs}g
                  </T>
                  <T size={11.5} color={c.muted}>
                    {t('carbs')}
                  </T>
                  <View style={{ height: 4, borderRadius: 2, backgroundColor: c.soft }}>
                    <View style={{ height: 4, borderRadius: 2, backgroundColor: c.orange, width: `${Math.min(100, carbs * 1.4)}%` }} />
                  </View>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <T size={16} weight="bold" color={c.title}>
                    {fiber}g
                  </T>
                  <T size={11.5} color={c.muted}>
                    {t('fiber')}
                  </T>
                  <View style={{ height: 4, borderRadius: 2, backgroundColor: c.soft }}>
                    <View style={{ height: 4, borderRadius: 2, backgroundColor: '#10b981', width: `${Math.min(100, fiber * 6)}%` }} />
                  </View>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <T size={16} weight="bold" color={c.orange}>
                    {oilMl}ml
                  </T>
                  <T size={11.5} color={c.muted}>
                    {t('oilSaved')}
                  </T>
                  <View style={{ height: 4, borderRadius: 2, backgroundColor: c.soft }}>
                    <View style={{ height: 4, borderRadius: 2, backgroundColor: c.orange, width: '100%' }} />
                  </View>
                </View>
              </View>
            </View>
          );
        })()}
        {r.isAi && (
          <View
            style={{
              borderRadius: 14,
              backgroundColor: c.tint,
              paddingHorizontal: 13,
              paddingVertical: 10,
              gap: 4,
            }}
          >
            <View style={[row, { gap: 6 }]}>
              <Icon name="sparkles" size={15} color={c.accent} />
              <T size={12.5} weight="bold" color={c.accent}>
                {say('Live AI Generated', 'लाइव AI द्वारा निर्मित', 'লাইভ AI দ্বারা তৈরি')} · {r.aiModel || r.aiProvider}
                {r.aiTokens ? ` · ${r.aiTokens} tokens` : ''}
              </T>
            </View>
            {!!r.aiPrompt && (
              <T size={12} color={c.sub} numberOfLines={2}>
                “{r.aiPrompt}”
              </T>
            )}
          </View>
        )}
        {r.config && (
          <View style={{ gap: 9 }}>
            <View style={between}>
              <T size={14} weight="semi" color={c.accent}>
                {t('heat')} · {t(r.config.heat)}
              </T>
              <Tap
                style={[row, { gap: 5, padding: 5 }]}
                onPress={() =>
                  nav.popTo('Main', { screen: 'Chef', params: { edit: r.id, stamp: Date.now() } })
                }
              >
                <Icon name="options-outline" size={17} color={c.accent} />
                <T color={c.accent} weight="bold" size={14}>
                  {t('customize')}
                </T>
              </Tap>
            </View>
            {!!r.config.source && (
              <T color={c.sub} size={13}>
                TheMealDB · {r.config.source}
              </T>
            )}
            <T color={c.muted} size={12}>
              {say(
                'Photo for inspiration · Saved in My recipes',
                'प्रतीकात्मक तस्वीर · मेरी रेसिपी में सेव',
                'ছবি উদাহরণমাত্র · আমার রেসিপিতে সংরক্ষিত',
              )}
            </T>
          </View>
        )}
      </View>
      <View style={{ marginTop: 18, marginBottom: 13 }}>
        <SelectRow value={mode} options={[t('ingredients'), t('steps')]} onChange={setMode} />
      </View>
      {!mode && (
        <View style={[between, { paddingVertical: 5 }]}>
          <T weight="bold" size={16}>
            {t('servings')}
          </T>
          <Stepper value={servings} onChange={(v) => update({ portions: { ...data.portions, [r.id]: v } })} />
        </View>
      )}
    </View>
  );
  return (
    <Screen>
      <FlatList
        data={Array.from({ length: mode ? r.steps.length : (r.customItems?.length || r.items.length) }, (_, i) => i)}
        keyExtractor={(i) => String(mode) + '-' + i}
        ListHeaderComponent={header}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: edge, paddingBottom: 24 }}
        renderItem={({ item: i }) => {
          if (!mode) {
            if (r.customItems?.length) {
              const ci = r.customItems[i];
              const isChecked = checked.includes(ci.name[0]);
              const scaled = Math.round(((ci.qty * servings) / 2) * 100) / 100;
              return (
                <Tap
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isChecked }}
                  onPress={() =>
                    setChecked(isChecked ? checked.filter((k) => k !== ci.name[0]) : [...checked, ci.name[0]])
                  }
                >
                  <View style={[row, { gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line }]}>
                    <Check on={isChecked} />
                    <T
                      weight="medium"
                      color={isChecked ? c.muted : c.text}
                      style={{ flex: 1, textDecorationLine: isChecked ? 'line-through' : 'none' }}
                    >
                      {ci.name[l]}
                    </T>
                    <T size={14} weight="semi" color={c.sub}>
                      {scaled} {ci.unit}
                    </T>
                  </View>
                </Tap>
              );
            }
            const item = r.items[i],
              isChecked = checked.includes(item[0]);
            return (
              <Ingredient
                it={item}
                serves={servings}
                checked={isChecked}
                onPress={() =>
                  setChecked(isChecked ? checked.filter((k) => k !== item[0]) : [...checked, item[0]])
                }
              />
            );
          }
          return (
            <Tap
              onPress={() => start(i)}
              style={{
                flexDirection: 'row',
                gap: 14,
                paddingVertical: 15,
                borderBottomWidth: 1,
                borderBottomColor: c.line,
              }}
            >
              <View style={[center, { width: 32, height: 32, borderRadius: 12, backgroundColor: c.tint }]}>
                <T weight="bold" color={c.accent}>
                  {i + 1}
                </T>
              </View>
              <View style={{ flex: 1, gap: 10 }}>
                <T size={16} style={{ lineHeight: 25 }}>
                  {textStep(r.steps[i], l)}
                </T>
                {!!r.timers[i] && (
                  <View style={[row, { gap: 5 }]}>
                    <Icon name="timer-outline" color={c.accent} size={17} />
                    <T color={c.accent} weight="semi" size={13}>
                      {clock(r.timers[i])}
                    </T>
                  </View>
                )}
              </View>
            </Tap>
          );
        }}
        ListFooterComponent={
          <View style={{ gap: 20, marginTop: 20 }}>
            {!mode && (
              <Button
                alt
                disabled={checked.length === (r.customItems?.length || r.items.length)}
                label={
                  added === token ? t('viewList') : `${t('addList')} (${(r.customItems?.length || r.items.length) - checked.length})`
                }
                icon={added === token ? 'basket' : 'basket-outline'}
                onPress={added === token ? () => nav.popTo('Main', { screen: 'Groceries' }) : cart}
              />
            )}
            <Tip r={r} />
            {/* Personal Chef Notes */}
            <View
              style={{
                borderRadius: 17,
                backgroundColor: c.surface,
                borderWidth: 1,
                borderColor: c.line,
                padding: 15,
                gap: 8,
              }}
            >
              <View style={[row, { gap: 7 }]}>
                <Icon name="create-outline" size={18} color={c.accent} />
                <T weight="bold" color={c.title}>
                  {t('chefNotes')}
                </T>
              </View>
              <TextInput
                multiline
                value={data.notes?.[r.id] || ''}
                onChangeText={(txt) => update({ notes: { ...(data.notes || {}), [r.id]: txt } })}
                placeholder={t('addNote')}
                placeholderTextColor={c.muted}
                style={[
                  {
                    minHeight: 62,
                    fontFamily: tf(l),
                    fontSize: 14,
                    color: c.text,
                    backgroundColor: c.soft,
                    borderRadius: 12,
                    padding: 11,
                    textAlignVertical: 'top',
                  },
                  clearOutline,
                ]}
              />
            </View>
            {(!!r.config || !!r.isAi) && (
              <Tap
                onPress={() => askDelete(true)}
                label={deleteLabel}
                style={[row, center, { padding: 9, gap: 7 }]}
              >
                <Icon name="trash-outline" size={17} color={c.red} />
                <T size={14} weight="semi" color={c.red}>
                  {deleteLabel}
                </T>
              </Tap>
            )}
          </View>
        }
      />
      {deleting && (
        <Sheet title={deleteLabel} open onClose={() => askDelete(false)}>
          <T size={16} style={{ marginBottom: 20 }}>
            {say(
              `Permanently remove ${r.title[l]} from your cookbook?`,
              `क्या ${r.title[l]} को हमेशा के लिए हटाना है?`,
              `${r.title[l]} কি চিরতরে মুছবেন?`,
            )}
          </T>
          <View style={[row, { gap: 12 }]}>
            <Button alt style={{ flex: 1 }} label={t('cancel')} onPress={() => askDelete(false)} />
            <Button
              style={{ flex: 1, backgroundColor: '#ad3329' }}
              label={t('remove')}
              onPress={removeCustom}
            />
          </View>
        </Sheet>
      )}
      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: c.line,
          paddingTop: 10,
          paddingBottom: Math.max(13, insets.bottom + 6),
          paddingHorizontal: edge,
          backgroundColor: c.surface,
        }}
      >
        <Button label={t('start')} icon="restaurant-outline" onPress={() => start()} />
      </View>
    </Screen>
  );
}
function Timer({ secs }: { secs: number }) {
  const { c, t } = useKitchen();
  const [remaining, set] = useState(secs);
  const [until, run] = useState(0);
  useEffect(() => {
    if (!until) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      set(left);
      if (left === 0) {
        run(0);
        haptic();
      }
    }, 240);
    return () => clearInterval(id);
  }, [until]);
  return (
    <View style={[between, { padding: 16, backgroundColor: c.tint, borderRadius: 18 }]}>
      <View style={[row, { gap: 10 }]}>
        <Icon name="timer-outline" color={c.accent} size={25} />
        <T size={24} weight="bold" color={c.accent}>
          {remaining ? clock(remaining) : t('ready')}
        </T>
      </View>
      <View style={[row, { gap: 8 }]}>
        <CircleButton
          icon="refresh"
          label={t('reset')}
          onPress={() => {
            run(0);
            set(secs);
          }}
          tint={c.accent}
        />
        <CircleButton
          icon={until ? 'pause' : 'play'}
          label={t(until ? 'pause' : 'play')}
          onPress={() => {
            if (!remaining) set(secs);
            run(until ? 0 : Date.now() + (remaining || secs) * 1000);
          }}
          tint="white"
          bg={c.green}
        />
      </View>
    </View>
  );
}
export function Cooking({ route, navigation: nav }: NativeStackScreenProps<RootScreens, 'Cooking'>) {
  const { recipe, c, t, l, update, say } = useKitchen();
  const { edge, w, height } = useLayout(true);
  const { id, serves } = route.params;
  const r = recipe(id);
  const [i, step] = useState(route.params.step);
  const [show, showItems] = useState(false);
  const count = r.steps.length;
  const next = () => {
    if (i === count - 1) {
      update((d) => ({ cooked: d.cooked + 1 }));
      haptic();
    }
    step(i + 1);
  };
  if (i === count)
    return (
      <Screen bottom>
        <View style={[center, { flex: 1 }]}>
          <Empty
            icon="checkmark-done"
            title={t('enjoy')}
            subtitle={r.title[l]}
            action={t('done')}
            onPress={nav.goBack}
          />
        </View>
      </Screen>
    );
  return (
    <Screen bottom>
      <Header
        edge={edge}
        title={`${t('step')} ${i + 1} / ${count}`}
        back
        right={
          <Tap onPress={() => showItems(true)}>
            <T weight="bold" color={c.accent}>
              {t('ingredients')}
            </T>
          </Tap>
        }
      />
      <View style={[row, { paddingHorizontal: edge, gap: 6, marginTop: 4, marginBottom: 17 }]}>
        {r.steps.map((_, k) => (
          <View
            key={k}
            style={{ flex: 1, height: 5, borderRadius: 8, backgroundColor: k <= i ? c.accent : c.line }}
          />
        ))}
      </View>
      <FlatList
        key={i}
        data={[i]}
        keyExtractor={() => 'step'}
        contentContainerStyle={{ paddingHorizontal: edge, paddingBottom: 26 }}
        showsVerticalScrollIndicator={false}
        renderItem={() => (
          <Animated.View entering={FadeInDown.duration(200)} style={{ gap: 21 }}>
            <StepPicture
              r={r}
              step={i}
              width={w}
              height={Math.min(315, (w * 9) / 16, height * 0.27)}
              rounded={22}
            />
            <T weight="serif" color={c.title} size={25}>
              {r.title[l]}
            </T>
            <T size={20} weight="medium" style={{ lineHeight: 32 }}>
              {textStep(r.steps[i], l)}
            </T>
            {!!r.timers[i] && <Timer secs={r.timers[i]} />}
            {i === 0 && <Tip r={r} />}
          </Animated.View>
        )}
      />
      <View style={[row, { paddingHorizontal: edge, paddingVertical: 12, gap: 12 }]}>
        <Tap
          label={t('previous')}
          disabled={!i}
          onPress={() => step(i - 1)}
          style={[center, { backgroundColor: c.tint, width: 54, height: 54, borderRadius: 16 }]}
        >
          <Icon name="arrow-back" color={c.accent} />
        </Tap>
        <Button
          label={i === count - 1 ? t('finish') : t('next')}
          onPress={next}
          style={{ flex: 1 }}
          icon={i === count - 1 ? 'checkmark' : 'arrow-forward'}
        />
      </View>
      <Sheet open={show} title={t('ingredients')} onClose={() => showItems(false)}>
        <T color={c.muted} size={14}>
          {say('Servings', 'लोग', 'পরিবেশন')}: {serves}
        </T>
        {r.items.map((it, k) => (
          <Ingredient it={it} key={k} serves={serves} />
        ))}
      </Sheet>
    </Screen>
  );
}
