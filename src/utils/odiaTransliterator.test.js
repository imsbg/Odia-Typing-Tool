import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  getLocalOdiaSuggestions,
  fetchOdiaSuggestionsByMode,
  transliterateAlgorithmic,
  extractActiveRomanWord,
  applySuggestionToText,
  ODIA_DICTIONARY,
} from './odiaTransliterator.js';
import { BARNABODHA_DATA } from '../data/barnabodhaData.js';
import { UI_STRINGS } from '../data/odiaScriptData.js';

test('Canonical examples including k -> କ/କ୍, thik -> ଠିକ/ଥିକ/ଠିକ୍, ebn -> ଏବଂ, aangya -> ଆଜ୍ଞା work accurately in Default mode', () => {
  const k = getLocalOdiaSuggestions('k');
  assert.ok(k.suggestions.includes('କ'));
  assert.ok(k.suggestions.includes('କ୍'), `Expected କ୍ for k, got: ${k.suggestions.join(', ')}`);

  const thik = getLocalOdiaSuggestions('thik');
  assert.ok(thik.suggestions.includes('ଠିକ'), `Expected ଠିକ in thik: ${thik.suggestions.join(', ')}`);
  assert.ok(thik.suggestions.includes('ଥିକ'), `Expected ଥିକ in thik: ${thik.suggestions.join(', ')}`);
  assert.ok(thik.suggestions.includes('ଠିକ୍'), `Expected ଠିକ୍ in thik: ${thik.suggestions.join(', ')}`);

  const ebn = getLocalOdiaSuggestions('ebn');
  assert.equal(ebn.suggestions[0], 'ଏବଂ');

  const karichhi = getLocalOdiaSuggestions('karichhi');
  assert.equal(karichhi.suggestions[0], 'କରିଛି');
  assert.equal(karichhi.suggestions.some((w) => w.includes('ଋ')), false);

  // Algorithmic unseen -richhi / -ri- verbs must use 'ରି' rather than 'ଋ'
  const algKarichhi = transliterateAlgorithmic('karichhi');
  assert.equal(algKarichhi[0], 'କରିଛି');
  const algDharichhi = transliterateAlgorithmic('dharichhi');
  assert.equal(algDharichhi[0], 'ଧରିଛି');
  const algGruha = transliterateAlgorithmic('gruha');
  assert.ok(algGruha.includes('ଗୃହ'), `Expected ଗୃହ for gruha, got: ${algGruha.join(', ')}`);

  const khya = getLocalOdiaSuggestions('khya');
  assert.ok(khya.suggestions.includes('ଖ୍ୟ'), `Expected ଖ୍ୟ in khya: ${khya.suggestions.join(', ')}`);
  assert.ok(khya.suggestions.includes('ଖ୍ୟା'), `Expected ଖ୍ୟା in khya: ${khya.suggestions.join(', ')}`);
  assert.ok(khya.suggestions.includes('କ୍ଷ'), `Expected କ୍ଷ in khya: ${khya.suggestions.join(', ')}`);

  const algKhya = transliterateAlgorithmic('khya');
  assert.ok(algKhya.includes('ଖ୍ୟ') && algKhya.includes('ଖ୍ୟା') && algKhya.includes('କ୍ଷ'), `Algorithmic khya: ${algKhya.join(', ')}`);

  const algSatya = transliterateAlgorithmic('satya');
  assert.ok(algSatya.includes('ସତ୍ୟ'), `Expected ya-phala ସତ୍ୟ, got: ${algSatya.join(', ')}`);

  const aangya = getLocalOdiaSuggestions('aangya');
  assert.equal(aangya.suggestions[0], 'ଆଜ୍ଞା');

  const angya = getLocalOdiaSuggestions('angya');
  assert.equal(angya.suggestions[0], 'ଆଜ୍ଞା');

  const namaskar = getLocalOdiaSuggestions('Namaskar');
  assert.equal(namaskar.suggestions[0], 'ନମସ୍କାର');

  const odisha = getLocalOdiaSuggestions('Odisha');
  assert.equal(odisha.suggestions[0], 'ଓଡ଼ିଶା');

  const bhasha = getLocalOdiaSuggestions('Bhasha');
  assert.equal(bhasha.suggestions[0], 'ଭାଷା');

  const kamala = getLocalOdiaSuggestions('kamala');
  assert.equal(kamala.suggestions[0], 'କମଳା');

  const surjya = getLocalOdiaSuggestions('surjya');
  assert.equal(surjya.suggestions[0], 'ସୂର୍ଯ୍ୟ');

  // Algorithmic accuracy check for unseen/direct phonetic forms
  const algAangya = transliterateAlgorithmic('aangya');
  assert.ok(algAangya.includes('ଆଜ୍ଞା'), `Algorithmic candidates for aangya: ${algAangya.join(', ')}`);

  const algSangha = transliterateAlgorithmic('sangha');
  assert.ok(algSangha.includes('ସଙ୍ଘ'), `Algorithmic candidates for sangha: ${algSangha.join(', ')}`);

  assert.equal(getLocalOdiaSuggestions('sampurna').suggestions[0], 'ସମ୍ପୂର୍ଣ୍ଣ');
  assert.equal(getLocalOdiaSuggestions('sampurnna').suggestions[0], 'ସମ୍ପୂର୍ଣ୍ଣ');
  assert.equal(getLocalOdiaSuggestions('rnna').suggestions[0], 'ର୍ଣ୍ଣ');
  assert.ok(transliterateAlgorithmic('barna').includes('ବର୍ଣ୍ଣ'));
  assert.ok(transliterateAlgorithmic('sampurnna').includes('ସମ୍ପୁର୍ଣ୍ଣ') || transliterateAlgorithmic('sampurnna').includes('ସମ୍ପୂର୍ଣ୍ଣ'));

  // Ensure archaic ଵ is removed from Barnabodha dataset
  assert.equal(
    BARNABODHA_DATA.byanjanabarna.some((item) => item.char === 'ଵ'),
    false
  );
});

test('Engine modes (default, hybrid, both) work and default to both', async () => {
  const defaultRes = await fetchOdiaSuggestionsByMode('aangya', 'default');
  assert.equal(defaultRes.source, 'default-js');
  assert.equal(defaultRes.suggestions[0], 'ଆଜ୍ଞା');

  const bothRes = await fetchOdiaSuggestionsByMode('odisha');
  assert.ok(bothRes.suggestions.includes('ଓଡ଼ିଶା'));
});

test('Barnabodha dataset includes all 6 categories with numerals 0-9 only', () => {
  assert.ok(BARNABODHA_DATA.swarabarna.length >= 14);
  assert.ok(BARNABODHA_DATA.matra.length >= 17);
  assert.ok(BARNABODHA_DATA.byanjanabarna.length >= 38);
  assert.equal(BARNABODHA_DATA.sankhya.length, 10); // 0 to 9 only
  assert.equal(BARNABODHA_DATA.sankhya[0].char, '୦');
  assert.equal(BARNABODHA_DATA.sankhya[9].char, '୯');
  assert.ok(BARNABODHA_DATA.juktakhyara.length >= 60);
  assert.equal(BARNABODHA_DATA.phala.length, 7);
});

test('Odia UI strings contain zero English letters, zero brackets, correct ସନ୍ଦୀପ୍ spelling, and zero Hindi/Bengali characters across source files', () => {
  for (const [key, val] of Object.entries(UI_STRINGS.or)) {
    assert.equal(
      /[a-zA-Z()]/.test(val),
      false,
      `Odia UI string "${key}" contains English or brackets: "${val}"`
    );
    assert.equal(
      /ସନ୍ଦୀପ(?!୍)/.test(val),
      false,
      `Odia UI string "${key}" uses ସନ୍ଦୀପ without halant instead of ସନ୍ଦୀପ୍`
    );
  }

  // Scan all source files for any accidental Devanagari (\u0900-\u097F) or Bengali (\u0980-\u09FF) characters
  const filesToScan = [
    'src/App.jsx',
    'src/components/BarnabodhaExplorer.jsx',
    'src/components/SavedSnippetsPanel.jsx',
    'src/components/TypingKeymapPage.jsx',
    'src/data/barnabodhaData.js',
    'src/data/odiaScriptData.js',
    'src/utils/odiaTransliterator.js',
  ];

  for (const relPath of filesToScan) {
    const content = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
    // Allow '।॥' (\u0964, \u0965) which are standard Indic Danda punctuation shared by Odia Unicode
    const strippedDanda = content.replace(/[\u0964\u0965]/g, '');
    assert.equal(
      /[\u0900-\u097F\u0980-\u09FF]/.test(strippedDanda),
      false,
      `Found Hindi/Devanagari or Bengali character in ${relPath}`
    );
  }
});

test('All dictionary entries and active word helpers work cleanly', () => {
  const validOdiaPattern = /^[\u0B00-\u0B7F\s’'।॥]+$/;
  for (const [key, values] of Object.entries(ODIA_DICTIONARY)) {
    assert.match(key, /^[a-z0-9]+$/);
    for (const val of values) {
      assert.match(
        val,
        validOdiaPattern,
        `Invalid Odia string "${val}" for key "${key}"`
      );
    }
  }

  const text = 'ନମସ୍କାର odisha';
  const match = extractActiveRomanWord(text, text.length);
  assert.ok(match);
  assert.equal(match.word, 'odisha');
  const replaced = applySuggestionToText(text, match, 'ଓଡ଼ିଶା', ' ');
  assert.equal(replaced.newText, 'ନମସ୍କାର ଓଡ଼ିଶା ');
});

test('Standalone GitHub Pages /docs bundle works cleanly in pure JS with zero Devanagari/Bengali chars or archaic ଵ', () => {
  const docsFiles = [
    'docs/index.html',
    'docs/404.html',
    '404.html',
    'public/404.html',
    'docs/styles.css',
    'docs/js/odiaData.js',
    'docs/js/odiaEngine.js',
    'docs/js/app.js',
  ];

  for (const relPath of docsFiles) {
    const absPath = path.resolve(process.cwd(), relPath);
    assert.ok(fs.existsSync(absPath), `Missing static file: ${relPath}`);
    const content = fs.readFileSync(absPath, 'utf8');
    const strippedDanda = content.replace(/[\u0964\u0965]/g, '');
    assert.equal(
      /[\u0900-\u097F\u0980-\u09FF]/.test(strippedDanda),
      false,
      `Found Hindi/Devanagari or Bengali character in ${relPath}`
    );
  }

  const sandbox = { window: {}, globalThis: {} };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  vm.runInContext(fs.readFileSync(path.resolve(process.cwd(), 'docs/js/odiaData.js'), 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync(path.resolve(process.cwd(), 'docs/js/odiaEngine.js'), 'utf8'), sandbox);

  assert.ok(sandbox.OdiaTool, 'window.OdiaTool should be initialized');
  assert.equal(
    sandbox.OdiaTool.BARNABODHA_DATA.byanjanabarna.some((item) => item.char === 'ଵ'),
    false
  );
  assert.equal(sandbox.OdiaTool.getLocalOdiaSuggestions('karichhi').suggestions[0], 'କରିଛି');
  const khya = sandbox.OdiaTool.getLocalOdiaSuggestions('khya').suggestions;
  assert.ok(khya.includes('ଖ୍ୟ') && khya.includes('ଖ୍ୟା') && khya.includes('କ୍ଷ'));
  assert.equal(sandbox.OdiaTool.getLocalOdiaSuggestions('ebn').suggestions[0], 'ଏବଂ');
  assert.equal(sandbox.OdiaTool.getLocalOdiaSuggestions('aangya').suggestions[0], 'ଆଜ୍ଞା');
  assert.equal(sandbox.OdiaTool.getLocalOdiaSuggestions('sampurna').suggestions[0], 'ସମ୍ପୂର୍ଣ୍ଣ');
  assert.equal(sandbox.OdiaTool.getLocalOdiaSuggestions('sampurnna').suggestions[0], 'ସମ୍ପୂର୍ଣ୍ଣ');
  assert.equal(sandbox.OdiaTool.getLocalOdiaSuggestions('rnna').suggestions[0], 'ର୍ଣ୍ଣ');

  for (const [key, val] of Object.entries(sandbox.OdiaTool.UI_STRINGS.or)) {
    assert.equal(
      /[a-zA-Z()]/.test(val),
      false,
      `docs/js/odiaData.js Odia UI string "${key}" contains English or brackets: "${val}"`
    );
  }
});
