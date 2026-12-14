import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootScreens, useKitchen, useLayout, useNav } from '../lib/kitchen';
import { filterRecipes, Filters, highlights, library, noFilters } from '../lib/recipes';
import { Categories, Featured, FilterSheet, RecipeGrid, SearchField } from '../components/cards';
import { Techniques } from '../components/Techniques';
import {
  between,
  Button,
  Empty,
  Header,
  Icon,
  LangButton,
  row,
  Screen,
  SelectRow,
  T,
  Tap,
} from '../components/ui';

function Brand() {
  const { t, c, l } = useKitchen();
  return (
    <View style={[row, { gap: 8 }]}>
      <Image
        source={require('../assets/images/mark.png')}
        tintColor={c.dark ? c.accent : undefined}
        style={{ width: 40, height: 40 }}
      />
      <View>
        <T
          size={30}
          weight="serif"
          color={c.dark ? c.accent : '#16563b'}
          style={{ letterSpacing: -1.3, lineHeight: 34 }}
        >
          Swaad
        </T>
        <T
          color={c.accent}
          weight="bold"
          size={l ? 10 : 9.5}
          style={{ lineHeight: 14, letterSpacing: l ? 0 : 1.04, marginLeft: 1 }}
        >
          {t('oilCaps')}
        </T>
      </View>
    </View>
  );
}
function ProfileLink() {
  const { t, c } = useKitchen();
  const nav = useNav();
  return (
    <Tap
      label={t('kitchen')}
      onPress={() => nav.navigate('Profile')}
      style={{ borderRadius: 23, borderColor: c.line, borderWidth: 1 }}
    >
      <Image
        source={require('../assets/images/cook.jpg')}
        style={{ width: 40, height: 40, borderRadius: 22 }}
      />
    </Tap>
  );
}
function useFilter(start: Filters = noFilters) {
  const [filters, apply] = useState(start),
    [visible, setVisible] = useState(false);
  const count = Number(filters.time > 0) + Number(filters.meal !== 'any') + Number(filters.level !== -1);
  return {
    filters,
    count,
    open: () => setVisible(true),
    clear: () => apply(noFilters),
    sheet: visible ? (
      <FilterSheet open close={() => setVisible(false)} value={filters} onApply={apply} />
    ) : null,
    categories: (
      <Categories
        value={filters.category}
        onPick={(category) => apply(category === 'all' ? noFilters : { ...filters, category })}
      />
    ),
  };
}
export function Home() {
  const { t, c, daily, data, say, l } = useKitchen();
  const { wide, w } = useLayout();
  const nav = useNav();
  const f = useFilter();
  const [offset, setOffset] = useState(0);
  const matches = filterRecipes(library, f.filters);
  const plannedCount = Object.values(data.mealPlan || {}).reduce(
    (acc, d) => acc + Object.values(d || {}).filter(Boolean).length,
    0,
  );
  const oilSavedTotal = (data.cooked || 0) * 18;
  const pantryItems: [string, string][] = [
    ['paneer', say('Paneer', 'पनीर', 'পনির')],
    ['chickpeas', say('Chickpeas', 'काबुली चना', 'কাবুলি ছোলা')],
    ['tofu', say('Tofu', 'टोफू', 'টোফু')],
    ['fish', say('Salmon', 'सैल्मन', 'স্যামন')],
    ['spinach', say('Spinach', 'पालक', 'পালং')],
    ['oats', say('Oats', 'ओट्स', 'ওটস')],
  ];
  const rank = (id: string) =>
    id === daily ? -1 : highlights.includes(id) ? highlights.indexOf(id) : highlights.length;
  const featured = matches.length < 4 ? [] : [...matches].sort((a, b) => rank(a.id) - rank(b.id)).slice(0, 4);
  const displace = matches.length > 3 ? offset % matches.length : 0;
  const items = matches.slice(displace).concat(matches.slice(0, displace));
  if (featured.length && featured[0].id === items[0].id) items.push(items.shift()!);
  const search = (
    <SearchField
      open={() => nav.navigate('Search', { filters: f.filters, focus: true })}
      count={f.count}
      filter={f.open}
    />
  );
  const filtered = f.count > 0 || f.filters.category !== 'all';
  const header = (
    <View>
      <View style={[between, { paddingTop: wide ? 24 : 17, paddingBottom: wide ? 24 : 19 }]}>
        <Brand />
        {wide && <View style={{ width: '48%' }}>{search}</View>}
        <View style={[row, { gap: 13 }]}>
          <LangButton />
          <ProfileLink />
        </View>
      </View>
      {!wide && <View style={{ marginBottom: 19 }}>{search}</View>}
      {featured.length > 0 && (
        <View style={{ marginBottom: featured.length === 1 ? 20 : 6 }}>
          <Featured key={featured.map((r) => r.id).join('-') + w} rows={featured} />
        </View>
      )}
      <View style={[row, { gap: 12, marginBottom: 18 }]}>
        <Tap
          onPress={() => nav.navigate('MealPlan')}
          style={{
            flex: 1,
            borderRadius: 18,
            overflow: 'hidden',
            padding: 14,
            borderWidth: 1,
            borderColor: c.dark ? '#284b3a' : '#cde4d6',
          }}
        >
          <LinearGradient
            colors={c.dark ? ['#183728', '#14261d'] : ['#e9f5ee', '#f6fbf7']}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View style={[row, { gap: 7, marginBottom: 4 }]}>
            <Icon name="calendar-outline" size={17} color={c.accent} />
            <T size={13} weight="bold" color={c.accent} numberOfLines={1}>
              {t('mealPlan')}
            </T>
          </View>
          <T size={12.5} color={c.sub} numberOfLines={1}>
            {plannedCount
              ? say(`${plannedCount} meals planned`, `${plannedCount} मील प्लान`, `${plannedCount}টি খাবার সেট`)
              : say('Plan your 7-day menu', 'हफ़्ते का प्लान बनाएँ', 'সপ্তাহের মেনু সাজান')}
          </T>
        </Tap>
        <Tap
          onPress={() => nav.navigate('Profile')}
          style={{
            flex: 1,
            borderRadius: 18,
            overflow: 'hidden',
            padding: 14,
            borderWidth: 1,
            borderColor: c.line,
            backgroundColor: c.surface,
          }}
        >
          <View style={[row, { gap: 7, marginBottom: 4 }]}>
            <Icon name="leaf" size={17} color={c.orange} />
            <T size={13} weight="bold" color={c.title} numberOfLines={1}>
              {t('oilSaved')}
            </T>
          </View>
          <T size={12.5} color={c.sub} numberOfLines={1}>
            {oilSavedTotal} ml · {data.cooked || 0} {t('cooked').toLowerCase()}
          </T>
        </Tap>
      </View>
      <View style={{ marginBottom: 16, gap: 8 }}>
        <T size={13} weight="bold" color={c.sub}>
          {t('pantry')}
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[row, { gap: 8 }]}>
          {pantryItems.map(([key, label]) => (
            <Tap
              key={key}
              onPress={() => nav.navigate('Search', { query: key })}
              style={[
                row,
                {
                  gap: 6,
                  paddingHorizontal: 13,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: c.surface,
                  borderWidth: 1,
                  borderColor: c.line,
                },
              ]}
            >
              <Icon name="nutrition-outline" size={14} color={c.accent} />
              <T size={13} weight="semi" color={c.text}>
                {label}
              </T>
            </Tap>
          ))}
        </ScrollView>
      </View>
      {f.categories}
      <View style={[between, { marginTop: 23, marginBottom: 16, gap: 8 }]}>
        <T weight="serif" size={w < 330 ? 21 : 24} color={c.title} style={{ flexShrink: 1 }}>
          {t(filtered ? 'recipes' : 'popular')}
        </T>
        <Tap
          label={t('seeAll')}
          onPress={() => nav.navigate('Search', { filters: f.filters })}
          style={[row, { gap: 4, paddingVertical: 4 }]}
        >
          <T color={c.accent} size={14} weight="semi">
            {t('seeAll')}
          </T>
          <Icon name="arrow-forward" size={17} color={c.accent} />
        </Tap>
      </View>
    </View>
  );
  const limit = wide ? 8 : 6;
  const footer = (
    <View>
      {matches.length > limit && (
        <Button
          alt
          style={{ marginTop: 25 }}
          label={t('allRecipes')}
          onPress={() => nav.navigate('Search', { filters: f.filters })}
        />
      )}
      {!filtered && <Techniques />}
    </View>
  );
  return (
    <Screen>
      <RecipeGrid
        header={header}
        data={items.slice(0, limit)}
        clear={f.clear}
        refresh={() => setOffset((n) => n + 1)}
        footer={footer}
      />
      {f.sheet}
    </Screen>
  );
}
export function Search({ route }: NativeStackScreenProps<RootScreens, 'Search'>) {
  const { c, t, recipes } = useKitchen();
  const { edge } = useLayout();
  const [q, setQ] = useState(route.params?.query || '');
  const [sort, setSort] = useState<0 | 1 | 2 | 3>(0);
  const f = useFilter(route.params?.filters);
  const baseResults = filterRecipes(recipes, f.filters, q);
  const results =
    sort === 1
      ? [...baseResults].sort((a, b) => a.minutes - b.minutes)
      : sort === 2
        ? [...baseResults].sort((a, b) => b.protein - a.protein)
        : sort === 3
          ? [...baseResults].sort((a, b) => a.kcal - b.kcal)
          : baseResults;
  const sortLabels = [t('featuredOrder'), t('fastest'), t('highProtein'), t('lowCal')];
  return (
    <Screen bottom>
      <Header back title={t(q ? 'results' : 'allRecipes')} right={<LangButton />} />
      <View style={{ paddingHorizontal: edge, paddingTop: 6, gap: 14, paddingBottom: 16 }}>
        <SearchField focus={route.params?.focus} query={q} setQuery={setQ} filter={f.open} count={f.count} />
        {f.categories}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[row, { gap: 8 }]}>
          {sortLabels.map((label, idx) => {
            const active = sort === idx;
            return (
              <Tap
                key={label}
                onPress={() => setSort(idx as 0 | 1 | 2 | 3)}
                style={{
                  paddingHorizontal: 13,
                  paddingVertical: 7,
                  borderRadius: 15,
                  backgroundColor: active ? c.tint : c.surface,
                  borderWidth: 1,
                  borderColor: active ? c.accent : c.line,
                }}
              >
                <T size={12.5} weight={active ? 'bold' : 'medium'} color={active ? c.accent : c.sub}>
                  {label}
                </T>
              </Tap>
            );
          })}
        </ScrollView>
        {!!f.count && (
          <Tap onPress={f.clear} style={[row, { gap: 4, alignSelf: 'flex-start' }]}>
            <Icon name="close-circle" size={17} color={c.accent} />
            <T weight="semi" color={c.accent} size={14}>
              {t('clearFilters')}
            </T>
          </Tap>
        )}
      </View>
      <RecipeGrid
        data={results}
        clear={() => {
          f.clear();
          setQ('');
          setSort(0);
        }}
      />
      {f.sheet}
    </Screen>
  );
}
export function Videos() {
  const { t, c, say, recipes } = useKitchen();
  const f = useFilter();
  const { edge } = useLayout();
  const [offset, rotate] = useState(0);
  const rank = (r: (typeof recipes)[number]) => (r.config ? 0 : r.id === 'tikka' ? 1 : 2);
  const data = filterRecipes(
    recipes.filter((r) => !!(r.movie || r.config)),
    f.filters,
  ).sort((a, b) => rank(a) - rank(b));
  const skip = offset % Math.max(data.length, 1);
  return (
    <Screen>
      <Header title={t('lessons')} right={<LangButton />} />
      <View style={{ paddingHorizontal: edge, paddingBottom: 18, gap: 17 }}>
        <View style={[row, { gap: 7 }]}>
          <Icon name="chatbubble-ellipses-outline" color={c.accent} size={18} />
          <T size={14} color={c.sub} style={{ flex: 1 }}>
            {say(
              'English audio · Captions in 3 languages',
              'अंग्रेज़ी ऑडियो · 3 भाषाओं में कैप्शन',
              'ইংরেজি অডিও · 3 ভাষায় ক্যাপশন',
            )}
          </T>
        </View>
        {f.categories}
      </View>
      <RecipeGrid
        video
        data={data.slice(skip).concat(data.slice(0, skip))}
        refresh={() => rotate((n) => n + 1)}
        clear={f.clear}
      />
    </Screen>
  );
}
export function Saved() {
  const { t, data, recipe } = useKitchen();
  const nav = useNav();
  const { edge } = useLayout();
  const [mode, setMode] = useState(0);
  const rows = (mode ? [...(data.aiRecipes || []).map((r) => r.id), ...data.custom.map((c) => c.id)] : data.saved).map(recipe);
  return (
    <Screen>
      <Header title={t('saved')} right={<LangButton />} />
      <View style={{ paddingHorizontal: edge, paddingBottom: 20 }}>
        <SelectRow options={[t('favorites'), t('creations')]} value={mode} onChange={setMode} />
      </View>
      <RecipeGrid
        data={rows}
        empty={
          <Empty
            icon={mode ? 'sparkles-outline' : 'bookmark-outline'}
            title={t(mode ? 'noCreations' : 'noSaves')}
            subtitle={t(mode ? 'noCreateMsg' : 'noSavesMsg')}
            action={t(mode ? 'chef' : 'explore')}
            onPress={() => (mode ? nav.navigate('Main', { screen: 'Chef' }) : nav.navigate('Search'))}
          />
        }
      />
    </Screen>
  );
}
