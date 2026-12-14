import cuts from '../assets/films/cuts.json';
import timings from '../assets/films/cues.json';
import { planOf } from './chef';
import { movies, Recipe } from './food';
import { Lang } from './strings';

// Rendered-in-advance shots in a single, keyframe-indexed reel. The edit list is
// built on the device, so a custom dish needs no upload or rendering service.
const reel = require('../assets/films/custom.mp4');
type Segment = { at: number; source: number; length: number };
export type Timeline = { asset: number; total: number; voiceMarks: number[]; segments: Segment[] };

export function timeline(r: Recipe): Timeline {
  if (r.movie) {
    const speech = timings[r.movie];
    return {
      asset: movies[r.movie],
      total: speech.length,
      voiceMarks: speech.cues.map((row) => Number(row[0])),
      segments: [{ at: 0, source: 0, length: speech.length }],
    };
  }
  const { main, noAlliums } = r.config!;
  const { st, prepTime } = planOf(r.config!);
  const order: (keyof typeof cuts)[] = [
    'start',
    'chop',
    `prep${main}`,
    'cumin',
    noAlliums ? 'ginger' : 'aromatics',
    'spice',
    `steam${prepTime}`,
    st === 'curry' ? 'sauce' : 'dry',
    `main${main}`,
    `plate${st}`,
    `garnish${st}`,
  ];
  const voiceMarks: number[] = [],
    segments: Segment[] = [];
  let total = 0;
  for (const id of order) {
    const [source, length] = cuts[id];
    voiceMarks.push(total);
    // Keep uninterrupted sections in one pass, including the narration pauses.
    const prev = segments[segments.length - 1];
    if (prev && Math.abs(prev.source + prev.length - source) < 0.002) prev.length += length;
    else segments.push({ at: total, source, length });
    total += length;
  }
  return { asset: reel, total, voiceMarks, segments };
}

// Align all three translations to the same automatically timed utterances.
export function captions(r: Recipe, lang: Lang, track: Timeline) {
  const lines = [r.title[lang], ...r.steps.flatMap((s) => s[lang].split('|'))];
  return track.voiceMarks.map((at, i) => ({ at, line: lines[i] }));
}
