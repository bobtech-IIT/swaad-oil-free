import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, GestureResponderEvent, Platform, Pressable, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { VideoView, useVideoPlayer, type VideoPlayer } from 'expo-video';
import { useEvent, useEventListener } from 'expo';
import { Asset } from 'expo-asset';
import { RootScreens, useKitchen, useLayout } from '../lib/kitchen';
import { photo, Recipe } from '../lib/food';
import { textStep } from '../lib/recipes';
import { captions, timeline } from '../lib/video';
import { clock, Lang, languages } from '../lib/strings';
import {
  Bookmark,
  Button,
  center,
  fill,
  Header,
  Icon,
  Languages,
  Photo,
  row,
  Screen,
  Sheet,
  T,
  Tap,
} from '../components/ui';

function Scrubber({ pos, total, seek }: { pos: number; total: number; seek: (s: number) => void }) {
  const { say } = useKitchen();
  const width = useRef(0);
  const [preview, setPreview] = useState<number | null>(null);
  function update(e: GestureResponderEvent, commit = false) {
    const x = e.nativeEvent.locationX;
    if (!width.current || !Number.isFinite(x)) {
      if (commit) setPreview(null);
      return;
    }
    const time = Math.max(0, Math.min(1, x / width.current)) * total;
    if (commit) {
      seek(time);
      setPreview(null);
    } else setPreview(time);
  }
  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={say('Seek', 'समय बदलें', 'সময় বদলান')}
      accessibilityValue={{ min: 0, max: Math.round(total), now: Math.round(preview ?? pos) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => seek(pos + (e.nativeEvent.actionName === 'increment' ? 5 : -5))}
      onLayout={(e) => {
        width.current = e.nativeEvent.layout.width;
      }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={(e) => update(e)}
      onResponderMove={(e) => update(e)}
      onResponderRelease={(e) => update(e, true)}
      onResponderTerminate={() => setPreview(null)}
      style={{ flex: 1, height: 36, justifyContent: 'center', cursor: 'pointer' }}
    >
      <View pointerEvents="none" style={{ height: 4, borderRadius: 5, backgroundColor: '#626b65' }}>
        <View
          style={{
            height: 4,
            borderRadius: 5,
            width: `${Math.min(100, ((preview ?? pos) / total) * 100)}%`,
            backgroundColor: '#89dda6',
          }}
        >
          <View
            style={{
              width: 12,
              height: 12,
              borderRadius: 9,
              position: 'absolute',
              top: -4,
              right: -6,
              backgroundColor: '#fff',
            }}
          />
        </View>
      </View>
    </View>
  );
}
// Expo's video handle is an imperative native object, separate from React state.
function setPlayback(
  p: VideoPlayer,
  patch: Partial<Pick<VideoPlayer, 'currentTime' | 'muted' | 'playbackRate' | 'timeUpdateEventInterval'>>,
) {
  if (patch.currentTime !== undefined) p.currentTime = patch.currentTime;
  if (patch.muted !== undefined) p.muted = patch.muted;
  if (patch.playbackRate !== undefined) p.playbackRate = patch.playbackRate;
  if (patch.timeUpdateEventInterval !== undefined) p.timeUpdateEventInterval = patch.timeUpdateEventInterval;
}
function Player({ r, read, retry }: { r: Recipe; read: () => void; retry: () => void }) {
  const { data, c, t, l, say, update } = useKitchen();
  const { edge, w, height } = useLayout(true);
  const track = useMemo(() => timeline(r), [r]);
  const { asset, total, segments } = track;
  const source = useMemo(
    () => (Platform.OS === 'web' ? { uri: Asset.fromModule(asset).uri } : asset),
    [asset],
  );
  const player = useVideoPlayer(source, (p) => {
    p.timeUpdateEventInterval = 0.08;
  });
  const [lang, setLang] = useState<Lang>(l);
  const [options, show] = useState(false);
  const [pos, setPos] = useState(0);
  const [mute, setMute] = useState(false);
  const [ended, end] = useState(false);
  const [speed, setSpeed] = useState(1);
  const clip = useRef(0);
  const lastSeek = useRef<{ to: number; time: number } | null>(null);
  const complete = useRef(false);
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  function finish() {
    complete.current = true;
    end(true);
    setPos(total);
  }
  function seek(n: number) {
    if (!Number.isFinite(n) || status === 'error') return;
    const target = Math.min(total - 0.22, Math.max(0, n));
    const i = Math.max(0, segments.filter((s) => s.at <= target + 0.0001).length - 1);
    const to = segments[i].source + (target - segments[i].at);
    complete.current = false;
    clip.current = i;
    lastSeek.current = { to, time: Date.now() };
    setPlayback(player, { currentTime: to });
    end(false);
    setPos(target);
  }
  useEventListener(player, 'playToEnd', finish);
  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (complete.current || !Number.isFinite(currentTime)) return;
    const pending = lastSeek.current;
    if (pending && Date.now() - pending.time < 1200 && Math.abs(currentTime - pending.to) > 1) return;
    lastSeek.current = null;
    const section = segments[clip.current];
    const delta = currentTime - section.source;
    if (delta < -0.2) return;
    if (r.config && player.playing && delta >= section.length - 0.1) {
      const next = segments[clip.current + 1];
      if (next) seek(next.at);
      else {
        player.pause();
        finish();
      }
    } else setPos(Math.min(total, section.at + Math.max(0, delta)));
  });
  useEffect(
    () => () => {
      if (Platform.OS === 'web') setPlayback(player, { timeUpdateEventInterval: 0 });
    },
    [player],
  );
  useFocusEffect(
    useCallback(() => {
      player.play();
      return () => {
        if (Platform.OS === 'web') player.pause();
      };
    }, [player]),
  );
  const transcript = useMemo(() => captions(r, lang, track), [r, lang, track]);
  const cue = Math.max(0, transcript.filter((x) => x.at <= pos + 0.001).length - 1);
  const current = Math.max(0, Math.floor((cue - 1) / 2));
  function toggle() {
    if (ended) {
      seek(0);
      player.play();
    } else if (isPlaying) player.pause();
    else player.play();
  }
  const vh = Math.min((w * 9) / 16, height * 0.36);
  const paused = !isPlaying && status === 'readyToPlay';
  return (
    <>
      <Header title={t('lesson')} edge={edge} back right={<Bookmark id={r.id} size={38} />} />
      <View style={{ paddingHorizontal: edge }}>
        <View style={{ backgroundColor: '#0e1511', borderRadius: 21, overflow: 'hidden' }}>
          <View style={{ height: vh, overflow: 'hidden' }}>
            <VideoView
              player={player}
              style={{ width: '100%', height: '100%' }}
              nativeControls={false}
              playsInline
              contentFit="contain"
              surfaceType="textureView"
            />
            {(status === 'idle' || status === 'loading' || status === 'error') && (
              <Photo source={photo[r.photo]} style={fill} shade />
            )}
            {status === 'error' ? (
              <View style={[fill, center, { gap: 12, backgroundColor: 'rgba(0,0,0,.58)' }]}>
                <T color="white">{t('videoFail')}</T>
                <Button small onPress={retry} label={t('retry')} />
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t(ended ? 'replay' : isPlaying ? 'pause' : 'play')}
                onPress={toggle}
                style={[fill, center]}
              >
                {paused && (
                  <View
                    style={[
                      center,
                      { width: 54, height: 54, borderRadius: 30, backgroundColor: 'rgba(11,25,18,.75)' },
                    ]}
                  >
                    <Icon name={ended ? 'refresh' : 'play'} color="#fff" size={28} />
                  </View>
                )}
                {(status === 'loading' || status === 'idle') && (
                  <ActivityIndicator size="large" color="white" />
                )}
              </Pressable>
            )}
            {data.cc && status !== 'error' && (
              <View
                pointerEvents="none"
                style={{ position: 'absolute', left: 10, right: 10, bottom: 9, alignItems: 'center' }}
              >
                <T
                  accessibilityLiveRegion="polite"
                  weight="semi"
                  color="white"
                  size={w > 530 ? 17 : 13.5}
                  style={{
                    backgroundColor: 'rgba(5,8,5,.85)',
                    borderRadius: 7,
                    textAlign: 'center',
                    paddingVertical: 5,
                    paddingHorizontal: 9,
                    overflow: 'hidden',
                  }}
                >
                  {transcript[cue].line}
                </T>
              </View>
            )}
          </View>
          <View style={[row, { paddingHorizontal: 13, height: 49, gap: 11 }]}>
            <Tap label={t(ended ? 'replay' : isPlaying ? 'pause' : 'play')} hitSlop={6} onPress={toggle}>
              <Icon name={ended ? 'refresh' : isPlaying ? 'pause' : 'play'} size={21} color="#fff" />
            </Tap>
            <T color="#fff" size={11.5} weight="medium">
              {clock(ended ? Math.round(total) : pos)}
            </T>
            <Scrubber pos={pos} total={total} seek={seek} />
            <T color="#fff" size={11.5}>
              {clock(Math.round(total))}
            </T>
            <Tap
              hitSlop={5}
              label={t('sound')}
              onPress={() => {
                setPlayback(player, { muted: !mute });
                setMute(!mute);
              }}
            >
              <Icon name={mute ? 'volume-mute' : 'volume-high'} color="#fff" size={19} />
            </Tap>
            <Tap
              hitSlop={5}
              label={t('captions')}
              accessibilityState={{ selected: data.cc }}
              onPress={() => update({ cc: !data.cc })}
              style={{
                borderWidth: 1.4,
                borderColor: '#fff',
                borderRadius: 4,
                backgroundColor: data.cc ? 'white' : 'transparent',
                paddingHorizontal: 3,
              }}
            >
              <T color={data.cc ? '#10251b' : '#fff'} size={12} weight="bold">
                CC
              </T>
            </Tap>
          </View>
        </View>
      </View>
      <FlatList
        data={r.steps}
        showsVerticalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ paddingHorizontal: edge, paddingBottom: 28 }}
        ListHeaderComponent={
          <View style={{ gap: 14, paddingTop: 17, paddingBottom: 16 }}>
            <T weight="serif" size={24}>
              {r.title[l]}
            </T>
            <View style={[row, { gap: 8, justifyContent: 'space-between', flexWrap: 'wrap' }]}>
              <Tap
                label={t('captionLang')}
                onPress={() => show(true)}
                style={[row, { gap: 6, paddingVertical: 8 }]}
              >
                <Icon name="language-outline" size={19} color={c.accent} />
                <T size={14} color={c.accent} weight="semi">
                  CC · {languages[lang]}
                </T>
                <Icon name="chevron-down" color={c.accent} size={14} />
              </Tap>
              <Tap
                label={say('Playback speed', 'वीडियो की गति', 'ভিডিওর গতি')}
                onPress={() => {
                  const rate = speed === 1.5 ? 0.75 : speed + 0.25;
                  setPlayback(player, { playbackRate: rate });
                  setSpeed(rate);
                }}
                style={[center, { minWidth: 46, minHeight: 36, borderRadius: 12, backgroundColor: c.soft }]}
              >
                <T weight="semi" size={13.5}>
                  {speed}×
                </T>
              </Tap>
              <Button label={t('read')} icon="book-outline" small alt onPress={read} />
            </View>
            <T weight="bold" size={17}>
              {t('steps')}
            </T>
          </View>
        }
        renderItem={({ item, index }) => (
          <Tap
            onPress={() => {
              seek(transcript[index * 2 + 1].at);
              player.play();
            }}
            style={{
              flexDirection: 'row',
              gap: 12,
              padding: 14,
              borderRadius: 15,
              marginBottom: 9,
              backgroundColor: current === index ? c.tint : c.surface,
              borderColor: current === index ? c.accent : c.line,
              borderWidth: 1,
            }}
          >
            <View style={{ gap: 5, alignItems: 'center' }}>
              <Icon
                name={current === index && isPlaying ? 'volume-medium' : 'play-circle-outline'}
                color={c.accent}
                size={23}
              />
              <T color={c.accent} size={12} weight="bold">
                {clock(transcript[index * 2 + 1].at)}
              </T>
            </View>
            <T color={current === index ? c.text : c.sub} weight="medium" style={{ flex: 1, lineHeight: 22 }}>
              {textStep(item, l)}
            </T>
          </Tap>
        )}
      />
      <Sheet title={t('captionLang')} open={options} onClose={() => show(false)}>
        <Languages
          active={lang}
          onSelect={(v) => {
            setLang(v);
            update({ cc: true });
            show(false);
          }}
        />
      </Sheet>
    </>
  );
}
export function VideoLesson({ route, navigation }: NativeStackScreenProps<RootScreens, 'Lesson'>) {
  const { recipe } = useKitchen();
  const r = recipe(route.params.id);
  const [key, setKey] = useState(0);
  return (
    <Screen bottom>
      <Player
        r={r}
        key={key}
        retry={() => setKey(key + 1)}
        read={() =>
          route.params.fromDetails ? navigation.goBack() : navigation.replace('Details', { id: r.id })
        }
      />
    </Screen>
  );
}
