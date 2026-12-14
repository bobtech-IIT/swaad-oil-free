import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import Animated, {
  FadeInDown,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { Image, ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { codes, Lang, languages } from '../lib/strings';
import { useKitchen, useLayout, useNav, haptic } from '../lib/kitchen';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center' };
export const between: ViewStyle = { ...row, justifyContent: 'space-between' };
export const wrap: ViewStyle = { ...row, flexWrap: 'wrap', gap: 9 };
export const center: ViewStyle = { justifyContent: 'center', alignItems: 'center' };
export const fill = StyleSheet.absoluteFill;
export const shadow: ViewStyle = {
  shadowColor: '#182b1f',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.1,
  shadowRadius: 7,
  elevation: 3,
};
export const clearOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : {};
type Weight = 'regular' | 'medium' | 'semi' | 'bold' | 'serif';
const fonts = { regular: 'DM', medium: 'Medium', semi: 'Semi', bold: 'Bold', serif: 'LoraBold' };
export function tf(l: Lang, w: Weight = 'regular') {
  return l ? (l === 1 ? 'HI' : 'BN') + (['semi', 'bold', 'serif'].includes(w) ? 'B' : '') : fonts[w];
}
export function T({
  size = 15,
  weight = 'regular',
  color,
  style,
  children,
  ...props
}: TextProps & { size?: number; weight?: Weight; color?: string }) {
  const { c } = useKitchen();
  const text = Array.isArray(children) ? children.join('') : String(children);
  const l: Lang = /[\u0980-\u09ff]/.test(text) ? 2 : /[\u0900-\u097f]/.test(text) ? 1 : 0;
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: tf(l, weight),
          color: color || c.text,
          fontSize: size,
          includeFontPadding: false,
          lineHeight: Math.round(size * (l ? 1.49 : weight === 'serif' ? 1.24 : 1.36)),
          letterSpacing: weight === 'serif' && !l ? -0.55 : 0,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Icon({
  name,
  size = 22,
  color,
  style,
}: {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  const { c } = useKitchen();
  return <Ionicons name={name} size={size} color={color || c.text} style={style} accessible={false} />;
}
export function Spark({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill={color}>
      <Path d="M13 4C15.4 13.1 16.9 14.6 26 17C16.9 19.5 15.4 21 13 30C10.5 21 9 19.5 0 17C9 14.6 10.5 13.1 13 4Z" />
      <Path d="M25 0C26.2 4.7 27.2 5.7 32 7C27.2 8.3 26.2 9.3 25 14C23.7 9.3 22.7 8.3 18 7C22.7 5.7 23.7 4.7 25 0ZM26 22C27 25 27.7 25.9 31 27C27.7 28.1 27 28.8 26 32C25 28.8 24.2 28.1 21 27C24.2 25.9 25 25 26 22Z" />
    </Svg>
  );
}
export function Sliders({ color = '#fff' }: { color?: string }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={1.85}
      stroke={color}
      strokeLinecap="round"
    >
      <Path d="M3 7h3M11 7h10M3 17h10M18 17h3" />
      <Circle cx={8.5} cy={7} r={2.5} />
      <Circle cx={15.5} cy={17} r={2.5} />
    </Svg>
  );
}
export function Photo({
  source,
  style,
  position = 'center',
  shade = false,
}: {
  source: ImageSource | number;
  style?: StyleProp<ViewStyle>;
  position?: string;
  shade?: boolean;
}) {
  const [bad, setBad] = useState(false);
  const { c } = useKitchen();
  return (
    <View pointerEvents="none" style={[{ overflow: 'hidden', backgroundColor: c.soft }, style]}>
      {bad ? (
        <View style={[fill, center]}>
          <Icon name="restaurant-outline" color={c.muted} size={34} />
        </View>
      ) : (
        <Image
          source={source}
          style={fill}
          contentPosition={position as 'center'}
          contentFit="cover"
          transition={130}
          onError={() => setBad(true)}
          cachePolicy="memory-disk"
        />
      )}
      {shade && <LinearGradient colors={['rgba(0,0,0,.25)', 'transparent', 'rgba(0,0,0,.3)']} style={fill} />}
    </View>
  );
}
export function Tap({
  style,
  label,
  children,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...props}
      style={({ pressed }) => [style, { opacity: props.disabled ? 0.48 : pressed ? 0.7 : 1 }]}
    >
      {children}
    </Pressable>
  );
}
export function CircleButton({
  icon,
  onPress,
  label,
  size = 40,
  tint,
  bg,
  style,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  size?: number;
  tint?: string;
  bg?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useKitchen();
  return (
    <Tap
      label={label}
      hitSlop={6}
      onPress={onPress}
      style={[
        { width: size, height: size, borderRadius: size, backgroundColor: bg || c.surface },
        center,
        style,
      ]}
    >
      <Icon name={icon} size={size > 38 ? 23 : 19} color={tint || c.text} />
    </Tap>
  );
}
export function Button({
  label,
  onPress,
  icon,
  alt = false,
  small = false,
  disabled,
  loading,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  alt?: boolean;
  small?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useKitchen(),
    color = alt ? c.accent : '#fff';
  return (
    <Tap
      disabled={disabled || loading}
      onPress={onPress}
      label={label}
      style={[
        row,
        {
          justifyContent: 'center',
          backgroundColor: alt ? c.tint : c.green,
          borderRadius: small ? 13 : 16,
          gap: 8,
          minHeight: small ? 43 : 54,
          paddingVertical: 10,
          paddingHorizontal: small ? 15 : 20,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : icon ? (
        <Icon name={icon} color={color} size={small ? 18 : 21} />
      ) : null}
      <T weight="bold" color={color} size={small ? 14 : 16} style={{ flexShrink: 1, textAlign: 'center' }}>
        {label}
      </T>
    </Tap>
  );
}
export function Bookmark({
  id,
  style,
  size = 33,
  glass = false,
}: {
  id: string;
  style?: StyleProp<ViewStyle>;
  size?: number;
  glass?: boolean;
}) {
  const { bookmark, data, t } = useKitchen(),
    saved = data.saved.includes(id),
    scale = useSharedValue(1);
  const ani = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <Tap
      label={t(saved ? 'unsave' : 'save')}
      hitSlop={5}
      onPress={(e) => {
        e.stopPropagation();
        scale.set(
          withSequence(
            withTiming(0.72, { duration: 80 }),
            withTiming(1.13, { duration: 100 }),
            withTiming(1, { duration: 100 }),
          ),
        );
        bookmark(id);
      }}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size,
          backgroundColor: glass ? 'rgba(25,26,20,.42)' : 'rgba(255,255,255,.95)',
          borderColor: 'rgba(255,255,255,.58)',
          borderWidth: glass ? 1 : 0,
        },
        center,
        style,
      ]}
    >
      <Animated.View style={ani}>
        <Icon
          name={saved ? 'bookmark' : 'bookmark-outline'}
          color={saved ? (glass ? '#ffdc8b' : '#156246') : glass ? '#fff' : '#202b23'}
          size={size * 0.565}
        />
      </Animated.View>
    </Tap>
  );
}
export function DietMark({
  veg,
  size = 16,
  boxed = false,
}: {
  veg: boolean;
  size?: number;
  boxed?: boolean;
}) {
  const col = veg ? '#249449' : '#c9422e';
  return (
    <View style={[center, boxed && { borderRadius: 5, backgroundColor: '#fff', padding: 3 }]}>
      <View
        style={[
          center,
          {
            width: size,
            height: size,
            borderColor: col,
            borderWidth: 1.35,
            borderRadius: 3,
            backgroundColor: '#fff',
          },
        ]}
      >
        <View style={{ width: size * 0.5, height: size * 0.5, backgroundColor: col, borderRadius: 10 }} />
      </View>
    </View>
  );
}
export function Chip({
  active = false,
  onPress,
  label,
  before,
  style,
}: {
  active?: boolean;
  onPress: () => void;
  label: string;
  before?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useKitchen();
  return (
    <Tap
      accessibilityState={{ selected: active }}
      label={label}
      onPress={onPress}
      style={[
        row,
        {
          paddingHorizontal: 15,
          gap: 7,
          minHeight: 39,
          paddingVertical: 7,
          borderRadius: 30,
          borderWidth: 1,
          backgroundColor: active ? c.green : c.pill,
          borderColor: active ? c.green : c.line,
        },
        style,
      ]}
    >
      {before}
      <T weight={active ? 'bold' : 'semi'} size={14} color={active ? '#fff' : c.text}>
        {label}
      </T>
    </Tap>
  );
}
export function SelectRow({
  value,
  options,
  onChange,
}: {
  value: number;
  options: string[];
  onChange: (idx: number) => void;
}) {
  const { c } = useKitchen();
  return (
    <View style={[row, { backgroundColor: c.soft, borderRadius: 15, padding: 4 }]}>
      {options.map((title, i) => (
        <Tap
          label={title}
          key={title}
          accessibilityState={{ selected: i === value }}
          onPress={() => onChange(i)}
          style={[
            center,
            { borderRadius: 12, flex: 1, paddingVertical: 8, minHeight: 40 },
            i === value && {
              backgroundColor: c.surface,
              shadowColor: '#152d22',
              shadowRadius: 3,
              shadowOpacity: 0.075,
              shadowOffset: { width: 0, height: 2 },
              elevation: 1,
            },
          ]}
        >
          <T
            size={14}
            weight={i === value ? 'bold' : 'medium'}
            color={i === value ? c.accent : c.muted}
            style={{ textAlign: 'center' }}
          >
            {title}
          </T>
        </Tap>
      ))}
    </View>
  );
}
export function Stepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const { c, t } = useKitchen();
  return (
    <View style={[row, { backgroundColor: c.tint, borderRadius: 20, paddingHorizontal: 3 }]}>
      {[-1, 0, 1].map((d) =>
        d === 0 ? (
          <T key="value" weight="bold" color={c.accent} style={{ minWidth: 26, textAlign: 'center' }}>
            {value}
          </T>
        ) : (
          <Tap
            key={d}
            label={t(d < 0 ? 'less' : 'more')}
            disabled={value + d < 1 || value + d > 10}
            onPress={() => {
              haptic();
              onChange(value + d);
            }}
            style={[center, { width: 34, height: 37 }]}
          >
            <Icon name={d < 0 ? 'remove' : 'add'} size={19} color={c.accent} />
          </Tap>
        ),
      )}
    </View>
  );
}
export function LangButton() {
  const { c, l, languages: open, t } = useKitchen();
  return (
    <Tap
      onPress={() => open(true)}
      label={t('language')}
      style={[
        row,
        {
          borderRadius: 30,
          borderColor: c.line,
          borderWidth: 1,
          backgroundColor: c.pill,
          paddingHorizontal: 11,
          height: 37,
          gap: 5,
        },
      ]}
    >
      <Icon name="globe-outline" size={18} />
      <T size={13.5} weight="semi">
        {codes[l]}
      </T>
      <Icon name="chevron-down" size={14} />
    </Tap>
  );
}
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const { c, t } = useKitchen();
  const { bottom, top } = useSafeAreaInsets();
  const { height } = useLayout();
  return (
    <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          alignItems: 'center',
          backgroundColor: 'rgba(12,23,16,.43)',
        }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable accessibilityLabel={t('close')} style={fill} onPress={onClose} />
        <Animated.View
          entering={SlideInDown.duration(240)}
          style={{
            width: '100%',
            maxWidth: 590,
            backgroundColor: c.surface,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingHorizontal: 23,
            paddingBottom: Math.max(24, bottom + 8),
            maxHeight: height - top - 15,
          }}
        >
          <View
            style={{
              height: 4,
              borderRadius: 8,
              width: 38,
              backgroundColor: c.line,
              marginTop: 11,
              alignSelf: 'center',
            }}
          />
          <View style={[between, { marginTop: 14, marginBottom: 17 }]}>
            <T weight="serif" size={23} style={{ flex: 1 }}>
              {title}
            </T>
            <CircleButton icon="close" label={t('close')} bg={c.soft} size={34} onPress={onClose} />
          </View>
          <FlatList
            data={[1]}
            style={{ flexGrow: 0 }}
            keyExtractor={() => 'sheet'}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            renderItem={() => <View style={{ paddingBottom: 4 }}>{children}</View>}
          />
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function Languages({ active, onSelect }: { active: Lang; onSelect: (l: Lang) => void }) {
  const { c } = useKitchen();
  return (
    <View style={{ gap: 11 }}>
      {languages.map((label, i) => (
        <Tap
          key={label}
          label={label}
          onPress={() => onSelect(i as Lang)}
          style={[
            between,
            {
              paddingHorizontal: 17,
              paddingVertical: 16,
              borderWidth: 1,
              borderColor: active === i ? c.accent : c.line,
              borderRadius: 16,
              backgroundColor: active === i ? c.tint : c.surface,
            },
          ]}
        >
          <View style={[row, { gap: 12 }]}>
            <T color={c.muted} weight="bold" size={12}>
              {codes[i]}
            </T>
            <T weight="semi" size={17}>
              {label}
            </T>
          </View>
          <Icon
            name={active === i ? 'checkmark-circle' : 'ellipse-outline'}
            color={active === i ? c.accent : c.line}
          />
        </Tap>
      ))}
    </View>
  );
}
export function LanguageSheet() {
  const { l, update, t, languageOpen, languages: show } = useKitchen();
  return (
    <Sheet open={languageOpen} onClose={() => show(false)} title={t('selectLang')}>
      <Languages
        active={l}
        onSelect={(lang) => {
          haptic();
          update({ lang });
          show(false);
        }}
      />
    </Sheet>
  );
}
export function Toast() {
  const { message, c } = useKitchen();
  const { bottom } = useSafeAreaInsets();
  return message ? (
    <Animated.View
      pointerEvents="none"
      entering={FadeInDown.duration(160)}
      style={[
        row,
        shadow,
        {
          alignSelf: 'center',
          position: 'absolute',
          bottom: bottom + 94,
          backgroundColor: c.dark ? '#e1eee7' : '#1e392e',
          borderRadius: 30,
          paddingHorizontal: 19,
          paddingVertical: 13,
          gap: 8,
          maxWidth: '88%',
        },
      ]}
    >
      <Icon name="checkmark-circle" size={20} color={c.dark ? '#125337' : '#a8e4b2'} />
      <T color={c.dark ? '#13271f' : '#fff'} weight="semi" size={14} style={{ flexShrink: 1 }}>
        {message}
      </T>
    </Animated.View>
  ) : null;
}
export function Header({
  title,
  back = false,
  right,
  edge,
}: {
  title: string;
  back?: boolean;
  right?: React.ReactNode;
  edge?: number;
}) {
  const { c, t } = useKitchen();
  const nav = useNav(),
    layout = useLayout();
  return (
    <View style={[row, { gap: 12, paddingVertical: back ? 13 : 19, paddingHorizontal: edge ?? layout.edge }]}>
      {back && (
        <CircleButton icon="chevron-back" size={39} bg={c.soft} label={t('back')} onPress={nav.goBack} />
      )}
      <T weight="serif" color={c.title} size={back ? 23 : 29} style={{ flex: 1 }}>
        {title}
      </T>
      {right}
    </View>
  );
}
export function Screen({ children, bottom = false }: { children: React.ReactNode; bottom?: boolean }) {
  const { c } = useKitchen();
  const focus = useIsFocused();
  const hidden = Platform.OS === 'web' && !focus ? ({ visibility: 'hidden' } as ViewStyle) : null;
  return (
    <SafeAreaView
      style={[{ flex: 1, backgroundColor: c.bg }, hidden]}
      edges={bottom ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}
    >
      {children}
    </SafeAreaView>
  );
}
export function Empty({
  icon,
  title,
  subtitle,
  action,
  onPress,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  action?: string;
  onPress?: () => void;
}) {
  const { c } = useKitchen();
  return (
    <View
      style={[
        center,
        { paddingVertical: 54, alignSelf: 'center', maxWidth: 360, paddingHorizontal: 18, gap: 11 },
      ]}
    >
      <View
        style={[
          center,
          { backgroundColor: c.tint, width: 79, height: 79, borderRadius: 50, marginBottom: 7 },
        ]}
      >
        <Icon name={icon} size={34} color={c.accent} />
      </View>
      <T size={22} weight="serif" style={{ textAlign: 'center' }}>
        {title}
      </T>
      <T color={c.muted} style={{ textAlign: 'center', lineHeight: 22 }}>
        {subtitle}
      </T>
      {!!action && onPress && <Button label={action} onPress={onPress} style={{ marginTop: 12 }} small />}
    </View>
  );
}
export function Check({ on }: { on: boolean }) {
  const { c } = useKitchen();
  return (
    <View
      style={[
        center,
        {
          width: 22,
          height: 22,
          borderRadius: 7,
          borderColor: on ? c.green : c.muted + '88',
          backgroundColor: on ? c.green : 'transparent',
          borderWidth: 1.4,
        },
      ]}
    >
      {on && <Icon name="checkmark" size={17} color="#fff" />}
    </View>
  );
}
export function useRefresh(callback?: () => void) {
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    callback?.();
    setTimeout(() => setRefreshing(false), 420);
  }, [callback]);
  return { refreshing, onRefresh };
}
