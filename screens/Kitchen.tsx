import { useRef, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Platform, Switch, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { foods, qty } from '../lib/food';
import { Grocery, haptic, useKitchen, useLayout, useNav } from '../lib/kitchen';
import { languages } from '../lib/strings';
import {
  between,
  Button,
  center,
  Check,
  CircleButton,
  clearOutline,
  Empty,
  Header,
  Icon,
  LangButton,
  row,
  Screen,
  SelectRow,
  Sheet,
  T,
  Tap,
  tf,
  useRefresh,
} from '../components/ui';

export function Groceries() {
  const { data, update, t, l, c, say } = useKitchen();
  const nav = useNav();
  const { edge } = useLayout(true);
  const [text, setText] = useState('');
  const [confirm, show] = useState(false);
  const list = useRef<FlatList<Grocery>>(null);
  const all = data.shopping,
    done = all.filter((i) => i.done).length;
  function add() {
    const label = text.trim();
    if (!label) return;
    update({ shopping: [{ label, key: 'custom-' + Date.now(), done: false }, ...all] });
    setText('');
    list.current?.scrollToOffset({ offset: 0 });
    Keyboard.dismiss();
    haptic();
  }
  const refresh = useRefresh(() => update({ shopping: [...all].sort((a, b) => +a.done - +b.done) }));
  return (
    <Screen>
      <Header title={t('groceryTitle')} edge={edge} right={<LangButton />} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ paddingHorizontal: edge, gap: 16, paddingBottom: 12 }}>
          <View
            style={[
              row,
              {
                borderWidth: 1,
                borderColor: c.line,
                backgroundColor: c.surface,
                padding: 6,
                borderRadius: 16,
              },
            ]}
          >
            <TextInput
              placeholder={t('addItem')}
              accessibilityLabel={t('addItem')}
              placeholderTextColor={c.muted}
              style={[
                {
                  flex: 1,
                  minWidth: 0,
                  color: c.text,
                  fontFamily: tf(l),
                  paddingHorizontal: 9,
                  height: 42,
                  fontSize: 15,
                },
                clearOutline,
              ]}
              value={text}
              onChangeText={setText}
              onSubmitEditing={add}
              maxLength={65}
              returnKeyType="done"
            />
            <Tap
              label={t('addItem')}
              disabled={!text.trim()}
              onPress={add}
              style={[center, { width: 41, height: 41, borderRadius: 13, backgroundColor: c.green }]}
            >
              <Icon name="add" color="white" />
            </Tap>
          </View>
          {all.length > 0 && (
            <>
              <View style={between}>
                <T weight="semi" color={c.sub}>
                  {done} / {all.length} {say('checked', 'पूरे', 'কেনা')}
                </T>
                {!!done && (
                  <Tap onPress={() => show(true)}>
                    <T weight="bold" size={14} color={c.accent}>
                      {t('clearChecked')}
                    </T>
                  </Tap>
                )}
              </View>
              <View style={{ height: 5, borderRadius: 6, backgroundColor: c.line }}>
                <View
                  style={{
                    height: 5,
                    width: `${(100 * done) / all.length}%`,
                    borderRadius: 6,
                    backgroundColor: c.accent,
                  }}
                />
              </View>
            </>
          )}
        </View>
        <FlatList
          {...refresh}
          ref={list}
          data={all}
          contentContainerStyle={{ paddingHorizontal: edge, paddingBottom: 30 }}
          keyExtractor={(i) => i.key}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={[row, { borderBottomWidth: 1, borderColor: c.line, gap: 7 }]}>
              <Tap
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.done }}
                onPress={() => {
                  haptic();
                  update({ shopping: all.map((x) => (x === item ? { ...x, done: !x.done } : x)) });
                }}
                style={[row, { gap: 14, paddingVertical: 17, flex: 1 }]}
              >
                <Check on={item.done} />
                <T
                  style={{ flex: 1, textDecorationLine: item.done ? 'line-through' : 'none' }}
                  weight="medium"
                  size={16}
                  color={item.done ? c.muted : c.text}
                >
                  {item.food ? foods[item.food][l] : item.label}
                </T>
                {!!item.amount && (
                  <T size={14} color={c.sub} weight="semi">
                    {qty(item.amount, item.unit, l)}
                  </T>
                )}
              </Tap>
              <CircleButton
                icon="close"
                tint={c.muted}
                size={30}
                label={t('remove')}
                bg="transparent"
                onPress={() => update({ shopping: all.filter((x) => x !== item) })}
              />
            </View>
          )}
          ListEmptyComponent={
            <Empty
              title={t('emptyList')}
              subtitle={t('emptyMsg')}
              icon="basket-outline"
              action={t('explore')}
              onPress={() => nav.navigate('Search')}
            />
          }
        />
        <Sheet open={confirm} onClose={() => show(false)} title={t('clearChecked')}>
          <T color={c.sub} style={{ marginBottom: 22 }}>
            {say(
              'Remove checked items from your grocery list?',
              'चुने हुए सामान को सूची से हटाएँ?',
              'কেনা জিনিসগুলি তালিকা থেকে সরাবেন?',
            )}
          </T>
          <View style={[row, { gap: 12 }]}>
            <Button style={{ flex: 1 }} label={t('cancel')} alt onPress={() => show(false)} />
            <Button
              label={t('clear')}
              style={{ flex: 1 }}
              onPress={() => {
                update({ shopping: all.filter((x) => !x.done) });
                show(false);
              }}
            />
          </View>
        </Sheet>
      </KeyboardAvoidingView>
    </Screen>
  );
}
export function Profile() {
  const { c, t, data, say, l, languages: choose, update } = useKitchen();
  const nav = useNav();
  const { edge } = useLayout(true);
  const [name, setName] = useState(data.name);
  const [editing, setEditing] = useState(false);
  const [credits, setCredits] = useState(false);
  const themes = ['auto', 'light', 'dark'] as const;
  function commit() {
    update({ name: name.trim() });
    setEditing(false);
  }
  return (
    <Screen bottom>
      <Header back title={t('kitchen')} edge={edge} />
      <FlatList
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        data={[1]}
        keyExtractor={() => 'profile'}
        contentContainerStyle={{ paddingHorizontal: edge, paddingBottom: 30 }}
        renderItem={() => (
          <View style={{ gap: 19 }}>
            <View style={[center, { gap: 14, paddingTop: 16 }]}>
              <Image
                source={require('../assets/images/cook.jpg')}
                style={{ width: 98, height: 98, borderRadius: 50 }}
              />
              {editing ? (
                <View style={[row, { gap: 8 }]}>
                  <TextInput
                    value={name}
                    autoFocus
                    onChangeText={setName}
                    returnKeyType="done"
                    maxLength={28}
                    onSubmitEditing={commit}
                    placeholderTextColor={c.muted}
                    placeholder={t('yourName')}
                    style={[
                      {
                        flex: 1,
                        backgroundColor: c.soft,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        color: c.text,
                        fontFamily: tf(l),
                        height: 46,
                        fontSize: 16,
                      },
                      clearOutline,
                    ]}
                  />
                  <Button small label={t('done')} onPress={commit} />
                </View>
              ) : (
                <Tap onPress={() => setEditing(true)} label={t('edit')} style={[row, { gap: 10 }]}>
                  <T weight="serif" size={23}>
                    {data.name || t('cook')}
                  </T>
                  <Icon name="pencil-outline" color={c.accent} size={18} />
                </Tap>
              )}
            </View>
            <View style={[row, { backgroundColor: c.tint, borderRadius: 19, paddingVertical: 19 }]}>
              {[data.saved.length, data.custom.length, data.cooked].map((n, i) => (
                <View key={i} style={[center, { flex: 1, gap: 4 }]}>
                  <T size={22} weight="bold" color={c.accent}>
                    {n}
                  </T>
                  <T color={c.sub} size={13}>
                    {[t('saved'), t('created'), t('cooked')][i]}
                  </T>
                </View>
              ))}
            </View>
            <Tap
              onPress={() => nav.navigate('MealPlan')}
              style={[
                between,
                {
                  backgroundColor: c.surface,
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: c.line,
                  padding: 16,
                },
              ]}
            >
              <View style={[row, { gap: 12, flex: 1 }]}>
                <View style={[center, { width: 42, height: 42, borderRadius: 13, backgroundColor: c.tint }]}>
                  <Icon name="calendar-outline" color={c.accent} size={21} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T weight="bold" size={15} color={c.title}>
                    {t('mealPlan')}
                  </T>
                  <T size={12.5} color={c.muted}>
                    {data.cooked * 18} ml {t('oilSaved').toLowerCase()} · {data.cooked * 144} {t('kcalSaved').toLowerCase()}
                  </T>
                </View>
              </View>
              <Icon name="chevron-forward" color={c.muted} size={18} />
            </Tap>
            <T size={20} weight="serif">
              {t('settings')}
            </T>
            <Tap onPress={() => choose(true)} style={[row, { gap: 12 }]}>
              <Icon name="globe-outline" color={c.accent} />
              <T style={{ flex: 1 }} weight="semi">
                {t('language')}
              </T>
              <T color={c.muted}>{languages[l]}</T>
              <Icon name="chevron-forward" color={c.muted} size={18} />
            </Tap>
            <View style={[row, { gap: 12 }]}>
              <Icon name="chatbubble-ellipses-outline" color={c.accent} />
              <T style={{ flex: 1 }} weight="semi">
                {t('captions')}
              </T>
              <Switch
                accessibilityLabel={t('captions')}
                value={data.cc}
                onValueChange={(cc) => update({ cc })}
                trackColor={{ true: c.green, false: c.line }}
                thumbColor="white"
              />
            </View>
            <View style={[row, { gap: 12 }]}>
              <Icon name="contrast-outline" color={c.accent} />
              <T weight="semi">{t('theme')}</T>
            </View>
            <SelectRow
              options={themes.map((x) => t(x))}
              value={themes.indexOf(data.theme)}
              onChange={(n) => update({ theme: themes[n] })}
            />
            <View
              style={{
                gap: 9,
                padding: 18,
                borderRadius: 18,
                borderColor: c.line,
                borderWidth: 1,
                backgroundColor: c.surface,
              }}
            >
              <View style={[row, { gap: 7 }]}>
                <Icon color={c.accent} name="leaf" />
                <T weight="bold" color={c.accent}>
                  {t('oilFree')}
                </T>
              </View>
              <T color={c.sub} size={14} style={{ lineHeight: 22 }}>
                {say(
                  'No added oil, butter, ghee or cooking spray. We use steam, dry roasting and splashes of water instead. Whole foods may contain natural fats. Choose packaged ingredients without added oils. Calories are estimates per serving.',
                  'तेल, मक्खन, घी या कुकिंग स्प्रे नहीं डालते। हम भाप, सूखी भुनाई और थोड़ा पानी इस्तेमाल करते हैं। भोजन में प्राकृतिक वसा हो सकती है। बिना तेल की पैक सामग्री लें। कैलोरी प्रति हिस्से का अनुमान है।',
                  'তেল, মাখন, ঘি বা রান্নার স্প্রে যোগ করা হয় না। আমরা ভাপ, শুকনো ভাজা ও অল্প জল ব্যবহার করি। খাবারে প্রাকৃতিক ফ্যাট থাকতে পারে। বাড়তি তেলবিহীন উপকরণ নিন। ক্যালরি প্রতি পরিবেশনের আনুমানিক হিসাব।',
                )}
              </T>
            </View>
            <Tap style={between} onPress={() => setCredits(true)}>
              <T weight="semi" color={c.sub}>
                {say('About Swaad', 'स्वाद के बारे में', 'স্বাদ সম্পর্কে')}
              </T>
              <Icon name="chevron-forward" color={c.muted} size={18} />
            </Tap>
          </View>
        )}
      />
      <Sheet open={credits} onClose={() => setCredits(false)} title="Swaad">
        <View style={{ gap: 15 }}>
          <T>
            {say(
              'Recipes and step-by-step animations by Swaad. English narration uses a synthetic voice. Automatic caption timing follows the narration in all three languages.',
              'स्वाद की रेसिपी और एनिमेशन। अंग्रेज़ी में कृत्रिम आवाज़ है। तीनों भाषाओं के कैप्शन उसी के साथ चलते हैं।',
              'স্বাদের রেসিপি ও অ্যানিমেশন। ইংরেজি কণ্ঠ কৃত্রিম। তিন ভাষাতেই ক্যাপশন কণ্ঠের সঙ্গে চলে।',
            )}
          </T>
          <T color={c.sub} size={13}>
            TheMealDB · Piper / LJ Speech · Unsplash
          </T>
          <T color={c.muted} size={13}>
            @ankitsinhaa, @noshcaterers, @17allansfilms, @annapelzer, @khloephoto, @imad8321, @kavar05,
            @prateekjaiswal, @kalindu0waranga, @smakoladka, @zoshuacolah, @shoeibabhn, @jeff28210,
            @rimshaj123, @mehedi012, @sanketshah, @sonika_agarwal, @imattsmart, @mekalluakella, @w_11_mercedes
          </T>
        </View>
      </Sheet>
    </Screen>
  );
}
