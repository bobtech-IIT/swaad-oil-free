import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Lora_700Bold } from '@expo-google-fonts/lora/700Bold';
import { NotoSansBengali_400Regular } from '@expo-google-fonts/noto-sans-bengali/400Regular';
import { NotoSansBengali_700Bold } from '@expo-google-fonts/noto-sans-bengali/700Bold';
import { NotoSansDevanagari_400Regular } from '@expo-google-fonts/noto-sans-devanagari/400Regular';
import { NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari/700Bold';
import { KitchenProvider, useKitchen, haptic, RootScreens, TabScreens } from './lib/kitchen';
import { T, Icon, IconName, Toast, LanguageSheet, Spark } from './components/ui';
import { Home, Search, Videos, Saved } from './screens/Discover';
import { Chef } from './screens/Chef';
import { Groceries, Profile } from './screens/Kitchen';
import { Details, Cooking } from './screens/Recipe';
import { VideoLesson } from './screens/VideoLesson';
import { MealPlan } from './screens/MealPlan';

const Stack = createNativeStackNavigator<RootScreens>();
const Tabs = createBottomTabNavigator<TabScreens>();
const icons: [IconName, IconName][] = [
  ['home-outline', 'home'],
  ['play-circle-outline', 'play-circle'],
  ['sparkles-outline', 'sparkles'],
  ['bookmark-outline', 'bookmark'],
  ['basket-outline', 'basket'],
];

function TabBar({ state, navigation }: BottomTabBarProps) {
  const { c, t, data } = useKitchen();
  const { bottom } = useSafeAreaInsets();
  const labels = [t('home'), t('videos'), t('chef'), t('saved'), t('groceries')];
  return (
    <View
      style={{
        backgroundColor: c.surface,
        borderTopWidth: 1,
        borderTopColor: c.line,
        paddingBottom: Math.max(bottom, Platform.OS === 'web' ? 7 : 3),
        shadowColor: '#1a3826',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.035,
        shadowRadius: 14,
        elevation: 6,
      }}
    >
      <View style={{ flexDirection: 'row', height: 67, alignSelf: 'center', width: '100%', maxWidth: 780 }}>
        {state.routes.map((route, index) => {
          const active = state.index === index,
            color = active ? c.accent : c.tab;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={labels[index]}
              onPress={() => {
                const result = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!active && !result.defaultPrevented) {
                  haptic();
                  navigation.navigate(route.name, route.params);
                }
              }}
              style={({ pressed }) => ({
                flex: 1,
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingBottom: 5,
                opacity: pressed ? 0.7 : 1,
                gap: 4,
              })}
            >
              {index === 2 ? (
                <View style={[styles.chef, { backgroundColor: c.green, borderColor: c.surface }]}>
                  <Spark size={27} color="white" />
                </View>
              ) : (
                <View>
                  <Icon name={icons[index][active ? 1 : 0]} size={25} color={color} />
                  {index === 4 && data.shopping.some((it) => !it.done) && (
                    <View
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: -2,
                        width: 9,
                        height: 9,
                        borderWidth: 1.5,
                        borderColor: c.surface,
                        borderRadius: 9,
                        backgroundColor: c.orange,
                      }}
                    />
                  )}
                </View>
              )}
              <T
                size={11.5}
                weight={active || index === 2 ? 'bold' : 'medium'}
                color={index === 2 ? c.accent : color}
                style={{ lineHeight: 16, flexShrink: 0 }}
                numberOfLines={1}
              >
                {labels[index]}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
function MainTabs() {
  const { c } = useKitchen();
  return (
    <Tabs.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: c.bg },
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="Home" component={Home} />
      <Tabs.Screen name="Videos" component={Videos} />
      <Tabs.Screen name="Chef" component={Chef} />
      <Tabs.Screen name="Saved" component={Saved} />
      <Tabs.Screen name="Groceries" component={Groceries} />
    </Tabs.Navigator>
  );
}
function Router() {
  const { c, ready } = useKitchen();
  const base = c.dark ? DarkTheme : DefaultTheme;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      {!ready ? (
        <ActivityIndicator style={{ flex: 1 }} color={c.accent} />
      ) : (
        <NavigationContainer
          theme={{
            ...base,
            colors: {
              ...base.colors,
              background: c.bg,
              card: c.surface,
              border: c.line,
              text: c.text,
              primary: c.accent,
            },
          }}
        >
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: c.bg },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Search" component={Search} options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="Details" component={Details} />
            <Stack.Screen name="Cooking" component={Cooking} options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen
              name="Lesson"
              component={VideoLesson}
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="Profile" component={Profile} />
            <Stack.Screen name="MealPlan" component={MealPlan} />
          </Stack.Navigator>
          <LanguageSheet />
          <Toast />
        </NavigationContainer>
      )}
    </View>
  );
}
export default function App() {
  const [loaded, error] = useFonts({
    ...Ionicons.font,
    DM: DMSans_400Regular,
    Medium: DMSans_500Medium,
    Semi: DMSans_600SemiBold,
    Bold: DMSans_700Bold,
    LoraBold: Lora_700Bold,
    HI: NotoSansDevanagari_400Regular,
    HIB: NotoSansDevanagari_700Bold,
    BN: NotoSansBengali_400Regular,
    BNB: NotoSansBengali_700Bold,
  });
  if (!loaded && !error)
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#1A6447" />
      </View>
    );
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KitchenProvider>
          <Router />
        </KitchenProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: '#fcfcf8', alignItems: 'center', justifyContent: 'center' },
  chef: {
    width: 60,
    height: 60,
    borderRadius: 31,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#174636',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: -3,
  },
});
