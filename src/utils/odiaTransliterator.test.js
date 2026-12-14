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

  // Retroflex ଣ & sadharana multiple possibilities
  const sadharana = getLocalOdiaSuggestions('sadharana', 5);
  assert.equal(sadharana.suggestions[0], 'ସାଧାରଣ');
  assert.ok(sadharana.suggestions.length >= 2, `Expected multiple possibilities for sadharana, got: ${sadharana.suggestions.join(', ')}`);
  const algSadharana = transliterateAlgorithmic('sadharana');
  assert.ok(algSadharana.includes('ସାଧାରଣ'), `Algorithmic sadharana should include ସାଧାରଣ: ${algSadharana.join(', ')}`);
  assert.ok(algSadharana.includes('ସଧାରଣ'), `Algorithmic sadharana should include ସଧାରଣ: ${algSadharana.join(', ')}`);

  assert.equal(getLocalOdiaSuggestions('karana').suggestions[0], 'କାରଣ');
  assert.ok(getLocalOdiaSuggestions('karana').suggestions.includes('କରଣ'));
  assert.equal(getLocalOdiaSuggestions('prana').suggestions[0], 'ପ୍ରାଣ');
  assert.equal(getLocalOdiaSuggestions('pramana').suggestions[0], 'ପ୍ରମାଣ');

  const nSugg = getLocalOdiaSuggestions('n', 5).suggestions;
  assert.ok(nSugg.includes('ନ') && nSugg.includes('ଣ'), `Expected ନ and ଣ in n suggestions: ${nSugg.join(', ')}`);
  const naSugg = getLocalOdiaSuggestions('na', 5).suggestions;
  assert.ok(naSugg.includes('ନା') && naSugg.includes('ଣ') && naSugg.includes('ଣା'), `Expected ନା, ଣ, ଣା in na suggestions: ${naSugg.join(', ')}`);

  // Combined Anusvara (ଂ) + Retroflex (ଣ) & sanskarana maximum possibilities
  const sanskarana = getLocalOdiaSuggestions('sanskarana', 10);
  assert.equal(sanskarana.suggestions[0], 'ସଂସ୍କରଣ');
  assert.ok(sanskarana.suggestions.includes('ସଂସ୍କାରଣ'), `Expected ସଂସ୍କାରଣ: ${sanskarana.suggestions.join(', ')}`);
  assert.ok(sanskarana.suggestions.includes('ସଂସ୍କାର'), `Expected ସଂସ୍କାର: ${sanskarana.suggestions.join(', ')}`);
  assert.ok(sanskarana.suggestions.length >= 8, `Expected >= 8 maximum possibilities for sanskarana, got ${sanskarana.suggestions.length}`);

  const algSanskarana = transliterateAlgorithmic('sanskarana');
  assert.ok(algSanskarana.includes('ସଂସ୍କରଣ'), `Algorithmic sanskarana should include ସଂସ୍କରଣ: ${algSanskarana.join(', ')}`);
  assert.ok(algSanskarana.includes('ସଂସ୍କାରଣ'), `Algorithmic sanskarana should include ସଂସ୍କାରଣ: ${algSanskarana.join(', ')}`);
  assert.ok(algSanskarana.includes('ସଂସ୍କରନ'), `Algorithmic sanskarana should include ସଂସ୍କରନ: ${algSanskarana.join(', ')}`);

  const algSanrakshana = transliterateAlgorithmic('sanrakshana');
  assert.ok(algSanrakshana.includes('ସଂରକ୍ଷଣ'), `Algorithmic sanrakshana should include ସଂରକ୍ଷଣ: ${algSanrakshana.join(', ')}`);
  assert.equal(getLocalOdiaSuggestions('sanskruta').suggestions[0], 'ସଂସ୍କୃତ');
  assert.equal(getLocalOdiaSuggestions('sanshodhana').suggestions[0], 'ସଂଶୋଧନ');
  assert.equal(getLocalOdiaSuggestions('sankalana').suggestions[0], 'ସଂକଳନ');

  // Dot '.' must show both Odia full stop '।' and regular '.'
  const dotRes = getLocalOdiaSuggestions('.', 5);
  assert.deepEqual(dotRes.suggestions, ['।', '.']);
  assert.deepEqual(transliterateAlgorithmic('.'), ['।', '.']);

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

  const dotBothRes = await fetchOdiaSuggestionsByMode('.', 'both');
  assert.deepEqual(dotBothRes.suggestions, ['।', '.']);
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
    'src/components/ApiDocsPage.jsx',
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

test('All dictionary entries, data.json files, and active word helpers work cleanly', () => {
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

  const rootData = fs.readFileSync(path.resolve(process.cwd(), 'data.json'), 'utf8');
  const publicData = fs.readFileSync(path.resolve(process.cwd(), 'public/data.json'), 'utf8');
  const docsData = fs.readFileSync(path.resolve(process.cwd(), 'docs/data.json'), 'utf8');
  assert.equal(rootData, publicData);
  assert.equal(rootData, docsData);
  const parsed = JSON.parse(rootData);
  assert.deepEqual(parsed.punctuation['.'], ['।', '.']);
  assert.equal(parsed.poweredBy, 'Odia Bhasa App');
  assert.equal(parsed.appUrl, 'https://imsbg.github.io/odiabhasa/');

  const text = 'ନମସ୍କାର odisha';
  const match = extractActiveRomanWord(text, text.length);
  assert.ok(match);
  assert.equal(match.word, 'odisha');
  const replaced = applySuggestionToText(text, match, 'ଓଡ଼ିଶା', ' ');
  assert.equal(replaced.newText, 'ନମସ୍କାର ଓଡ଼ିଶା ');

  // Dot active word matching: matches '.' and 'ନମସ୍କାର.', rejects '3.' and '..'
  const dotMatch1 = extractActiveRomanWord('.', 1);
  assert.equal(dotMatch1?.word, '.');
  const dotMatch2 = extractActiveRomanWord('ନମସ୍କାର.', 8);
  assert.equal(dotMatch2?.word, '.');
  assert.equal(extractActiveRomanWord('3.', 2), null);
  assert.equal(extractActiveRomanWord('..', 2), null);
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
  assert.equal(sandbox.OdiaTool.getLocalOdiaSuggestions('sadharana').suggestions[0], 'ସାଧାରଣ');
  assert.ok(sandbox.OdiaTool.getLocalOdiaSuggestions('sadharana').suggestions.includes('ସଧାରଣ'));
  assert.equal(sandbox.OdiaTool.getLocalOdiaSuggestions('karana').suggestions[0], 'କାରଣ');
  assert.ok(sandbox.OdiaTool.getLocalOdiaSuggestions('n').suggestions.includes('ଣ'));
  const docsSanskarana = sandbox.OdiaTool.getLocalOdiaSuggestions('sanskarana', 10).suggestions;
  assert.equal(docsSanskarana[0], 'ସଂସ୍କରଣ');
  assert.ok(docsSanskarana.includes('ସଂସ୍କାରଣ') && docsSanskarana.length >= 8);
  assert.ok(sandbox.OdiaTool.transliterateAlgorithmic('sanskarana').includes('ସଂସ୍କରଣ'));
  assert.ok(sandbox.OdiaTool.transliterateAlgorithmic('sanskarana').includes('ସଂସ୍କାରଣ'));
  assert.deepEqual(Array.from(sandbox.OdiaTool.getLocalOdiaSuggestions('.').suggestions), ['।', '.']);
  assert.equal(sandbox.OdiaTool.extractActiveRomanWord('.', 1).word, '.');

  for (const [key, val] of Object.entries(sandbox.OdiaTool.UI_STRINGS.or)) {
    assert.equal(
      /[a-zA-Z()]/.test(val),
      false,
      `docs/js/odiaData.js Odia UI string "${key}" contains English or brackets: "${val}"`
    );
  }
});
