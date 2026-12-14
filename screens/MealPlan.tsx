import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { DaySlot, haptic, useKitchen, useLayout, useNav } from '../lib/kitchen';
import { foods } from '../lib/food';
import {
  between,
  Button,
  center,
  CircleButton,
  fill,
  Header,
  Icon,
  LangButton,
  Photo,
  row,
  Screen,
  Sheet,
  T,
  Tap,
} from '../components/ui';
import { photo, Recipe } from '../lib/food';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const DAYS_HI = ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'];
const DAYS_BN = ['সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি', 'রবি'];
const SLOTS: (keyof DaySlot)[] = ['breakfast', 'lunch', 'dinner'];

export function MealPlan() {
  const { c, l, t, say, data, update, recipes, recipe, toast } = useKitchen();
  const { edge } = useLayout(true);
  const nav = useNav();
  const [dayIdx, setDayIdx] = useState(() => {
    const d = new Date().getDay();
    return d === 0 ? 6 : d - 1;
  });
  const [picking, setPicking] = useState<keyof DaySlot | null>(null);

  const dayKey = DAYS[dayIdx];
  const dayPlan = data.mealPlan[dayKey] || {};

  const dayLabels = l === 1 ? DAYS_HI : l === 2 ? DAYS_BN : DAYS;

  const dayStats = useMemo(() => {
    let kcal = 0;
    let protein = 0;
    let oilMl = 0;
    SLOTS.forEach((slot) => {
      const id = dayPlan[slot];
      if (!id) return;
      const r = recipe(id);
      kcal += r.kcal;
      protein += r.protein;
      oilMl += r.oilSavedMl ?? 15;
    });
    return { kcal, protein, oilMl, oilKcal: oilMl * 8 };
  }, [dayPlan, recipe]);

  function assign(slot: keyof DaySlot, id: string | undefined) {
    haptic();
    const nextDay = { ...dayPlan };
    if (id) nextDay[slot] = id;
    else delete nextDay[slot];
    update({ mealPlan: { ...data.mealPlan, [dayKey]: nextDay } });
    setPicking(null);
  }

  function autoFillWeek() {
    haptic();
    const bList = recipes.filter((r) => r.meal === 'breakfast');
    const lList = recipes.filter((r) => r.meal === 'lunch');
    const dList = recipes.filter((r) => r.meal === 'dinner');
    const next: Record<string, DaySlot> = {};
    DAYS.forEach((d, i) => {
      next[d] = {
        breakfast: bList[i % bList.length]?.id,
        lunch: lList[i % lList.length]?.id,
        dinner: dList[i % dList.length]?.id,
      };
    });
    update({ mealPlan: next });
    toast(say('7-day oil-free plan ready!', '7 दिन का मील प्लान तैयार!', '৭ দিনের মিল প্ল্যান তৈরি!'));
  }

  function addWeekGroceries() {
    const ids = new Set<string>();
    Object.values(data.mealPlan).forEach((d) => {
      SLOTS.forEach((s) => {
        if (d[s]) ids.add(d[s]!);
      });
    });
    if (!ids.size) {
      toast(say('Plan at least one meal first', 'पहले कोई मील चुनें', 'আগে অন্তত একটি খাবার যোগ করুন'));
      return;
    }
    const list = [...data.shopping];
    ids.forEach((id) => {
      const r = recipe(id);
      r.items.forEach(([food, amount, unit]) => {
        const key = food + '-' + (unit || 'each');
        const idx = list.findIndex((x) => x.key === key);
        if (idx === -1) list.push({ key, food, amount, unit, done: false });
        else list[idx] = { ...list[idx], amount: (list[idx].amount || 0) + amount, done: false };
      });
    });
    haptic();
    update({ shopping: list });
    toast(t('added'));
  }

  const pickerRecipes: Recipe[] = useMemo(() => {
    if (!picking) return [];
    const matching = recipes.filter((r) => r.meal === picking);
    const others = recipes.filter((r) => r.meal !== picking);
    return [...matching, ...others];
  }, [picking, recipes]);

  return (
    <Screen bottom>
      <Header
        back
        title={t('mealPlan')}
        edge={edge}
        right={
          <View style={[row, { gap: 8 }]}>
            <Tap
              onPress={autoFillWeek}
              style={[
                row,
                {
                  gap: 5,
                  paddingHorizontal: 12,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: c.tint,
                },
              ]}
            >
              <Icon name="sparkles" size={15} color={c.accent} />
              <T size={12.5} weight="bold" color={c.accent}>
                {say('Auto-fill', 'ऑटो-फ़िल', 'অটো-ফিল')}
              </T>
            </Tap>
            <LangButton />
          </View>
        }
      />

      <FlatList
        data={[1]}
        keyExtractor={() => 'planner'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: edge, paddingBottom: 36, gap: 18 }}
        renderItem={() => (
          <View style={{ gap: 18 }}>
            {/* Day Selector */}
            <View style={[row, { justifyContent: 'space-between', gap: 6 }]}>
              {dayLabels.map((label, i) => {
                const active = i === dayIdx;
                const hasMeals = !!Object.values(data.mealPlan[DAYS[i]] || {}).filter(Boolean).length;
                return (
                  <Tap
                    key={DAYS[i]}
                    onPress={() => {
                      haptic();
                      setDayIdx(i);
                    }}
                    style={[
                      center,
                      {
                        flex: 1,
                        height: 52,
                        borderRadius: 16,
                        backgroundColor: active ? c.green : c.surface,
                        borderWidth: 1,
                        borderColor: active ? c.green : c.line,
                        gap: 3,
                      },
                    ]}
                  >
                    <T size={13} weight="bold" color={active ? '#fff' : c.text}>
                      {label}
                    </T>
                    <View
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: 3,
                        backgroundColor: hasMeals ? (active ? '#a7f3d0' : c.accent) : 'transparent',
                      }}
                    />
                  </Tap>
                );
              })}
            </View>

            {/* Daily Impact & Macros Card */}
            <View style={{ borderRadius: 22, overflow: 'hidden', padding: 18 }}>
              <LinearGradient
                style={fill}
                colors={c.dark ? ['#183d2e', '#0f241b'] : ['#145c3f', '#0d3d29']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <View style={[between, { marginBottom: 14 }]}>
                <View style={[row, { gap: 7 }]}>
                  <Icon name="leaf" size={16} color="#86efac" />
                  <T size={13} weight="bold" color="#86efac">
                    {dayLabels[dayIdx]} · {t('oilCaps')}
                  </T>
                </View>
                <T size={12} weight="semi" color="#d1fae5">
                  0 ml {say('oil', 'तेल', 'তেল')}
                </T>
              </View>
              <View style={[row, { justifyContent: 'space-between', gap: 10 }]}>
                <View style={{ flex: 1 }}>
                  <T size={22} weight="bold" color="#fff">
                    {dayStats.kcal}
                  </T>
                  <T size={12} color="#a7f3d0">
                    {t('kcal')}
                  </T>
                </View>
                <View style={{ width: 1, height: 32, backgroundColor: '#ffffff24' }} />
                <View style={{ flex: 1 }}>
                  <T size={22} weight="bold" color="#fff">
                    {dayStats.protein}g
                  </T>
                  <T size={12} color="#a7f3d0">
                    {t('proteinLabel')}
                  </T>
                </View>
                <View style={{ width: 1, height: 32, backgroundColor: '#ffffff24' }} />
                <View style={{ flex: 1 }}>
                  <T size={22} weight="bold" color="#fde68a">
                    {dayStats.oilMl} ml
                  </T>
                  <T size={12} color="#a7f3d0">
                    {t('oilSaved')}
                  </T>
                </View>
              </View>
            </View>

            {/* Meal Slots */}
            {SLOTS.map((slot) => {
              const id = dayPlan[slot];
              const r = id ? recipe(id) : null;
              return (
                <View
                  key={slot}
                  style={{
                    borderRadius: 20,
                    backgroundColor: c.surface,
                    borderWidth: 1,
                    borderColor: c.line,
                    padding: 14,
                    gap: 12,
                  }}
                >
                  <View style={between}>
                    <T size={13} weight="bold" color={c.accent} style={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
                      {t(slot)}
                    </T>
                    {r ? (
                      <View style={[row, { gap: 8 }]}>
                        <Tap onPress={() => setPicking(slot)}>
                          <T size={13} weight="semi" color={c.accent}>
                            {say('Swap', 'बदलें', 'বদলান')}
                          </T>
                        </Tap>
                        <CircleButton
                          icon="close"
                          size={26}
                          tint={c.muted}
                          bg={c.soft}
                          label={t('remove')}
                          onPress={() => assign(slot, undefined)}
                        />
                      </View>
                    ) : null}
                  </View>

                  {r ? (
                    <Tap
                      onPress={() => nav.navigate('Details', { id: r.id })}
                      style={[row, { gap: 13 }]}
                    >
                      <Photo
                        source={photo[r.photo]}
                        style={{ width: 68, height: 68, borderRadius: 14 }}
                      />
                      <View style={{ flex: 1, gap: 4 }}>
                        <T weight="serif" size={17} color={c.title} numberOfLines={2}>
                          {r.title[l]}
                        </T>
                        <T size={12.5} color={c.muted}>
                          {r.minutes} {t('min')} · {r.kcal} {t('kcal')} · {r.protein}g {t('proteinLabel')}
                        </T>
                      </View>
                      <Icon name="chevron-forward" size={18} color={c.muted} />
                    </Tap>
                  ) : (
                    <Tap
                      onPress={() => setPicking(slot)}
                      style={[
                        row,
                        center,
                        {
                          height: 54,
                          borderRadius: 14,
                          borderWidth: 1,
                          borderStyle: 'dashed',
                          borderColor: c.line,
                          backgroundColor: c.soft,
                          gap: 8,
                        },
                      ]}
                    >
                      <Icon name="add-circle-outline" size={20} color={c.accent} />
                      <T size={14} weight="semi" color={c.accent}>
                        {say(`Choose ${slot}`, `${t(slot)} चुनें`, `${t(slot)} বাছুন`)}
                      </T>
                    </Tap>
                  )}
                </View>
              );
            })}

            <Button
              label={t('addWeekGroceries')}
              icon="basket-outline"
              onPress={addWeekGroceries}
            />
          </View>
        )}
      />

      <Sheet
        open={!!picking}
        onClose={() => setPicking(null)}
        title={picking ? `${t(picking)} · ${dayLabels[dayIdx]}` : ''}
      >
        <FlatList
          data={pickerRecipes}
          keyExtractor={(r) => r.id}
          style={{ maxHeight: 420 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: r }) => (
            <Tap
              onPress={() => picking && assign(picking, r.id)}
              style={[
                row,
                {
                  gap: 12,
                  paddingVertical: 11,
                  borderBottomWidth: 1,
                  borderBottomColor: c.line,
                },
              ]}
            >
              <Photo source={photo[r.photo]} style={{ width: 52, height: 52, borderRadius: 12 }} />
              <View style={{ flex: 1, gap: 2 }}>
                <T weight="semi" size={15} numberOfLines={1}>
                  {r.title[l]}
                </T>
                <T size={12} color={c.muted}>
                  {t(r.meal)} · {r.minutes} {t('min')} · {r.kcal} {t('kcal')}
                </T>
              </View>
              <Icon name="add-circle" size={22} color={c.accent} />
            </Tap>
          )}
        />
      </Sheet>
    </Screen>
  );
}
