import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { AiProvider, TabScreens, haptic, useKitchen, useLayout, useNav } from '../lib/kitchen';
import { Choice, Creation, foods, Main, mains, photo, Vegetable, veggies } from '../lib/food';
import { defaultChoice, getInspiration, isVeg, parseIdea, styleList } from '../lib/chef';
import { generateAiRecipe } from '../lib/ai';
import {
  between,
  Button,
  center,
  Chip,
  clearOutline,
  DietMark,
  fill,
  Header,
  Icon,
  LangButton,
  Photo,
  row,
  Screen,
  SelectRow,
  Sheet,
  Spark,
  Stepper,
  T,
  Tap,
  tf,
  wrap,
} from '../components/ui';

export function Chef({ route }: BottomTabScreenProps<TabScreens, 'Chef'>) {
  const { data } = useKitchen();
  const previous = data.custom.find((x) => x.id === route.params?.edit);
  const initial = previous
    ? { ...previous, serves: data.portions[previous.id] || previous.serves }
    : defaultChoice;
  return <ChefForm key={route.params?.stamp || 'new'} initial={initial} />;
}
function ChefForm({ initial }: { initial: Choice }) {
  const { data, update, c, t, l, say, toast } = useKitchen();
  const nav = useNav();
  const { edge, w } = useLayout(true);
  const [draft, setDraft] = useState<Choice>(initial);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const aiSettings = data.aiSettings || {
    provider: 'openrouter' as AiProvider,
    openrouterKey: '',
    geminiKey: '',
    openrouterModel: 'openrouter/free',
  };

  function updateAi(part: Partial<typeof aiSettings>) {
    update({ aiSettings: { ...aiSettings, ...part } });
  }

  const providerLabel =
    aiSettings.provider === 'openrouter'
      ? 'OpenRouter'
      : aiSettings.provider === 'gemini'
        ? 'Gemini'
        : say('Offline', 'ऑफ़लाइन', 'অফলাইন');
  const hasByok =
    (aiSettings.provider === 'openrouter' && !!aiSettings.openrouterKey?.trim()) ||
    (aiSettings.provider === 'gemini' && !!aiSettings.geminiKey?.trim());
  function patch(part: Partial<Choice>) {
    setDraft((d) => {
      const next = { ...d, ...part };
      if (part.main || part.veg) next.source = undefined;
      next.veg = next.veg.filter((v) => v !== next.main && (!next.noAlliums || v !== 'onion'));
      return next;
    });
    setErr('');
  }
  function toggle(v: Vegetable) {
    if (!draft.veg.includes(v) && draft.veg.length >= 3) {
      toast(say('Choose up to 3 vegetables', '3 तक सब्ज़ियाँ चुनें', 'সর্বোচ্চ 3টি সবজি বাছুন'));
      return;
    }
    patch({ veg: draft.veg.includes(v) ? draft.veg.filter((k) => k !== v) : [...draft.veg, v] });
  }
  async function inspire() {
    Keyboard.dismiss();
    setLoading(true);
    setErr('');
    try {
      const idea = await getInspiration(draft);
      setDraft(idea);
      setQ('');
      haptic();
    } catch {
      setErr(
        say(
          'Couldn’t find an online match. Try again, or use the options below offline.',
          'ऑनलाइन सुझाव नहीं मिला। फिर कोशिश करें या नीचे से ऑफ़लाइन चुनें।',
          'অনলাইনে মিল পাওয়া যায়নি। আবার চেষ্টা করুন বা নিচে অফলাইনে বাছুন।',
        ),
      );
    } finally {
      setLoading(false);
    }
  }
  async function buildWithAi(promptText: string) {
    Keyboard.dismiss();
    setLoading(true);
    setErr('');
    try {
      const recipe = await generateAiRecipe(
        {
          prompt: promptText,
          serves: draft.serves,
          heat: draft.heat,
          noAlliums: draft.noAlliums,
          vegOnly: isVeg(draft.main),
        },
        aiSettings,
      );
      update((prev) => ({ aiRecipes: [recipe, ...(prev.aiRecipes || [])] }));
      haptic();
      setQ('');
      nav.navigate('Details', { id: recipe.id });
    } catch (e: any) {
      if (e?.name === 'NO_KEY' || e?.message === 'NO_KEY') {
        setErr(
          say(
            'Add your free OpenRouter or Gemini API key in AI Settings (gear icon) to generate unlimited recipes.',
            'असीमित रेसिपी बनाने के लिए AI सेटिंग्स (गियर आइकन) में अपनी मुफ़्त OpenRouter या Gemini कुंजी जोड़ें।',
            'যেকোনো রেসিপি তৈরি করতে AI সেটিংসে (গিয়ার আইকন) আপনার ফ্রি OpenRouter বা Gemini কী যোগ করুন।',
          ),
        );
        setSettingsOpen(true);
      } else {
        setErr(e?.message || say('AI generation failed. Try again or check your API key.', 'AI विफल रहा।', 'AI ব্যর্থ হয়েছে।'));
      }
    } finally {
      setLoading(false);
    }
  }
  function interpret() {
    Keyboard.dismiss();
    if (q.trim() && aiSettings.provider !== 'local') {
      buildWithAi(q.trim());
      return null;
    }
    const next = parseIdea(q, draft);
    if (!next) {
      setErr(
        say(
          'Try a main ingredient or vegetable listed below, or enable OpenRouter/Gemini in Settings.',
          'नीचे दी गई सामग्री लिखें, या सेटिंग्स में OpenRouter/Gemini चुनें।',
          'নিচের উপকরণ লিখুন, অথবা সেটিংসে OpenRouter/Gemini চালু করুন।',
        ),
      );
      return null;
    }
    setDraft(next);
    setQ('');
    setErr('');
    haptic();
    return next;
  }
  function build() {
    if (q.trim() && aiSettings.provider !== 'local') {
      buildWithAi(q.trim());
      return;
    }
    const choice = q.trim() ? interpret() : draft;
    if (!choice) return;
    const config: Creation = { ...choice, id: 'own-' + Date.now() };
    update((prev) => ({ custom: [config, ...prev.custom] }));
    haptic();
    nav.navigate('Details', { id: config.id });
  }
  const heat = ['mild', 'medium', 'hot'] as const;
  return (
    <Screen>
      <Header
        title={t('chef')}
        edge={edge}
        right={
          <View style={[row, { gap: 8 }]}>
            <Tap
              label={say('AI Settings', 'AI सेटिंग्स', 'AI সেটিংস')}
              onPress={() => setSettingsOpen(true)}
              style={[
                row,
                {
                  gap: 6,
                  paddingHorizontal: 11,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: hasByok ? c.tint : c.surface,
                  borderWidth: 1,
                  borderColor: hasByok ? c.accent : c.line,
                },
              ]}
            >
              <Icon name="settings-outline" size={16} color={hasByok ? c.accent : c.text} />
              <T size={12.5} weight="bold" color={hasByok ? c.accent : c.text}>
                {providerLabel}
              </T>
            </Tap>
            <LangButton />
          </View>
        }
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: edge, paddingBottom: 20 }}
          data={[1]}
          keyExtractor={() => 'chef'}
          renderItem={() => (
            <View style={{ gap: 20 }}>
              <View
                style={{
                  minHeight: 128,
                  borderRadius: 21,
                  overflow: 'hidden',
                  padding: 19,
                  justifyContent: 'center',
                  gap: 6,
                  backgroundColor: '#141e18',
                }}
              >
                <Photo source={photo.spices} style={[fill, { left: '26%' }]} />
                <LinearGradient
                  style={fill}
                  colors={['#123e2d', '#143d2ff2', '#14392900']}
                  start={{ x: 0.07, y: 0 }}
                  end={{ x: 0.95, y: 0 }}
                />
                <Spark color="#ffe3a7" />
                <T color="#fff" size={w < 360 ? 20 : 23} weight="serif" style={{ width: '80%' }}>
                  {say('What’s in your kitchen?', 'रसोई में क्या है?', 'রান্নাঘরে কী আছে?')}
                </T>
                <T size={13.5} color="#e7f4e8" style={{ width: '78%' }}>
                  {say(
                    'Turn your ingredients into a custom oil-free recipe.',
                    'अपनी सामग्री से बिना तेल की रेसिपी बनाएँ।',
                    'নিজের উপকরণে তৈরি করুন তেল ছাড়া রেসিপি।',
                  )}
                </T>
              </View>
              <View style={{ gap: 10 }}>
                <View
                  style={[
                    row,
                    {
                      padding: 6,
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: c.line,
                      backgroundColor: c.pill,
                    },
                  ]}
                >
                  <TextInput
                    value={q}
                    onChangeText={(txt) => {
                      setQ(txt);
                      setErr('');
                    }}
                    placeholder={
                      aiSettings.provider !== 'local'
                        ? say(
                            'Ask for any dish, e.g. “broccoli quinoa stir fry”',
                            'कोई भी डिश लिखें, जैसे “ब्रोकली क्विनोआ”',
                            'যেকোনো পদ লিখুন, যেমন “ব্রকলি কিনোয়া”',
                          )
                        : say(
                            'Try “chicken, peas and rice”',
                            'जैसे “चिकन, मटर और चावल”',
                            'যেমন “চিকেন, মটর ও ভাত”',
                          )
                    }
                    placeholderTextColor={c.muted}
                    style={[
                      {
                        fontFamily: tf(l),
                        color: c.text,
                        fontSize: 14.5,
                        flex: 1,
                        minWidth: 0,
                        paddingHorizontal: 9,
                        height: 42,
                      },
                      clearOutline,
                    ]}
                    autoCapitalize="none"
                    returnKeyType="go"
                    onSubmitEditing={interpret}
                  />
                  <Tap
                    onPress={interpret}
                    label={say('Match ingredients', 'सामग्री चुनें', 'উপকরণ মেলান')}
                    style={[center, { backgroundColor: c.green, width: 40, height: 40, borderRadius: 13 }]}
                  >
                    <Icon name="arrow-forward" color="#fff" />
                  </Tap>
                </View>
                <Tap
                  label={t('internet')}
                  onPress={inspire}
                  disabled={loading}
                  style={[row, { alignSelf: 'flex-start', gap: 7, paddingVertical: 4 }]}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color={c.accent} />
                  ) : (
                    <Icon name="globe-outline" color={c.accent} size={18} />
                  )}
                  <T color={c.accent} weight="bold" size={14}>
                    {t('internet')}
                  </T>
                  <Icon name="refresh" color={c.accent} size={16} />
                </Tap>
                {!!err && (
                  <T size={14} color={c.red}>
                    {err}
                  </T>
                )}
                {!!draft.source && (
                  <T size={13.5} color={c.sub}>
                    {say('Ingredient idea from', 'सामग्री का सुझाव', 'উপকরণের ধারণা')} TheMealDB ·{' '}
                    {draft.source}
                  </T>
                )}
              </View>
              <View style={{ gap: 12 }}>
                <View style={between}>
                  <T weight="bold" size={17}>
                    {t('main')}
                  </T>
                  <Tap
                    onPress={() => {
                      setDraft(defaultChoice);
                      setErr('');
                      setQ('');
                    }}
                  >
                    <T weight="semi" size={14} color={c.accent}>
                      {t('reset')}
                    </T>
                  </Tap>
                </View>
                <View style={wrap}>
                  {mains.map((m: Main) => (
                    <Chip
                      key={m}
                      before={<DietMark veg={isVeg(m)} size={14} />}
                      label={
                        m === 'chicken'
                          ? say('Chicken', 'चिकन', 'চিকেন')
                          : m === 'fish'
                            ? say('Fish', 'मछली', 'মাছ')
                            : m === 'chickpeas'
                              ? say('Chickpeas', 'चना', 'ছোলা')
                              : foods[m][l]
                      }
                      onPress={() => patch({ main: m })}
                      active={draft.main === m}
                    />
                  ))}
                </View>
              </View>
              <View style={{ gap: 12 }}>
                <View style={between}>
                  <T weight="bold" size={17}>
                    {t('extras')}
                  </T>
                  <T color={c.muted} size={13}>
                    {draft.veg.length} / 3
                  </T>
                </View>
                <View style={wrap}>
                  {veggies
                    .filter((v) => v !== draft.main && (!draft.noAlliums || v !== 'onion'))
                    .map((v) => (
                      <Chip
                        key={v}
                        active={draft.veg.includes(v)}
                        label={foods[v][l]}
                        onPress={() => toggle(v)}
                      />
                    ))}
                </View>
                {!draft.veg.length && (
                  <T color={c.muted} size={13}>
                    {say(
                      'The chef will pair two vegetables for you.',
                      'शेफ़ दो सब्ज़ियाँ चुनेंगे।',
                      'শেফ দুটো সবজি বেছে নেবেন।',
                    )}
                  </T>
                )}
              </View>
              <View style={{ gap: 12 }}>
                <T weight="bold" size={17}>
                  {t('style')}
                </T>
                <View style={wrap}>
                  {(['best', ...styleList] as const).map((m) => (
                    <Chip
                      key={m}
                      label={t(m)}
                      onPress={() => patch({ style: m })}
                      active={draft.style === m}
                    />
                  ))}
                </View>
              </View>
              <View style={{ gap: 12 }}>
                <T weight="bold" size={17}>
                  {t('heat')}
                </T>
                <SelectRow
                  options={heat.map((k) => t(k))}
                  value={heat.indexOf(draft.heat)}
                  onChange={(i) => patch({ heat: heat[i] })}
                />
              </View>
              <View style={between}>
                <T weight="bold" size={16}>
                  {say('No onion or garlic', 'बिना प्याज़ और लहसुन', 'পেঁয়াজ রসুন ছাড়া')}
                </T>
                <Switch
                  accessibilityLabel={say('No onion or garlic', 'बिना प्याज़ और लहसुन', 'পেঁয়াজ রসুন ছাড়া')}
                  value={!!draft.noAlliums}
                  onValueChange={(noAlliums) => patch({ noAlliums })}
                  trackColor={{ true: c.green, false: c.line }}
                  thumbColor="#fff"
                />
              </View>
              <View style={between}>
                <T weight="bold" size={17}>
                  {t('servings')}
                </T>
                <Stepper value={draft.serves} onChange={(serves) => patch({ serves })} />
              </View>
              <View style={[row, { gap: 9 }]}>
                <Icon color={c.accent} name="leaf-outline" size={19} />
                <T size={13} color={c.muted} style={{ flex: 1 }}>
                  {say(
                    'The chef pairs your selections with pantry staples and an oil-free cooking method, right on your device.',
                    'आपकी पसंद के अनुसार यह फ़ोन पर ही बनाने की विधि चुनता है। ऊपर चुनी हुई सामग्री ही अनुरोध में शामिल होगी।',
                    'আপনার পছন্দ অনুযায়ী ডিভাইসেই রান্নার পদ্ধতি বাছা হয়। উপরে বাছাই করা উপকরণই অনুরোধে থাকবে।',
                  )}
                </T>
              </View>
            </View>
          )}
        />
        <View
          style={{
            paddingHorizontal: edge,
            paddingTop: 11,
            paddingBottom: 20,
            borderTopWidth: 1,
            borderTopColor: c.line,
            backgroundColor: c.bg,
          }}
        >
          <Button
            label={loading ? say('Cooking up recipe...', 'रेसिपी बन रही है...', 'রেসিপি তৈরি হচ্ছে...') : t('generate')}
            icon="sparkles"
            disabled={loading}
            onPress={build}
          />
        </View>
      </KeyboardAvoidingView>

      <Sheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title={say('AI Chef Settings (BYOK)', 'AI शेफ़ सेटिंग्स (BYOK)', 'AI শেফ সেটিংস (BYOK)')}
      >
        <View style={{ gap: 16 }}>
          <T size={13.5} color={c.sub} style={{ lineHeight: 20 }}>
            {say(
              'Choose OpenRouter (free models) or Google Gemini (free tier) and paste your own API key (stored locally on your device) for unlimited oil-free recipes.',
              'असीमित बिना तेल की रेसिपी के लिए OpenRouter या Google Gemini चुनें और अपनी मुफ़्त API कुंजी जोड़ें।',
              'যেকোনো তেল ছাড়া রেসিপির জন্য OpenRouter বা Google Gemini বেছে নিয়ে আপনার ফ্রি API কী দিন।',
            )}
          </T>

          <View style={{ gap: 8 }}>
            <T size={13} weight="bold" color={c.title}>
              {say('AI Provider', 'AI प्रदाता', 'AI প্রোভাইডার')}
            </T>
            <SelectRow
              options={['OpenRouter Free', 'Gemini Free', say('Offline', 'ऑफ़लाइन', 'অফলাইন')]}
              value={['openrouter', 'gemini', 'local'].indexOf(aiSettings.provider)}
              onChange={(idx) => updateAi({ provider: (['openrouter', 'gemini', 'local'] as AiProvider[])[idx] })}
            />
          </View>

          {aiSettings.provider === 'openrouter' && (
            <>
              <View style={{ gap: 8 }}>
                <View style={between}>
                  <T size={13} weight="bold" color={c.title}>
                    OpenRouter API Key (BYOK)
                  </T>
                  <T size={11.5} color={c.accent}>
                    openrouter.ai/keys
                  </T>
                </View>
                <View
                  style={[
                    row,
                    {
                      borderWidth: 1,
                      borderColor: c.line,
                      backgroundColor: c.soft,
                      borderRadius: 13,
                      paddingHorizontal: 12,
                    },
                  ]}
                >
                  <TextInput
                    value={aiSettings.openrouterKey}
                    onChangeText={(openrouterKey) => updateAi({ openrouterKey })}
                    placeholder="sk-or-v1-..."
                    placeholderTextColor={c.muted}
                    secureTextEntry={!showKey}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={[
                      {
                        flex: 1,
                        height: 44,
                        fontFamily: tf(0),
                        fontSize: 14,
                        color: c.text,
                      },
                      clearOutline,
                    ]}
                  />
                  <Tap onPress={() => setShowKey((s) => !s)} hitSlop={8}>
                    <Icon name={showKey ? 'eye-off-outline' : 'eye-outline'} size={19} color={c.muted} />
                  </Tap>
                </View>
              </View>

              <View style={{ gap: 8 }}>
                <T size={13} weight="bold" color={c.title}>
                  {say('Free Model', 'मुफ़्त मॉडल', 'ফ্রি মডেল')}
                </T>
                <TextInput
                  value={aiSettings.openrouterModel}
                  onChangeText={(openrouterModel) => updateAi({ openrouterModel })}
                  placeholder="openrouter/free"
                  placeholderTextColor={c.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[
                    {
                      height: 42,
                      borderWidth: 1,
                      borderColor: c.line,
                      backgroundColor: c.soft,
                      borderRadius: 13,
                      paddingHorizontal: 12,
                      fontFamily: tf(0),
                      fontSize: 13.5,
                      color: c.text,
                    },
                    clearOutline,
                  ]}
                />
                <View style={wrap}>
                  {[
                    'openrouter/free',
                    'google/gemma-3-27b-it:free',
                    'meta-llama/llama-3.3-70b-instruct:free',
                  ].map((m) => (
                    <Chip
                      key={m}
                      label={m.replace(':free', '')}
                      active={aiSettings.openrouterModel === m}
                      onPress={() => updateAi({ openrouterModel: m })}
                    />
                  ))}
                </View>
              </View>
            </>
          )}

          {aiSettings.provider === 'gemini' && (
            <>
              <View style={{ gap: 8 }}>
                <View style={between}>
                  <T size={13} weight="bold" color={c.title}>
                    Gemini API Key (BYOK)
                  </T>
                  <T size={11.5} color={c.accent}>
                    aistudio.google.com/apikey
                  </T>
                </View>
                <View
                  style={[
                    row,
                    {
                      borderWidth: 1,
                      borderColor: c.line,
                      backgroundColor: c.soft,
                      borderRadius: 13,
                      paddingHorizontal: 12,
                    },
                  ]}
                >
                  <TextInput
                    value={aiSettings.geminiKey}
                    onChangeText={(geminiKey) => updateAi({ geminiKey })}
                    placeholder="AIza..."
                    placeholderTextColor={c.muted}
                    secureTextEntry={!showKey}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={[
                      {
                        flex: 1,
                        height: 44,
                        fontFamily: tf(0),
                        fontSize: 14,
                        color: c.text,
                      },
                      clearOutline,
                    ]}
                  />
                  <Tap onPress={() => setShowKey((s) => !s)} hitSlop={8}>
                    <Icon name={showKey ? 'eye-off-outline' : 'eye-outline'} size={19} color={c.muted} />
                  </Tap>
                </View>
              </View>
              <View style={{ gap: 8 }}>
                <T size={13} weight="bold" color={c.title}>
                  {say('Free Model', 'मुफ़्त मॉडल', 'ফ্রি মডেল')}
                </T>
                <View style={wrap}>
                  {[
                    'gemini-3.5-flash',
                    'gemini-3.6-flash',
                    'gemini-3.8-flash',
                    'gemini-3.5-flash-lite',
                  ].map((m) => (
                    <Chip
                      key={m}
                      label={m}
                      active={(aiSettings.geminiModel || 'gemini-3.5-flash') === m}
                      onPress={() => updateAi({ geminiModel: m })}
                    />
                  ))}
                </View>
              </View>
            </>
          )}

          <Button
            label={t('done')}
            onPress={() => {
              setSettingsOpen(false);
              toast(say('AI settings saved', 'AI सेटिंग्स सेव हुईं', 'AI সেটিংস সংরক্ষিত'));
            }}
          />
        </View>
      </Sheet>
    </Screen>
  );
}
