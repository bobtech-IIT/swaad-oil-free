import React, { useRef, useState } from 'react';
import { FlatList, Keyboard, TextInput, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useScrollToTop } from '@react-navigation/native';
import {
  Bookmark,
  Button,
  Chip,
  DietMark,
  Empty,
  Icon,
  IconName,
  Photo,
  Sheet,
  Sliders,
  T,
  Tap,
  center,
  clearOutline,
  fill,
  row,
  tf,
  useRefresh,
  wrap,
} from './ui';
import { useKitchen, useLayout, useNav } from '../lib/kitchen';
import { Category, Filters, noFilters } from '../lib/recipes';
import { timeline } from '../lib/video';
import { mealTypes, photo, Recipe } from '../lib/food';
import { clock } from '../lib/strings';

export function SearchField({
  open,
  query,
  setQuery,
  focus = false,
  filter,
  count = 0,
}: {
  open?: () => void;
  query?: string;
  setQuery?: (s: string) => void;
  focus?: boolean;
  filter: () => void;
  count?: number;
}) {
  const { c, t, l } = useKitchen();
  const { small, width } = useLayout();
  const placeholder = !l && width < 340 ? 'Search recipes' : t('search');
  const inputStyle = {
    ...row,
    flex: 1,
    backgroundColor: c.field,
    borderRadius: 16,
    height: 50,
    paddingHorizontal: 15,
    gap: 10,
  };
  const icon = <Icon name="search-outline" color={c.sub} size={21} />;
  return (
    <View style={[row, { gap: 11 }]}>
      {open ? (
        <Tap style={inputStyle} label={t('search')} onPress={open}>
          {icon}
          <T color={c.muted} size={small ? 13 : 14.5} numberOfLines={1} style={{ flex: 1 }}>
            {placeholder}
          </T>
        </Tap>
      ) : (
        <View style={inputStyle}>
          {icon}
          <TextInput
            autoFocus={focus}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => Keyboard.dismiss()}
            accessibilityLabel={t('search')}
            style={[
              {
                flex: 1,
                padding: 0,
                fontFamily: tf(l),
                fontSize: small ? 13 : 15,
                color: c.text,
                height: '100%',
                minWidth: 0,
              },
              clearOutline,
            ]}
            placeholder={placeholder}
            autoCapitalize="none"
            autoCorrect={false}
            placeholderTextColor={c.muted}
          />
          {!!query && (
            <Tap label={t('clear')} hitSlop={6} onPress={() => setQuery?.('')}>
              <Icon name="close-circle" color={c.muted} size={20} />
            </Tap>
          )}
        </View>
      )}
      <Tap
        onPress={() => {
          Keyboard.dismiss();
          filter();
        }}
        label={t('filters')}
        style={[center, { width: 50, height: 50, borderRadius: 16, backgroundColor: c.green }]}
      >
        <Sliders />
        {!!count && (
          <View
            style={{
              position: 'absolute',
              top: 4,
              right: 3,
              width: 10,
              height: 10,
              borderRadius: 7,
              backgroundColor: '#fac565',
              borderWidth: 1,
              borderColor: c.green,
            }}
          />
        )}
      </Tap>
    </View>
  );
}
export function FilterSheet({
  value,
  onApply,
  open,
  close,
}: {
  value: Filters;
  onApply: (x: Filters) => void;
  open: boolean;
  close: () => void;
}) {
  const { c, t } = useKitchen();
  const [f, set] = useState<Filters>(() => {
    if (value.category === 'quick') return { ...value, category: 'all', time: 20 };
    if (value.category === 'breakfast') return { ...value, category: 'all', meal: 'breakfast' };
    return value;
  });
  return (
    <Sheet open={open} onClose={close} title={t('filters')}>
      <View style={{ gap: 13 }}>
        <T weight="bold" size={16}>
          {t('diet')}
        </T>
        <View style={wrap}>
          {(['all', 'veg', 'non'] as const).map((k) => (
            <Chip
              label={t(k)}
              key={k}
              before={k === 'all' ? null : <DietMark veg={k === 'veg'} size={15} />}
              active={k === 'all' ? !['veg', 'non'].includes(f.category) : k === f.category}
              onPress={() => set({ ...f, category: k })}
            />
          ))}
        </View>
        <T weight="bold" size={16} style={{ marginTop: 8 }}>
          {t('cooktime')}
        </T>
        <View style={wrap}>
          {[0, 20, 30, 45].map((n) => (
            <Chip
              label={n ? `≤ ${n} ${t('min')}` : t('any')}
              key={n}
              active={f.time === n}
              onPress={() => set({ ...f, time: n })}
            />
          ))}
        </View>
        <T weight="bold" size={16} style={{ marginTop: 8 }}>
          {t('meal')}
        </T>
        <View style={wrap}>
          {(['any', ...mealTypes] as const).map((k) => (
            <Chip label={t(k)} active={f.meal === k} key={k} onPress={() => set({ ...f, meal: k })} />
          ))}
        </View>
        <T weight="bold" size={16} style={{ marginTop: 8 }}>
          {t('level')}
        </T>
        <View style={wrap}>
          {(['any', 'easy', 'moderate'] as const).map((k, i) => (
            <Chip
              label={t(k)}
              active={f.level === i - 1}
              key={k}
              onPress={() => set({ ...f, level: i - 1 })}
            />
          ))}
        </View>
        <View style={[row, { gap: 24, marginTop: 12 }]}>
          <Tap onPress={() => set(noFilters)} style={{ padding: 9 }}>
            <T weight="bold" color={c.accent}>
              {t('reset')}
            </T>
          </Tap>
          <Button
            label={t('apply')}
            onPress={() => {
              onApply(f);
              close();
            }}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </Sheet>
  );
}
export function Categories({ value, onPick }: { value: Category; onPick: (k: Category) => void }) {
  const { c, t, l } = useKitchen();
  const { width, w, edge } = useLayout();
  const fitted = !l && w >= 315 && w <= 412;
  const extend = !fitted && width < 840 ? edge : 0;
  const categories: Category[] = ['all', 'veg', 'non', 'quick', 'protein', 'breakfast'];
  const icons: Partial<Record<Category, IconName>> = {
    quick: 'flash',
    all: 'grid',
    protein: 'barbell-outline',
    breakfast: 'sunny-outline',
  };
  return (
    <FlatList
      horizontal
      data={categories}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyExtractor={(i) => i}
      style={{ marginHorizontal: -extend, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: extend, gap: 9 }}
      renderItem={({ item: k, index }) => {
        const select = k === value;
        const style =
          fitted && index < 4
            ? {
                width: (w - 27) * [0.19, 0.21, 0.32, 0.28][index],
                gap: 6,
                paddingHorizontal: 0,
                justifyContent: 'center' as const,
              }
            : undefined;
        return (
          <Chip
            label={t(k)}
            style={style}
            active={select}
            onPress={() => onPick(k)}
            before={
              k === 'veg' || k === 'non' ? (
                <DietMark veg={k === 'veg'} size={15} />
              ) : (
                <Icon
                  name={icons[k] || 'grid'}
                  color={select ? 'white' : k === 'quick' || k === 'breakfast' ? c.orange : c.accent}
                  size={k === 'all' ? 15 : 17}
                />
              )
            }
          />
        );
      }}
    />
  );
}
export function Metadata({ r, hero = false, large = false }: { r: Recipe; hero?: boolean; large?: boolean }) {
  const { c, t, l } = useKitchen();
  const { small } = useLayout();
  const size = hero ? (large ? 16 : 13.5) : small || l ? 12 : 13;
  const color = hero ? '#fff' : c.muted;
  return (
    <View style={[row, { gap: hero ? 8 : 6, flexWrap: 'wrap' }]}>
      <View style={[row, { gap: 4 }]}>
        <Icon name="time-outline" size={size + 3} color={color} />
        <T weight={hero ? 'semi' : 'medium'} size={size} color={color}>
          {r.minutes} {t('min')}
        </T>
      </View>
      <View style={{ width: 3, height: 3, borderRadius: 3, backgroundColor: color, opacity: 0.75 }} />
      <View style={[row, { gap: 4 }]}>
        <Icon name="flame-outline" size={size + 2.5} color={color} />
        <T weight={hero ? 'semi' : 'medium'} size={size} color={color}>
          {r.kcal} {t('kcal')}
        </T>
      </View>
    </View>
  );
}
export function Play({ onPress, size = 48 }: { onPress: () => void; size?: number }) {
  const { t } = useKitchen();
  return (
    <Tap
      label={t('watch')}
      onPress={(e) => {
        e.stopPropagation();
        onPress();
      }}
      style={[
        center,
        { width: size + 10, height: size + 10, borderRadius: size, backgroundColor: 'rgba(255,255,255,.29)' },
      ]}
    >
      <View style={[center, { width: size, height: size, borderRadius: size, backgroundColor: '#fff' }]}>
        <Icon name="play" color="#175d40" size={size * 0.51} style={{ marginLeft: 3 }} />
      </View>
    </Tap>
  );
}
function Feature({ recipe: r, w, h }: { recipe: Recipe; w: number; h: number }) {
  const { t, l, daily } = useKitchen();
  const nav = useNav();
  const roomy = w > 650;
  const pad = roomy ? 34 : w < 325 ? 17 : 21;
  const title =
    r.id === 'tikka' ? ['Smoky\nPaneer Tikka', 'स्मोकी\nपनीर टिक्का', 'স্মোকি\nপনির টিক্কা'][l] : r.title[l];
  const fs = roomy ? 46 : w > 465 ? 38 : w < 322 ? 27 : 31.5;
  return (
    <View style={{ width: w, height: h, overflow: 'hidden', backgroundColor: '#292d21', borderRadius: 23 }}>
      <Photo source={photo[r.photo]} style={[fill, roomy && { left: '17%' }]} />
      <LinearGradient
        start={{ x: 0, y: 0.55 }}
        end={{ x: 1, y: 0.48 }}
        colors={
          roomy
            ? ['#161e14', '#161e14', 'rgba(17,20,13,.66)', 'rgba(9,10,8,.04)']
            : ['rgba(12,15,10,.73)', 'rgba(18,19,11,.57)', 'rgba(17,18,10,.1)', 'rgba(9,10,8,.02)']
        }
        locations={roomy ? [0, 0.17, 0.35, 0.78] : [0, 0.24, 0.72, 1]}
        style={fill}
      />
      <LinearGradient
        colors={['transparent', 'rgba(13,15,9,.06)', 'rgba(10,12,9,.62)']}
        locations={[0, 0.49, 1]}
        style={fill}
      />
      <Tap
        label={r.title[l]}
        onPress={() => nav.navigate('Details', { id: r.id })}
        style={[fill, { padding: pad, justifyContent: 'space-between', alignItems: 'flex-start' }]}
      >
        <View
          style={[
            row,
            {
              backgroundColor: '#fff5da',
              borderRadius: 30,
              paddingVertical: 6,
              paddingHorizontal: 11,
              gap: 6,
            },
          ]}
        >
          <Icon name="sunny" size={15.5} color="#df8424" />
          <T size={roomy ? 13 : 12} weight="bold" color="#4a391f">
            {t(r.id === daily ? 'featured' : 'pick')}
          </T>
        </View>
        <View style={{ width: w - pad * 2 - (roomy ? 82 : 62), gap: 10 }}>
          <T
            numberOfLines={3}
            weight="serif"
            size={fs}
            color="white"
            style={{
              lineHeight: fs * (l ? 1.24 : 1.1),
              letterSpacing: l ? 0 : -0.7,
              textShadowColor: 'rgba(0,0,0,.24)',
              textShadowRadius: 6,
              textShadowOffset: { width: 0, height: 2 },
            }}
          >
            {title}
          </T>
          <Metadata r={r} hero large={roomy} />
        </View>
      </Tap>
      <Bookmark
        id={r.id}
        size={roomy ? 43 : 37}
        glass
        style={{ position: 'absolute', top: roomy ? 25 : 15, right: roomy ? 25 : 15 }}
      />
      <View style={{ position: 'absolute', bottom: roomy ? 26 : 17, right: roomy ? 26 : 17 }}>
        <Play size={roomy ? 58 : w < 325 ? 39 : 45} onPress={() => nav.navigate('Lesson', { id: r.id })} />
      </View>
    </View>
  );
}
export function Featured({ rows }: { rows: Recipe[] }) {
  const { c, l } = useKitchen();
  const { w } = useLayout();
  const [index, setIndex] = useState(0);
  const ref = useRef<FlatList<Recipe>>(null);
  const h = Math.round(Math.max(212, Math.min(w * 0.635, w > 650 ? 325 : 288)));
  function slide(i: number) {
    setIndex(i);
    ref.current?.scrollToOffset({ offset: i * w, animated: true });
  }
  return (
    <View>
      <View style={{ borderRadius: 23, overflow: 'hidden', height: h }}>
        <FlatList
          ref={ref}
          horizontal
          pagingEnabled
          key={w}
          decelerationRate="fast"
          snapToInterval={w}
          showsHorizontalScrollIndicator={false}
          data={rows}
          initialNumToRender={2}
          keyExtractor={(item) => item.id}
          getItemLayout={(_, i) => ({ index: i, length: w, offset: i * w })}
          onScroll={(e) => {
            const i = Math.round(e.nativeEvent.contentOffset.x / w);
            if (i >= 0 && i < rows.length && i !== index) setIndex(i);
          }}
          scrollEventThrottle={32}
          renderItem={({ item }) => <Feature recipe={item} w={w} h={h} />}
        />
      </View>
      {rows.length > 1 && (
        <View style={[row, center, { height: 34, gap: 2 }]}>
          {rows.map((r, i) => (
            <Tap
              onPress={() => slide(i)}
              key={r.id}
              label={`${i + 1} / ${rows.length}: ${r.title[l]}`}
              accessibilityState={{ selected: index === i }}
              style={{ paddingHorizontal: 2, paddingVertical: 10 }}
            >
              <View
                style={{
                  height: 6,
                  width: index === i ? 19 : 6,
                  borderRadius: 4,
                  backgroundColor: i === index ? c.accent : c.dark ? '#486151' : '#d6d9d1',
                }}
              />
            </Tap>
          ))}
        </View>
      )}
    </View>
  );
}
export function RecipeCard({ r, width, video = false }: { r: Recipe; width: number; video?: boolean }) {
  const nav = useNav();
  const { l, c } = useKitchen();
  const height = Math.round(width * (video ? 0.57 : width < 225 ? 0.84 : 0.75));
  return (
    <View style={{ width }}>
      <Tap
        label={r.title[l]}
        onPress={() => (video ? nav.navigate('Lesson', { id: r.id }) : nav.navigate('Details', { id: r.id }))}
      >
        <View style={{ height, borderRadius: 18, overflow: 'hidden' }}>
          <Photo source={photo[r.photo]} style={fill} shade={video} />
          <View style={{ position: 'absolute', left: 12, top: 12 }}>
            <DietMark veg={r.veg} size={14} boxed />
          </View>
          {video && (
            <>
              <View style={[center, fill]}>
                <Play onPress={() => nav.navigate('Lesson', { id: r.id })} size={46} />
              </View>
              <View style={[row, { position: 'absolute', bottom: 12, left: r.config ? 46 : 12, gap: 6 }]}>
                {['CC', clock(Math.round(timeline(r).total))].map((label) => (
                  <View
                    key={label}
                    style={{
                      backgroundColor: 'rgba(0,0,0,.72)',
                      paddingVertical: 3,
                      paddingHorizontal: 7,
                      borderRadius: 6,
                    }}
                  >
                    <T color="white" weight="bold" size={12}>
                      {label}
                    </T>
                  </View>
                ))}
              </View>
            </>
          )}
          {!!r.config && (
            <View
              style={{
                position: 'absolute',
                left: 10,
                bottom: 10,
                backgroundColor: c.green,
                borderRadius: 14,
                padding: 6,
              }}
            >
              <SparkSmall />
            </View>
          )}
        </View>
        <T
          numberOfLines={2}
          weight="bold"
          size={width < 200 ? 16 : 18}
          style={{ marginTop: 10, marginBottom: 4, letterSpacing: l ? 0 : -0.4 }}
        >
          {r.title[l]}
        </T>
        <Metadata r={r} />
      </Tap>
      <Bookmark id={r.id} size={video ? 37 : 32} style={{ position: 'absolute', right: 10, top: 10 }} />
    </View>
  );
}
function SparkSmall() {
  return <Icon name="sparkles" size={16} color="white" />;
}
export function RecipeGrid({
  data,
  header,
  video = false,
  empty,
  refresh,
  clear,
  footer,
}: {
  data: Recipe[];
  header?: React.ReactElement;
  video?: boolean;
  empty?: React.ReactElement;
  refresh?: () => void;
  clear?: () => void;
  footer?: React.ReactElement;
}) {
  const { edge, w, gap, cols } = useLayout();
  const { t } = useKitchen();
  const count = video ? (w >= 960 ? 3 : w >= 585 ? 2 : 1) : cols;
  const ref = useRef<FlatList<Recipe>>(null);
  useScrollToTop(ref);
  const actions = useRefresh(refresh);
  return (
    <FlatList
      {...actions}
      key={count}
      ref={ref}
      style={styles.list}
      numColumns={count}
      data={data}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      keyExtractor={(r) => r.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: edge, paddingBottom: 34 }}
      columnWrapperStyle={count > 1 ? { gap } : undefined}
      ItemSeparatorComponent={Gap}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      renderItem={({ item }) => <RecipeCard r={item} video={video} width={(w - gap * (count - 1)) / count} />}
      ListEmptyComponent={
        empty || (
          <Empty
            title={t('none')}
            icon="search-outline"
            subtitle={t('tryAnother')}
            action={t('clearFilters')}
            onPress={clear}
          />
        )
      }
    />
  );
}
function Gap() {
  return <View style={{ height: 22 }} />;
}
const styles = StyleSheet.create({ list: { flex: 1 } });
