/**
 * Pure JavaScript English-to-Odia Phonetic Transliteration & Predictive Text Engine
 * Supports 3 explicit engine modes requested by user:
 * - 'both' (Default): Instant Offline JavaScript engine + Live API suggestions merged together
 * - 'default': 100% Offline JavaScript dictionary + algorithmic syllable/matra parser
 * - 'hybrid': Remote odiatyping.com API prioritized with local JS fallback
 */

import defaultData from '../../data.json' with { type: 'json' };

export const DEFAULT_DATASET = defaultData;
export const ODIA_DICTIONARY = defaultData.dictionary;

const VOWEL_TOKENS = [
  { roman: 'aa', independent: 'ଆ', matra: 'ା', alternates: [{ independent: 'ଅ', matra: '' }] },
  { roman: 'ee', independent: 'ଈ', matra: 'ୀ', alternates: [{ independent: 'ଇ', matra: 'ି' }] },
  { roman: 'ii', independent: 'ଈ', matra: 'ୀ', alternates: [{ independent: 'ଇ', matra: 'ି' }] },
  { roman: 'oo', independent: 'ଊ', matra: 'ୂ', alternates: [{ independent: 'ଉ', matra: 'ୁ' }] },
  { roman: 'uu', independent: 'ଊ', matra: 'ୂ', alternates: [{ independent: 'ଉ', matra: 'ୁ' }] },
  { roman: 'ai', independent: 'ଐ', matra: 'ୈ', alternates: [{ independent: 'ଆଇ', matra: 'ାଇ' }] },
  { roman: 'oi', independent: 'ଐ', matra: 'ୈ' },
  { roman: 'au', independent: 'ଔ', matra: 'ୌ', alternates: [{ independent: 'ଆଉ', matra: 'ାଉ' }] },
  { roman: 'ou', independent: 'ଔ', matra: 'ୌ' },
  {
    roman: 'ru',
    independent: 'ଋ',
    matra: 'ୃ',
    alternates: [{ independent: 'ରୁ', matra: '୍ରୁ' }],
  },
  {
    roman: 'a',
    independent: 'ଅ',
    matra: '',
    alternates: [{ independent: 'ଆ', matra: 'ା' }],
  },
  {
    roman: 'i',
    independent: 'ଇ',
    matra: 'ି',
    alternates: [{ independent: 'ଈ', matra: 'ୀ' }],
  },
  {
    roman: 'u',
    independent: 'ଉ',
    matra: 'ୁ',
    alternates: [{ independent: 'ଊ', matra: 'ୂ' }],
  },
  { roman: 'e', independent: 'ଏ', matra: 'େ' },
  { roman: 'o', independent: 'ଓ', matra: 'ୋ' },
];

const CONSONANT_TOKENS = [
  { roman: 'kshy', primary: 'କ୍ଷ୍ୟ', alternates: ['କ୍ଷ'] },
  { roman: 'ksh', primary: 'କ୍ଷ', alternates: ['କ୍ସ'] },
  { roman: 'khy', primary: 'ଖ୍ୟ', alternates: ['କ୍ଷ'] },
  { roman: 'chh', primary: 'ଛ', alternates: ['ଚ', 'ଚ୍ଛ'] },
  { roman: 'shri', primary: 'ଶ୍ରୀ', alternates: [] },
  { roman: 'sri', primary: 'ଶ୍ରୀ', alternates: [] },
  { roman: 'jnya', primary: 'ଜ୍ଞା', alternates: ['ଜ୍ଞ'] },
  { roman: 'gnya', primary: 'ଜ୍ଞା', alternates: ['ଜ୍ଞ'] },
  { roman: 'ngya', primary: 'ଜ୍ଞା', alternates: ['ଙ୍ଗ୍ୟା', 'ଜ୍ଞ'] },
  { roman: 'jny', primary: 'ଜ୍ଞ', alternates: ['ଜ୍ନ୍ୟ'] },
  { roman: 'gny', primary: 'ଜ୍ଞ', alternates: ['ଗ୍ନ୍ୟ'] },
  { roman: 'ngy', primary: 'ଜ୍ଞ', alternates: ['ଙ୍ଗ୍ୟ'] },
  { roman: 'gy', primary: 'ଜ୍ଞ', alternates: ['ଗ୍ୟ'] },
  { roman: 'jn', primary: 'ଜ୍ଞ', alternates: ['ଜ୍ନ'] },
  { roman: 'ngh', primary: 'ଙ୍ଘ', alternates: ['ଂଘ'] },
  { roman: 'nkh', primary: 'ଙ୍ଖ', alternates: ['ଂଖ'] },
  { roman: 'nchh', primary: 'ଞ୍ଛ', alternates: ['ଂଛ'] },
  { roman: 'njh', primary: 'ଞ୍ଝ', alternates: ['ଂଝ'] },
  { roman: 'nth', primary: 'ନ୍ଥ', alternates: ['ଣ୍ଠ', 'ଣ୍ଥ'] },
  { roman: 'ndh', primary: 'ନ୍ଧ', alternates: ['ଣ୍ଢ'] },
  { roman: 'mph', primary: 'ମ୍ଫ', alternates: ['ଂଫ'] },
  { roman: 'mbh', primary: 'ମ୍ଭ', alternates: ['ଂଭ'] },
  { roman: 'rnn', primary: 'ର୍ଣ୍ଣ', alternates: ['ର୍ନ୍ନ'] },
  { roman: 'rn', primary: 'ର୍ଣ୍ଣ', alternates: ['ର୍ଣ', 'ର୍ନ', 'ରନ'] },
  { roman: 'kh', primary: 'ଖ', alternates: ['କ'] },
  { roman: 'gh', primary: 'ଘ', alternates: ['ଗ'] },
  { roman: 'ng', primary: 'ଙ୍ଗ', alternates: ['ଂଗ', 'ଙ'] },
  { roman: 'nk', primary: 'ଙ୍କ', alternates: ['ଂକ'] },
  { roman: 'nch', primary: 'ଞ୍ଚ', alternates: ['ଂଚ'] },
  { roman: 'nj', primary: 'ଞ୍ଜ', alternates: ['ଂଜ'] },
  { roman: 'nt', primary: 'ନ୍ତ', alternates: ['ଣ୍ଟ'] },
  { roman: 'nd', primary: 'ନ୍ଦ', alternates: ['ଣ୍ଡ'] },
  { roman: 'mp', primary: 'ମ୍ପ', alternates: ['ଂପ'] },
  { roman: 'mb', primary: 'ମ୍ବ', alternates: ['ଂବ'] },
  { roman: 'ch', primary: 'ଚ', alternates: ['ଛ'] },
  { roman: 'jh', primary: 'ଝ', alternates: ['ଜ'] },
  { roman: 'ny', primary: 'ଞ', alternates: ['ନ୍ୟ'] },
  { roman: 'th', primary: 'ଥ', alternates: ['ଠ'] },
  { roman: 'dh', primary: 'ଧ', alternates: ['ଢ', 'ଢ଼'] },
  { roman: 'ph', primary: 'ଫ', alternates: ['ପ'] },
  { roman: 'bh', primary: 'ଭ', alternates: ['ବ'] },
  { roman: 'sh', primary: 'ଶ', alternates: ['ଷ', 'ସ'] },
  { roman: 'tt', primary: 'ତ୍ତ', alternates: ['ଟ୍ଟ'] },
  { roman: 'dd', primary: 'ଦ୍ଦ', alternates: ['ଡ୍ଡ'] },
  { roman: 'kk', primary: 'କ୍କ', alternates: ['କ'] },
  { roman: 'nn', primary: 'ନ୍ନ', alternates: ['ଣ୍ଣ'] },
  { roman: 'mm', primary: 'ମ୍ମ', alternates: ['ମ'] },
  { roman: 'll', primary: 'ଲ୍ଲ', alternates: ['ଳ୍ଳ'] },
  { roman: 'pp', primary: 'ପ୍ପ', alternates: ['ପ'] },
  { roman: 'ss', primary: 'ସ୍ସ', alternates: ['ଶ'] },
  { roman: 'jj', primary: 'ଜ୍ଜ', alternates: ['ଜ'] },
  { roman: 'k', primary: 'କ', alternates: ['ଖ'] },
  { roman: 'g', primary: 'ଗ', alternates: ['ଘ'] },
  { roman: 'c', primary: 'ଚ', alternates: ['କ'] },
  { roman: 'j', primary: 'ଜ', alternates: ['ଯ'] },
  { roman: 'z', primary: 'ଜ', alternates: ['ଝ'] },
  { roman: 't', primary: 'ତ', alternates: ['ଟ'] },
  { roman: 'd', primary: 'ଦ', alternates: ['ଡ', 'ଡ଼'] },
  { roman: 'n', primary: 'ନ', alternates: ['ଣ', 'ଂ'] },
  { roman: 'p', primary: 'ପ', alternates: ['ଫ'] },
  { roman: 'f', primary: 'ଫ', alternates: ['ପ'] },
  { roman: 'b', primary: 'ବ', alternates: ['ଭ', 'ୱ'] },
  { roman: 'v', primary: 'ଭ', alternates: ['ବ', 'ୱ'] },
  { roman: 'w', primary: 'ୱ', alternates: ['ବ'] },
  { roman: 'm', primary: 'ମ', alternates: ['ଂ'] },
  { roman: 'y', primary: 'ୟ', alternates: ['ଯ'] },
  { roman: 'r', primary: 'ର', alternates: ['ଡ଼'] },
  { roman: 'l', primary: 'ଲ', alternates: ['ଳ'] },
  { roman: 's', primary: 'ସ', alternates: ['ଶ', 'ଷ'] },
  { roman: 'h', primary: 'ହ', alternates: ['ଃ'] },
  { roman: 'x', primary: 'କ୍ଷ', alternates: ['କ୍ସ'] },
  { roman: 'q', primary: 'କ', alternates: [] },
];

const ODIA_DIGITS = {
  '0': '୦',
  '1': '୧',
  '2': '୨',
  '3': '୩',
  '4': '୪',
  '5': '୫',
  '6': '୬',
  '7': '୭',
  '8': '୮',
  '9': '୯',
};

const HALANT = '୍';

function normalizePhoneticKey(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'i')
    .replace(/ii/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/uu/g, 'u')
    .replace(/sh/g, 's')
    .replace(/ph/g, 'f')
    .replace(/w/g, 'b')
    .replace(/v/g, 'bh');
}

const NORMALIZED_DICT_INDEX = (() => {
  const map = new Map();
  for (const [k, vals] of Object.entries(ODIA_DICTIONARY)) {
    const norm = normalizePhoneticKey(k);
    if (!map.has(norm)) {
      map.set(norm, vals);
    }
  }
  return map;
})();

function tokenizePhoneticWord(input) {
  const lower = input.toLowerCase();
  const segments = [];
  let i = 0;

  while (i < lower.length) {
    const remaining = lower.slice(i);

    if (ODIA_DIGITS[remaining[0]]) {
      segments.push({
        type: 'digit',
        roman: remaining[0],
        primary: ODIA_DIGITS[remaining[0]],
        alternates: [],
      });
      i += 1;
      continue;
    }

    const prevSeg = segments[segments.length - 1];
    let matchedVowel;
    for (const v of VOWEL_TOKENS) {
      if (remaining.startsWith(v.roman)) {
        // Only treat 'ru' as vocalic matra 'ୃ' directly after a consonant (e.g. krushna, gruha, pruthibi),
        // never after a vowel or at word start (so karuchi / rushi use consonant 'ର' + 'ୁ')
        if (
          v.roman === 'ru' &&
          (!prevSeg || prevSeg.type !== 'consonant' || 'aeiou'.includes(remaining[2] || ''))
        ) {
          continue;
        }
        matchedVowel = v;
        break;
      }
    }

    if (matchedVowel) {
      segments.push({
        type: 'vowel',
        roman: matchedVowel.roman,
        primary: matchedVowel.independent,
        matra: matchedVowel.matra,
        alternates: (matchedVowel.alternates || []).map((a) => ({
          text: a.independent,
          matra: a.matra,
        })),
      });
      i += matchedVowel.roman.length;
      continue;
    }

    let matchedConsonant;
    for (const c of CONSONANT_TOKENS) {
      if (remaining.startsWith(c.roman)) {
        if (
          ['nk', 'ng', 'nch', 'nj', 'nt', 'nd', 'mp', 'mb', 'ngh', 'nkh', 'nchh', 'njh', 'nth', 'ndh', 'mph', 'mbh'].includes(c.roman) &&
          i === 0
        ) {
          continue;
        }
        matchedConsonant = c;
        break;
      }
    }

    if (matchedConsonant) {
      segments.push({
        type: 'consonant',
        roman: matchedConsonant.roman,
        primary: matchedConsonant.primary,
        alternates: matchedConsonant.alternates.map((alt) => ({ text: alt })),
      });
      i += matchedConsonant.roman.length;
      continue;
    }

    segments.push({
      type: 'other',
      roman: remaining[0],
      primary: remaining[0],
      alternates: [],
    });
    i += 1;
  }

  return segments;
}

function assembleOdiaWord(segments, options = {}) {
  const dropTrailingHalant = options.dropTrailingHalant ?? true;
  const altConsonants = options.altConsonants || {};
  const altVowels = options.altVowels || {};
  let result = '';
  let prevWasConsonant = false;

  for (let idx = 0; idx < segments.length; idx++) {
    const seg = segments[idx];

    if (seg.type === 'digit' || seg.type === 'other') {
      result += seg.primary;
      prevWasConsonant = false;
      continue;
    }

    if (seg.type === 'consonant') {
      let chosen = seg.primary;
      if (altConsonants[idx] !== undefined && seg.alternates[altConsonants[idx]]) {
        chosen = seg.alternates[altConsonants[idx]].text;
      } else if (options.useAltConsonantAt === idx && seg.alternates.length > 0) {
        const altIdx = options.altConsonantIdx ?? 0;
        if (seg.alternates[altIdx]) {
          chosen = seg.alternates[altIdx].text;
        }
      }

      if (prevWasConsonant) {
        if (chosen === 'ଂ' || chosen === 'ଃ') {
          result += chosen;
          prevWasConsonant = false;
          continue;
        }
        result += HALANT + chosen;
      } else {
        result += chosen;
      }

      prevWasConsonant =
        !chosen.endsWith('ୀ') &&
        !chosen.endsWith('ା') &&
        chosen !== 'ଂ' &&
        chosen !== 'ଃ';
      continue;
    }

    if (seg.type === 'vowel') {
      let indep = seg.primary;
      let matra = seg.matra ?? '';

      if (altVowels[idx] && seg.alternates.length > 0) {
        indep = seg.alternates[0].text;
        matra = seg.alternates[0].matra ?? '';
      } else if (options.useAltVowelAt === idx && seg.alternates.length > 0) {
        indep = seg.alternates[0].text;
        matra = seg.alternates[0].matra ?? '';
      } else if (
        options.trailingLongA &&
        idx === segments.length - 1 &&
        seg.roman === 'a' &&
        prevWasConsonant
      ) {
        matra = 'ା';
      }

      if (prevWasConsonant) {
        result += matra;
      } else {
        result += indep;
      }
      prevWasConsonant = false;
    }
  }

  if (!dropTrailingHalant && prevWasConsonant) {
    result += HALANT;
  }

  return result;
}

export function transliterateAlgorithmic(word) {
  const trimmed = String(word || '').trim();
  if (!trimmed) return [];

  if (trimmed === '.') {
    return ['।', '.'];
  }

  if (/^\d+$/.test(trimmed)) {
    const odiaNum = trimmed
      .split('')
      .map((d) => ODIA_DIGITS[d] || d)
      .join('');
    return [odiaNum, trimmed];
  }

  const segments = tokenizePhoneticWord(trimmed);
  const candidates = new Set();
  const endsWithConsonant =
    segments.length > 0 && segments[segments.length - 1].type === 'consonant';

  const primary = assembleOdiaWord(segments, { dropTrailingHalant: true });
  if (primary) candidates.add(primary);

  // Immediately offer halant (virama) form for single consonants (e.g. k -> କ, କ୍)
  if (endsWithConsonant && segments.length === 1) {
    const withHalant = assembleOdiaWord(segments, { dropTrailingHalant: false });
    if (withHalant) candidates.add(withHalant);
  }

  const endsWithAaAfterConsonant =
    segments.length >= 2 &&
    segments[segments.length - 1].roman === 'a' &&
    segments[segments.length - 2].type === 'consonant';

  // Identify pre-consonantal anusvara ('ଂ') positions (e.g. sanskarana -> ସଂସ୍କରଣ, sankhya -> ସଂଖ୍ୟା)
  const anusvaraMap = {};
  let hasAnusvaraVariant = false;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg.type !== 'consonant' || seg.alternates.length === 0) continue;

    if (
      (seg.roman === 'n' || seg.roman === 'm') &&
      i + 1 < segments.length &&
      segments[i + 1].type === 'consonant'
    ) {
      const aIdx = seg.alternates.findIndex((alt) => alt.text === 'ଂ');
      if (aIdx !== -1) {
        anusvaraMap[i] = aIdx;
        hasAnusvaraVariant = true;
      }
    } else if (
      ['nk', 'ng', 'nch', 'nj', 'mp', 'mb', 'nkh', 'ngh', 'nchh', 'njh', 'mph', 'mbh'].includes(
        seg.roman
      )
    ) {
      const aIdx = seg.alternates.findIndex((alt) => alt.text.startsWith('ଂ'));
      if (aIdx !== -1) {
        anusvaraMap[i] = aIdx;
        hasAnusvaraVariant = true;
      }
    }
  }

  // Prioritize retroflex ଣ / ଣ୍ଣ possibilities when 'n' or 'nn' appears (skipping anusvara indices)
  const nConsonantMap = {};
  let hasNVariant = false;
  for (let i = 0; i < segments.length; i++) {
    if (
      anusvaraMap[i] === undefined &&
      segments[i].type === 'consonant' &&
      (segments[i].roman === 'n' || segments[i].roman === 'nn') &&
      segments[i].alternates.length > 0
    ) {
      nConsonantMap[i] = 0; // 'ଣ' or 'ଣ୍ଣ'
      hasNVariant = true;
    }
  }

  const shortAIndices = [];
  for (let i = 1; i < segments.length; i++) {
    if (
      segments[i].type === 'vowel' &&
      segments[i].roman === 'a' &&
      segments[i - 1].type === 'consonant' &&
      i < segments.length - 1
    ) {
      shortAIndices.push(i);
    }
  }

  const addShortAVariantsForMap = (cMap) => {
    if (shortAIndices.length === 0) return;

    // For multi-syllable words with medial 'ା' before '-ର', prioritize second short 'a' -> 'ା' (e.g. sanskarana -> ସଂସ୍କାରଣ, sanskara -> ସଂସ୍କାର)
    if (shortAIndices.length >= 2 && hasAnusvaraVariant) {
      const secondAa = assembleOdiaWord(segments, {
        altConsonants: cMap,
        altVowels: { [shortAIndices[1]]: true },
      });
      if (secondAa) candidates.add(secondAa);
    }

    // All non-final short 'a' except the pre-ଣ syllable -> 'ା' (e.g. sadharana -> ସାଧାରଣ, ramayana -> ରାମାୟଣ)
    if (shortAIndices.length >= 2) {
      const allButLastAaMap = {};
      for (const aIdx of shortAIndices.slice(0, -1)) allButLastAaMap[aIdx] = true;
      const allButLastAa = assembleOdiaWord(segments, {
        altConsonants: cMap,
        altVowels: allButLastAaMap,
      });
      if (allButLastAa) candidates.add(allButLastAa);
    }

    // First short 'a' -> 'ା' (e.g. karana -> କାରଣ, prana -> ପ୍ରାଣ)
    const firstAa = assembleOdiaWord(segments, {
      altConsonants: cMap,
      altVowels: { [shortAIndices[0]]: true },
    });
    if (firstAa) candidates.add(firstAa);

    // Second short 'a' -> 'ା' (e.g. sadharana -> ସଧାରଣ)
    if (shortAIndices.length > 2) {
      const secondAa = assembleOdiaWord(segments, {
        altConsonants: cMap,
        altVowels: { [shortAIndices[1]]: true },
      });
      if (secondAa) candidates.add(secondAa);
    }

    // Last non-final short 'a' -> 'ା' (e.g. pramana -> ପ୍ରମାଣ, parinam -> ପରିଣାମ)
    if (shortAIndices.length > 1) {
      const lastAaIdx = shortAIndices[shortAIndices.length - 1];
      const lastAa = assembleOdiaWord(segments, {
        altConsonants: cMap,
        altVowels: { [lastAaIdx]: true },
      });
      if (lastAa) candidates.add(lastAa);
    }

    // All non-final short 'a' -> 'ା'
    const allAaMap = {};
    for (const aIdx of shortAIndices) allAaMap[aIdx] = true;
    const allAa = assembleOdiaWord(segments, {
      altConsonants: cMap,
      altVowels: allAaMap,
    });
    if (allAa) candidates.add(allAa);
  };

  // Combined Anusvara ('ଂ') + Retroflex ('ଣ') candidates (e.g. sanskarana -> ସଂସ୍କରଣ, ସଂସ୍କାରଣ)
  if (hasAnusvaraVariant && hasNVariant) {
    const combinedAnusvaraAndN = { ...nConsonantMap, ...anusvaraMap };
    const combinedBase = assembleOdiaWord(segments, { altConsonants: combinedAnusvaraAndN });
    if (combinedBase) candidates.add(combinedBase);
    addShortAVariantsForMap(combinedAnusvaraAndN);
    if (endsWithAaAfterConsonant) {
      const combinedLongA = assembleOdiaWord(segments, {
        altConsonants: combinedAnusvaraAndN,
        trailingLongA: true,
      });
      if (combinedLongA) candidates.add(combinedLongA);
    }
  }

  // Anusvara ('ଂ') candidates without retroflex 'ଣ' (e.g. sanskara -> ସଂସ୍କାର, sansada -> ସଂସଦ)
  if (hasAnusvaraVariant) {
    const anusvaraBase = assembleOdiaWord(segments, { altConsonants: anusvaraMap });
    if (anusvaraBase) candidates.add(anusvaraBase);
    addShortAVariantsForMap(anusvaraMap);
    if (endsWithAaAfterConsonant) {
      const anusvaraLongA = assembleOdiaWord(segments, {
        altConsonants: anusvaraMap,
        trailingLongA: true,
      });
      if (anusvaraLongA) candidates.add(anusvaraLongA);
    }
  }

  if (hasNVariant) {
    const nBase = assembleOdiaWord(segments, { altConsonants: nConsonantMap });
    if (nBase) candidates.add(nBase);

    if (endsWithConsonant && segments.length === 1) {
      const nHalant = assembleOdiaWord(segments, {
        altConsonants: nConsonantMap,
        dropTrailingHalant: false,
      });
      if (nHalant) candidates.add(nHalant);
    }

    addShortAVariantsForMap(nConsonantMap);

    if (endsWithAaAfterConsonant) {
      const nLongA = assembleOdiaWord(segments, {
        altConsonants: nConsonantMap,
        trailingLongA: true,
      });
      if (nLongA) candidates.add(nLongA);
    }
  }

  // If word ends in 'a' after a consonant, also suggest trailing 'ା' form prominently
  if (endsWithAaAfterConsonant) {
    const withAaEnding = assembleOdiaWord(segments, {
      dropTrailingHalant: true,
      trailingLongA: true,
    });
    if (withAaEnding) candidates.add(withAaEnding);
  }

  for (let i = 0; i < segments.length; i++) {
    if (segments[i].type === 'vowel' && segments[i].alternates.length > 0) {
      const vAlt = assembleOdiaWord(segments, { useAltVowelAt: i });
      if (vAlt) candidates.add(vAlt);
    }
  }

  for (let i = 0; i < segments.length; i++) {
    if (segments[i].type === 'consonant' && segments[i].alternates.length > 0) {
      for (let aIdx = 0; aIdx < segments[i].alternates.length; aIdx++) {
        const cAlt = assembleOdiaWord(segments, {
          useAltConsonantAt: i,
          altConsonantIdx: aIdx,
        });
        if (cAlt) candidates.add(cAlt);
        if (endsWithAaAfterConsonant) {
          const cAltLongA = assembleOdiaWord(segments, {
            useAltConsonantAt: i,
            altConsonantIdx: aIdx,
            trailingLongA: true,
          });
          if (cAltLongA) candidates.add(cAltLongA);
        }
        if (endsWithConsonant) {
          const cAltHalant = assembleOdiaWord(segments, {
            useAltConsonantAt: i,
            altConsonantIdx: aIdx,
            dropTrailingHalant: false,
          });
          if (cAltHalant) candidates.add(cAltHalant);
        }
      }
    }
  }

  if (endsWithConsonant && segments.length > 1) {
    const withHalant = assembleOdiaWord(segments, { dropTrailingHalant: false });
    if (withHalant) candidates.add(withHalant);
  }

  const firstVowelIdx = segments.findIndex((s) => s.type === 'vowel' && s.alternates.length > 0);
  const firstConsIdx = segments.findIndex((s) => s.type === 'consonant' && s.alternates.length > 0);
  if (firstVowelIdx !== -1 && firstConsIdx !== -1) {
    candidates.add(
      assembleOdiaWord(segments, {
        useAltVowelAt: firstVowelIdx,
        useAltConsonantAt: firstConsIdx,
      })
    );
  }

  if (primary && primary.length >= 2 && segments.length > 1) {
    candidates.add(`${primary}ରେ`);
    candidates.add(`${primary}ର`);
  }

  return Array.from(candidates).slice(0, 16);
}

export function getLocalOdiaSuggestions(word, maxResults = 12) {
  const clean = String(word || '').trim().toLowerCase();
  if (!clean) {
    return { word, suggestions: [], source: 'default-js' };
  }

  if (clean === '.') {
    const dotList = defaultData.punctuation?.['.'] || ['।', '.'];
    return {
      word,
      suggestions: dotList.slice(0, maxResults),
      source: 'default-js',
    };
  }

  const results = [];
  const pushUnique = (item) => {
    if (item && !results.includes(item)) {
      results.push(item);
    }
  };

  const exactMatch = ODIA_DICTIONARY[clean];
  if (exactMatch) {
    for (const s of exactMatch) pushUnique(s);
  }

  if (clean.endsWith('a') && clean.length > 2) {
    const withoutA = ODIA_DICTIONARY[clean.slice(0, -1)];
    if (withoutA) {
      for (const s of withoutA) pushUnique(s);
    }
  } else {
    const withA = ODIA_DICTIONARY[`${clean}a`];
    if (withA) {
      for (const s of withA) pushUnique(s);
    }
  }

  // Fuzzy phonetic-normalized dictionary match (e.g. aam -> am, sandip -> sandeep)
  const norm = normalizePhoneticKey(clean);
  const fuzzyMatch =
    NORMALIZED_DICT_INDEX.get(norm) ||
    NORMALIZED_DICT_INDEX.get(norm.endsWith('a') ? norm.slice(0, -1) : `${norm}a`);
  if (fuzzyMatch) {
    for (const s of fuzzyMatch) pushUnique(s);
  }

  const algorithmic = transliterateAlgorithmic(clean);
  for (const s of algorithmic) pushUnique(s);

  if (clean.length >= 2 && results.length < maxResults) {
    for (const [dictKey, dictVals] of Object.entries(ODIA_DICTIONARY)) {
      if (dictKey.startsWith(clean) && dictKey !== clean) {
        pushUnique(dictVals[0]);
        if (results.length >= maxResults + 1) break;
      }
    }
  }

  return {
    word,
    suggestions: results.slice(0, maxResults),
    source: 'default-js',
  };
}

const apiCache = new Map();

/**
 * Fetches suggestions according to the selected engineMode:
 * - 'default': pure local JS engine only
 * - 'hybrid': remote API prioritized with local JS fallback if API fails
 * - 'both': combines instant local JS + remote API suggestions (default)
 */
export async function fetchOdiaSuggestionsByMode(
  word,
  engineMode = 'both',
  signal,
  maxResults = 10
) {
  const clean = String(word || '').trim().toLowerCase();
  const localResult = getLocalOdiaSuggestions(word, maxResults);

  if (!clean || clean === '.' || engineMode === 'default') {
    return { ...localResult, source: 'default-js' };
  }

  const mergeByMode = (remoteList) => {
    if (!Array.isArray(remoteList) || remoteList.length === 0) {
      return localResult;
    }
    if (engineMode === 'hybrid') {
      // Hybrid mode: remote API candidates lead, supplemented by local JS
      return {
        word,
        suggestions: Array.from(new Set([...remoteList, ...localResult.suggestions])).slice(
          0,
          maxResults
        ),
        source: 'hybrid-api',
      };
    }
    // 'both' mode: exact dictionary or primary phonetic + API candidates merged seamlessly
    const hasExactDict = Boolean(ODIA_DICTIONARY[clean] || ODIA_DICTIONARY[`${clean}a`]);
    const combined = hasExactDict
      ? Array.from(
          new Set([...localResult.suggestions.slice(0, 3), ...remoteList, ...localResult.suggestions])
        )
      : Array.from(new Set([...remoteList, ...localResult.suggestions]));
    return {
      word,
      suggestions: combined.slice(0, maxResults),
      source: 'both-merged',
    };
  };

  if (apiCache.has(clean)) {
    return mergeByMode(apiCache.get(clean));
  }

  try {
    const encoded = encodeURIComponent(clean);
    let remoteSuggestions = [];

    // 1. Try local server proxy /api/transliterate?word={word} first to avoid browser CORS errors
    try {
      const proxyRes = await fetch(`/api/transliterate?word=${encoded}`, { signal });
      const contentType = proxyRes.headers.get('content-type') || '';
      if (proxyRes.ok && contentType.includes('application/json')) {
        const data = await proxyRes.json();
        if (Array.isArray(data?.suggestions) && data.suggestions.length > 0) {
          remoteSuggestions = data.suggestions;
        }
      }
    } catch {
      // Ignore if running on static GitHub Pages without /api
    }

    // 2. If running on a static host (e.g. GitHub Pages / Netlify) where /api/transliterate is not a JSON endpoint, try direct fetch
    if (
      remoteSuggestions.length === 0 &&
      typeof window !== 'undefined' &&
      !['localhost', '127.0.0.1', '0.0.0.0'].includes(window.location.hostname)
    ) {
      try {
        const directRes = await fetch(
          `https://www.odiatyping.com/api/transliterate?word=${encoded}`,
          { signal }
        );
        if (directRes.ok) {
          const data = await directRes.json();
          if (Array.isArray(data?.suggestions) && data.suggestions.length > 0) {
            remoteSuggestions = data.suggestions;
          }
        }
      } catch {
        // Fallback to local JS dictionary/phonetic engine
      }
    }

    if (remoteSuggestions.length > 0) {
      apiCache.set(clean, remoteSuggestions);
      return mergeByMode(remoteSuggestions);
    }
  } catch {
    // Gracefully fall back to local JS transliterator
  }

  return localResult;
}

export function extractActiveRomanWord(text, cursorPosition) {
  if (!text || cursorPosition <= 0 || cursorPosition > text.length) {
    return null;
  }

  if (text[cursorPosition - 1] === '.') {
    const prevChar = cursorPosition >= 2 ? text[cursorPosition - 2] : '';
    if (!prevChar || !/[a-zA-Z0-9.]/.test(prevChar)) {
      return {
        word: '.',
        startIndex: cursorPosition - 1,
        endIndex: cursorPosition,
      };
    }
    return null;
  }

  let start = cursorPosition;
  while (start > 0 && /[a-zA-Z0-9]/.test(text[start - 1])) {
    start--;
  }

  let end = cursorPosition;
  while (end < text.length && /[a-zA-Z0-9]/.test(text[end])) {
    end++;
  }

  const word = text.slice(start, cursorPosition);
  if (!word || !/^[a-zA-Z0-9]+$/.test(word)) {
    return null;
  }

  return {
    word,
    startIndex: start,
    endIndex: end,
  };
}

export function applySuggestionToText(text, match, replacement, trailingChar = '') {
  const before = text.slice(0, match.startIndex);
  const after = text.slice(match.endIndex);
  const inserted = `${replacement}${trailingChar}`;
  const newText = `${before}${inserted}${after}`;
  const newCursorPos = before.length + inserted.length;
  return { newText, newCursorPos };
}
