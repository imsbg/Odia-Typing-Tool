(function (root) {
  "use strict";
const ODIA_DIGIT_MAP = {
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

function toOdiaNumerals(val) {
  return String(val).replace(/[0-9]/g, (d) => ODIA_DIGIT_MAP[d] || d);
}

const STARTER_PHRASES = [
  {
    id: 'greeting',
    roman: 'Namaskar, apana kemiti achanti?',
    odia: 'ନମସ୍କାର, ଆପଣ କେମିତି ଅଛନ୍ତି ?',
  },
  {
    id: 'odisha-pride',
    roman: 'Utkala amara matrubhumi ebong Odia amara bhasha.',
    odia: 'ଉତ୍କଳ ଆମର ମାତୃଭୂମି ଏବଂ ଓଡ଼ିଆ ଆମର ଭାଷା ।',
  },
  {
    id: 'jagannath',
    roman: 'Jaya Jagannath! Mahaprabhu samastanku bhala rakhantu.',
    odia: 'ଜୟ ଜଗନ୍ନାଥ ! ମହାପ୍ରଭୁ ସମସ୍ତଙ୍କୁ ଭଲ ରଖନ୍ତୁ ।',
  },
  {
    id: 'barnabodha',
    roman: 'Bidya atai maha dhana, parishrama hi prakruta ratna.',
    odia: 'ବିଦ୍ୟା ଅଟଇ ମହା ଧନ, ପରିଶ୍ରମ ହିଁ ପ୍ରକୃତ ରତ୍ନ ।',
  },
];

/**
 * Bilingual UI Strings:
 * - In 'or' (Odia UI): 100% pure Odia script with ZERO English words and ZERO brackets.
 * - In 'en' (English UI): Clean natural English labels.
 */
const UI_STRINGS = {
  or: {
    brandName: 'ଓଡ଼ିଆ ଟାଇପିଂ ଟୁଲ୍ - ଓଡ଼ିଆ ଭାଷା ଆପ୍',
    brandShort: 'ଓଡ଼ିଆ ଟାଇପିଂ ଟୁଲ୍',
    navEditor: 'ଟାଇପିଂ ଷ୍ଟୁଡିଓ',
    navKeymap: 'ଟାଇପିଂ ସାରଣୀ',
    navBarnabodha: 'ବର୍ଣ୍ଣବୋଧ କୋଷ',
    navHistory: 'ଲେଖା ଇତିହାସ',
    navTemplates: 'ବାକ୍ୟ ଓ ନୋଟ୍ସ',
    navGuide: 'ନିୟମ ଓ ସୂଚନା',
    navApi: 'ଏପିଆଇ',
    githubAriaLabel: 'ଗିଟହବ୍ ମୁକ୍ତ ଉତ୍ସ',
    topAppDownloadBtn: 'ଆପ୍ ଡାଉନଲୋଡ୍',
    kicker1: 'ଓଡ଼ିଆ ଧ୍ୱନି ଲିପ୍ୟନ୍ତର',
    kicker2: 'ଚାଟଶାଳୀ ବର୍ଣ୍ଣବୋଧ',
    kicker3: 'ସମ୍ପୂର୍ଣ୍ଣ ମାଗଣା ଓ ବିଜ୍ଞାପନ ମୁକ୍ତ',
    heroTitle: 'ସହଜରେ ଓଡ଼ିଆରେ ଲେଖନ୍ତୁ ଓ ଶିଖନ୍ତୁ',
    heroSubtitle:
      'କୌଣସି ବାହ୍ୟ କୀବୋର୍ଡ ବିନା ସହଜରେ ଓଡ଼ିଆ ଟାଇପ୍ କରନ୍ତୁ । ଶବ୍ଦ ଲେଖି ସ୍ପେସ୍ ବଟନ୍ ଦବାନ୍ତୁ ଏବଂ ତୁରନ୍ତ ସଠିକ୍ ଓଡ଼ିଆ ଶବ୍ଦ ପାଆନ୍ତୁ ।',
    engineBoth: 'ଉଭୟ',
    engineDefault: 'ଡିଫଲ୍ଟ',
    engineHybrid: 'ହାଇବ୍ରିଡ୍',
    typingModeOdia: 'ଓଡ଼ିଆ ଧ୍ୱନି',
    typingModeEnglish: 'ସିଧା ଇଂରାଜୀ',
    fontNormal: 'ଅ',
    fontLarge: 'ଅ+',
    fontXLarge: 'ଅ++',
    copyBtn: 'କପି କରନ୍ତୁ',
    copiedBtn: 'କପି ହେଲା',
    downloadBtn: 'ଡାଉନଲୋଡ୍',
    clearBtn: 'ସଫା କରନ୍ତୁ',
    undoBtn: 'ପୂର୍ବବତ',
    redoBtn: 'ପୁନରାବୃତ୍ତି',
    lightModeBtn: 'ଆଲୋକ',
    darkModeBtn: 'ଅନ୍ଧାର',
    langOdiaBtn: 'ଓଡ଼ିଆ',
    langEnglishBtn: 'ଇଂରାଜୀ',
    placeholder:
      'ଏଠାରେ ଓଡ଼ିଆ ଶବ୍ଦ ଲେଖନ୍ତୁ ଏବଂ ସ୍ପେସ୍ ବଟନ୍ ଦବାନ୍ତୁ...',
    suggestionHint: 'ସ୍ପେସ୍ କିମ୍ବା ୧–୯ ଗ୍ରହଣ ପାଇଁ · ← → ବଦଳାଇବା ପାଇଁ · . ପାଇଁ । କିମ୍ବା . · ଏସ୍କେପ୍ ବାତିଲ୍ ପାଇଁ',
    wordsLabel: 'ଶବ୍ଦ',
    charsLabel: 'ଅକ୍ଷର',
    saveNoteBtn: 'ନୋଟ୍ସରେ ସଞ୍ଚୟ କରନ୍ତୁ',
    activeModeLabel: 'ସକ୍ରିୟ ମୋଡ୍:',
    barnabodhaTitle: 'ଓଡ଼ିଆ ବର୍ଣ୍ଣବୋଧ ଓ ଅକ୍ଷର କୋଷ',
    barnabodhaSubtitle:
      'ସ୍ୱରବର୍ଣ୍ଣ, ବ୍ୟଞ୍ଜନବର୍ଣ୍ଣ, ମାତ୍ରା, ଯୁକ୍ତାକ୍ଷର, ଫଳା ଓ ସଂଖ୍ୟା — ଯେକୌଣସି ଅକ୍ଷର ଉପରେ କ୍ଲିକ୍ କରି ଶବ୍ଦ ଓ ବାକ୍ୟ ଦେଖନ୍ତୁ',
    tabSwara: 'ସ୍ୱରବର୍ଣ୍ଣ',
    tabByanjana: 'ବ୍ୟଞ୍ଜନବର୍ଣ୍ଣ',
    tabMatra: 'ମାତ୍ରା',
    tabJukta: 'ଯୁକ୍ତାକ୍ଷର',
    tabPhala: 'ଫଳା',
    tabSankhya: 'ସଂଖ୍ୟା ୦–୯',
    showDeprecated: 'ପୁରାତନ ବର୍ଣ୍ଣ ଦେଖାନ୍ତୁ',
    charPronunciationLabel: 'ବର୍ଣ୍ଣ ପରିଚୟ:',
    classicalLabel: 'ପୁରାତନ ବର୍ଣ୍ଣ',
    insertCharBtn: 'ଲେଖାରେ ଯୋଡ଼ନ୍ତୁ',
    exampleWordsHeading: 'ଉଦାହରଣ ଶବ୍ଦ — କ୍ଲିକ୍ କରି ଯୋଡ଼ନ୍ତୁ',
    exampleSentencesHeading: 'ବର୍ଣ୍ଣବୋଧ ଉଦାହରଣ ବାକ୍ୟ',
    halantBtn: '୍ · ହଳନ୍ତ',
    purnaachedaBtn: '। ପୂର୍ଣ୍ଣଚ୍ଛେଦ',
    spaceBtn: 'ସ୍ପେସ୍',
    historyTitle: 'ଆପଣଙ୍କ ଲେଖା ଇତିହାସ',
    historySubtitle: 'ଆପଣ ଲେଖିଥିବା ଶବ୍ଦ ଓ ବାକ୍ୟ ଏଠାରେ ସ୍ୱୟଂଚାଳିତ ଭାବେ ସଞ୍ଚିତ ହୁଏ ।',
    clearHistoryBtn: 'ଇତିହାସ ସଫା କରନ୍ତୁ',
    emptyHistoryText: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଲେଖା ଇତିହାସ ନାହିଁ । ଉପରେ କିଛି ଶବ୍ଦ ଟାଇପ୍ କରନ୍ତୁ ।',
    templatesTitle: 'ଉଦାହରଣ ଓଡ଼ିଆ ବାକ୍ୟ',
    templatesSubtitle: 'ଗୋଟିଏ କ୍ଲିକ୍‌ରେ ବାକ୍ୟକୁ ଲେଖା ସ୍ଥାନରେ ଯୋଡ଼ନ୍ତୁ କିମ୍ବା କପି କରନ୍ତୁ ।',
    savedNotesTitle: 'ସଞ୍ଚିତ ଓଡ଼ିଆ ନୋଟ୍ସ',
    savedNotesSubtitle: 'ଆପଣଙ୍କ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଓଡ଼ିଆ ଅନୁଚ୍ଛେଦ ଏଠାରେ ସଞ୍ଚୟ କରନ୍ତୁ ।',
    emptyNotesText: 'କୌଣସି ସଞ୍ଚିତ ନୋଟ୍ ନାହିଁ',
    saveDraftBtn: 'ବର୍ତ୍ତମାନ ଲେଖା ସଞ୍ଚୟ କରନ୍ତୁ',
    insertBtn: 'ଯୋଡ଼ନ୍ତୁ',
    shortCopyBtn: 'କପି',
    poweredByBadge: 'ଓଡ଼ିଆ ଭାଷା ଆପ୍ ଦ୍ୱାରା ପ୍ରସ୍ତୁତ',
    odiaBhasaAppName: 'ଓଡ଼ିଆ ଭାଷା ଆପ୍',
    odiaBhasaTagline: 'ଶିଖିବା ଓ ପଢିବାପାଇଁ ସର୍ବଶ୍ରେଷ୍ଠ ଓଡ଼ିଆ ଆପ୍',
    playStoreBtn: 'ଗୁଗଲ୍ ପ୍ଲେ ଷ୍ଟୋରରୁ ଡାଉନଲୋଡ୍ କରନ୍ତୁ',
    stickyDownloadBtn: 'ଡାଉନଲୋଡ୍',
    creatorMissionTitle: 'ସନ୍ଦୀପ୍ ବିଶ୍ୱାଳ ଜି ଙ୍କ ଶିକ୍ଷା ଅଭିଯାନ',
    creatorMissionText:
      'ସନ୍ଦୀପ୍ ବିଶ୍ୱାଳ ଜି ଙ୍କ ଦ୍ୱାରା ନିର୍ମିତ ସମସ୍ତ ଶିକ୍ଷଣୀୟ ଆପ୍ ଓ ୱେବସାଇଟ୍ ଭାଇବ୍ କୋଡିଂ ମାଧ୍ୟମରେ ପ୍ରସ୍ତୁତ — ଶିକ୍ଷା ପାଇଁ ଉଦ୍ଦିଷ୍ଟ ପ୍ରତ୍ୟେକ ଆପ୍ ଓ ୱେବସାଇଟ୍ ସମ୍ପୂର୍ଣ୍ଣ ବିଜ୍ଞାପନ ମୁକ୍ତ ଏବଂ ଚିରକାଳ ପାଇଁ ମାଗଣା ଅଟେ ।',
    guideSectionTitle: 'ଓଡ଼ିଆ ଟାଇପିଂ ନିୟମ ଓ ସାଧାରଣ ସୂଚନା',
    guide1Title: '୦୧. ଉଭୟ, ଡିଫଲ୍ଟ ଓ ହାଇବ୍ରିଡ୍ ମୋଡ୍',
    guide1Body:
      'ଡିଫଲ୍ଟ ଭାବରେ ଉଭୟ ମୋଡ୍ ସକ୍ରିୟ ଥାଏ, ଯାହା ଅଫଲାଇନ୍ ବର୍ଣ୍ଣବୋଧ ଶବ୍ଦକୋଷ ଏବଂ ଅନଲାଇନ୍ ଶବ୍ଦ ପ୍ରସ୍ତାବକୁ ମିଶାଇ ସବୁଠାରୁ ସଠିକ୍ ଓଡ଼ିଆ ଶବ୍ଦ ଦେଖାଇଥାଏ ।',
    guide2Title: '୦୨. ସମ୍ପୂର୍ଣ୍ଣ ଚାଟଶାଳୀ ବର୍ଣ୍ଣବୋଧ କୋଷ',
    guide2Body:
      'ସ୍ୱରବର୍ଣ୍ଣ ଅ ଠାରୁ ଔ, ବ୍ୟଞ୍ଜନବର୍ଣ୍ଣ କ ଠାରୁ ହ, କ୍ଷ, ଡ଼, ଢ଼, ମାତ୍ରା, ଯୁକ୍ତାକ୍ଷର, ଫଳା ଓ ଓଡ଼ିଆ ସଂଖ୍ୟା ୦ ରୁ ୯ ଉଦାହରଣ ଶବ୍ଦ ଏବଂ ବାକ୍ୟ ସହ ଉପଲବ୍ଧ ।',
    guide3Title: '୦୩. ସମ୍ପୂର୍ଣ୍ଣ ବିଜ୍ଞାପନ ମୁକ୍ତ ଓ ମାଗଣା',
    guide3Body:
      'ଓଡ଼ିଆ ଟାଇପିଂ ଟୁଲ୍ - ଓଡ଼ିଆ ଭାଷା ଆପ୍ ସନ୍ଦୀପ୍ ବିଶ୍ୱାଳ ଜି ଙ୍କ ଦ୍ୱାରା ଭାଇବ୍ କୋଡିଂ ମାଧ୍ୟମରେ ନିର୍ମିତ । ସମସ୍ତ ଶିକ୍ଷଣୀୟ ଆପ୍ ଓ ୱେବସାଇଟ୍ ସର୍ବଦା ବିଜ୍ଞାପନ ମୁକ୍ତ ଓ ମାଗଣା ଅଟେ ।',
    footerLeft: 'ଓଡ଼ିଆ ଟାଇପିଂ ଟୁଲ୍ - ଓଡ଼ିଆ ଭାଷା ଆପ୍ · ନିର୍ମାତା: ସନ୍ଦୀପ୍ ବିଶ୍ୱାଳ ଜି',
    footerRight: 'ସମସ୍ତ ଶିକ୍ଷଣୀୟ ଆପ୍ ଓ ୱେବସାଇଟ୍ ଭାଇବ୍ କୋଡିଂ ଦ୍ୱାରା ନିର୍ମିତ · ବିଜ୍ଞାପନ ମୁକ୍ତ ଓ ଚିରକାଳ ମାଗଣା',
    shareBtn: 'ୱେବସାଇଟ୍ ଶେୟାର୍ କରନ୍ତୁ',
    shareCopiedBtn: 'ଲିଙ୍କ୍ କପି ହେଲା',
    backToStudioBtn: 'ଟାଇପିଂ ଷ୍ଟୁଡିଓକୁ ଫେରନ୍ତୁ',
    keymapPageTitle: 'ଓଡ଼ିଆ ଟାଇପିଂ ସାରଣୀ ଓ ଯୁକ୍ତାକ୍ଷର ନିର୍ଦ୍ଦେଶିକା',
    keymapPageSubtitle:
      'କେଉଁ ଇଂରାଜୀ ଅକ୍ଷର ଲେଖିଲେ କେଉଁ ଓଡ଼ିଆ ଅକ୍ଷର, ମାତ୍ରା ବା ଯୁକ୍ତାକ୍ଷର ଆସିବ, ଏଠାରୁ ସହଜରେ ଦେଖନ୍ତୁ ଓ ଅଭ୍ୟାସ କରନ୍ତୁ ।',
    keymapAllTab: 'ସମସ୍ତ ବର୍ଣ୍ଣ',
    keymapSearchPlaceholder: 'ଅକ୍ଷର ବା ଉଦାହରଣ ଖୋଜନ୍ତୁ...',
    keymapShortcutsTitle: 'ଦ୍ରୁତ ଟାଇପିଂ ଉଦାହରଣ',
    keymapKeyColumn: 'ଟାଇପ୍ କରନ୍ତୁ',
    keymapOutputColumn: 'ଓଡ଼ିଆ ଅକ୍ଷର',
    keymapExampleColumn: 'ଉଦାହରଣ',
    keymapTryBtn: 'ଷ୍ଟୁଡିଓରେ ଲେଖନ୍ତୁ',
    keymapNoResults: 'ଆପଣ ଖୋଜୁଥିବା ଅକ୍ଷର ମିଳିଲା ନାହିଁ ।',
    keymapJuktaNote: 'ଯୁକ୍ତାକ୍ଷର ଲେଖିବା ପାଇଁ ଇଂରାଜୀ ଧ୍ୱନି ଟାଇପ୍ କରି ସ୍ପେସ୍ ଦବାନ୍ତୁ କିମ୍ବା କ୍ଲିକ୍ କରି କପି କରନ୍ତୁ ।',
    keymapKidsBadge: 'ଆପଣଙ୍କ କୁନି କୁନି ପିଲାଙ୍କ ପାଇଁ ବିଶେଷ ଉପହାର',
    keymapKidsHeadline: 'ଆପଣଙ୍କ କୁନି କୁନି ପିଲାଙ୍କ ପାଇଁ “ଓଡ଼ିଆ ଭାଷା ଆପ୍” ହେଉଛି ସବୁଠୁ ଭଲ ଆପ୍ !',
    keymapKidsSubtext:
      'ସରଳ ବର୍ଣ୍ଣବୋଧ, ସୁନ୍ଦର ଚିତ୍ର, ଶୁଦ୍ଧ ଉଚ୍ଚାରଣ ଓ ମଜାଦାର ଶବ୍ଦ ଶିକ୍ଷା ସହ ପିଲାମାନେ ଆନନ୍ଦରେ ଓଡ଼ିଆ ପଢ଼ିବା ଓ ଲେଖିବା ଶିଖିବେ — ସମ୍ପୂର୍ଣ୍ଣ ବିଜ୍ଞାପନ ମୁକ୍ତ ଏବଂ ଚିରକାଳ ମାଗଣା ।',
    keymapOpenGuideBtn: 'ସମ୍ପୂର୍ଣ୍ଣ ଟାଇପିଂ ସାରଣୀ ଦେଖନ୍ତୁ',
    error404Code: '୪୦୪',
    error404Title: 'କ୍ଷମା କରିବେ, ଏହି ପୃଷ୍ଠାଟି ମିଳିଲା ନାହିଁ',
    error404Desc:
      'ଆପଣ ଖୋଜୁଥିବା ଠିକଣାଟି ବଦଳି ଯାଇଛି କିମ୍ବା ଉପଲବ୍ଧ ନାହିଁ । ତଳେ ଥିବା ବଟନ୍ ଦବାଇ ମୁଖ୍ୟ ପୃଷ୍ଠାକୁ ଫେରନ୍ତୁ କିମ୍ବା ଓଡ଼ିଆ ଭାଷା ଆପ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ ।',
    error404HomeBtn: 'ମୁଖ୍ୟ ପୃଷ୍ଠାକୁ ଫେରନ୍ତୁ',
    error404DownloadBtn: 'ଓଡ଼ିଆ ଭାଷା ଆପ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ',
    apiPageTitle: 'ଓଡ଼ିଆ ଟାଇପିଂ ଏପିଆଇ ଏବଂ ଡିଫଲ୍ଟ ତଥ୍ୟ ସୂଚନା',
    apiPageSubtitle:
      'ଆପଣଙ୍କ ଆପ୍ କିମ୍ବା ୱେବସାଇଟ୍‌ରେ ତୁରନ୍ତ ଇଂରାଜୀରୁ ଓଡ଼ିଆ ଲିପ୍ୟନ୍ତର ଯୋଡ଼ିବା ପାଇଁ ମାଗଣା ଓ ବିଜ୍ଞାପନ-ମୁକ୍ତ ଏପିଆଇ ବ୍ୟବହାର କରନ୍ତୁ ।',
    apiTesterTitle: 'ଜୀବନ୍ତ ଏପିଆଇ ପରୀକ୍ଷଣ',
    apiTesterBtn: 'ପରୀକ୍ଷା କରନ୍ତୁ',
    apiEndpointsTitle: 'ଏପିଆଇ ଠିକଣା ଓ ଉତ୍ତର ଢାଞ୍ଚା',
    apiExamplesTitle: 'ବ୍ୟବହାର ଉଦାହରଣ କୋଡ୍',
    apiDatasetTitle: 'ସମ୍ପୂର୍ଣ୍ଣ ଡିଫଲ୍ଟ ଶବ୍ଦକୋଷ ତଥ୍ୟ',
    apiDatasetDesc: 'ଅଫଲାଇନ୍ ବ୍ୟବହାର ପାଇଁ ସମସ୍ତ ଡିଫଲ୍ଟ ଶବ୍ଦ, ବିରାମଚିହ୍ନ ଓ ସଂଖ୍ୟା ଗୋଟିଏ ଫାଇଲ୍‌ରେ ଉପଲବ୍ଧ ।',
    apiDatasetDownloadBtn: 'ତଥ୍ୟ ଫାଇଲ୍ ଦେଖନ୍ତୁ',
    apiVisitWebsiteBtn: 'ୱେବସାଇଟ୍ ଦେଖନ୍ତୁ',
  },
  en: {
    brandName: 'Odia Typing Tool - Odia Bhasa App',
    brandShort: 'Odia Typing Tool',
    navEditor: 'Typing Studio',
    navKeymap: 'Typing Chart',
    navBarnabodha: 'Barnabodha Explorer',
    navHistory: 'Typing History',
    navTemplates: 'Example Sentences & Notes',
    navGuide: 'Guide & Info',
    navApi: 'API',
    githubAriaLabel: 'Open Source on GitHub',
    topAppDownloadBtn: 'Download App',
    kicker1: 'Odia Phonetic Transliteration',
    kicker2: 'Complete Barnabodha',
    kicker3: 'Ad-Free & Free Forever',
    heroTitle: 'Write in English, Get Instant Odia Script',
    heroSubtitle:
      'Type phonetically in English and press Space to convert to Odia script instantly. Explore the complete Barnabodha alphabet, conjuncts, and numerals.',
    engineBoth: 'Both',
    engineDefault: 'Default',
    engineHybrid: 'Hybrid',
    typingModeOdia: 'Odia Phonetic',
    typingModeEnglish: 'Direct English (Ctrl+M)',
    fontNormal: 'A',
    fontLarge: 'A+',
    fontXLarge: 'A++',
    copyBtn: 'Copy Odia Text',
    copiedBtn: 'Copied!',
    downloadBtn: 'Download .txt',
    clearBtn: 'Clear',
    undoBtn: 'Undo',
    redoBtn: 'Redo',
    lightModeBtn: 'Light',
    darkModeBtn: 'Dark',
    langOdiaBtn: 'ଓଡ଼ିଆ',
    langEnglishBtn: 'English',
    placeholder:
      'Type here in English (e.g. namaskar, odisha, aangya) and press Space to convert to Odia...',
    suggestionHint: 'Space or 1–9 to accept · ← → to cycle · . for । or . · Ctrl+Z/Ctrl+Shift+Z Undo/Redo',
    wordsLabel: 'words',
    charsLabel: 'characters',
    saveNoteBtn: 'Save to Notes',
    activeModeLabel: 'Mode:',
    barnabodhaTitle: 'Interactive Odia Barnabodha & Alphabet Explorer',
    barnabodhaSubtitle:
      'Explore all Swarabarna, Byanjanabarna, Matra, 66+ Juktakshara, Phala, and Sankhya (0–9) with authentic Odia words and sentences.',
    tabSwara: 'Swarabarna',
    tabByanjana: 'Byanjanabarna',
    tabMatra: 'Matra',
    tabJukta: 'Juktakshara',
    tabPhala: 'Phala',
    tabSankhya: 'Numerals 0–9',
    showDeprecated: 'Show Classical Letters',
    charPronunciationLabel: 'Phonetic Key:',
    classicalLabel: 'Classical Letter',
    insertCharBtn: 'Insert Character',
    exampleWordsHeading: 'Example Words — Click to insert',
    exampleSentencesHeading: 'Barnabodha Example Sentences',
    halantBtn: '୍ Halant',
    purnaachedaBtn: '। Purnaacheda',
    spaceBtn: 'Space',
    historyTitle: 'Your Recent Typing History',
    historySubtitle: 'Words and sentences you write are automatically logged here for quick reuse.',
    clearHistoryBtn: 'Clear History',
    emptyHistoryText: 'No typing history yet. Type a word above and press Space to log it here.',
    templatesTitle: 'Example Odia Sentences',
    templatesSubtitle: 'Insert or copy everyday Odia sentences with one click.',
    savedNotesTitle: 'Saved Odia Notes & Drafts',
    savedNotesSubtitle: 'Bookmark your Odia paragraphs locally for future use.',
    emptyNotesText: 'No saved Odia notes yet',
    saveDraftBtn: 'Save Current Draft',
    insertBtn: 'Insert',
    shortCopyBtn: 'Copy',
    poweredByBadge: 'Powered by Odia Bhasa App',
    odiaBhasaAppName: 'Odia Bhasa App (ଓଡ଼ିଆ ଭାଷା ଆପ୍)',
    odiaBhasaTagline: 'ଶିଖିବା ଓ ପଢିବାପାଇଁ ସର୍ବଶ୍ରେଷ୍ଠ ଓଡ଼ିଆ ଆପ୍',
    playStoreBtn: 'Get it on Google Play',
    stickyDownloadBtn: 'Download',
    creatorMissionTitle: 'Created by Sandeep Biswal G',
    creatorMissionText:
      'All learning apps and websites made by Sandeep Biswal G are vibe coded — every learning app and website is 100% ad-free and free forever.',
    guideSectionTitle: 'Odia Phonetic Typing Guide & Features',
    guide1Title: '01. Default, Hybrid & Both Modes',
    guide1Body:
      'By default, Both mode is active—combining instant offline Barnabodha phonetic predictions with live transliteration suggestions for maximum accuracy.',
    guide2Title: '02. Complete Barnabodha Alphabet & Juktakshara',
    guide2Body:
      'Includes all Swarabarna vowels, Byanjanabarna consonants, Matras, 66+ Juktakshara conjuncts, 7 Phala forms, and Odia Sankhya numerals (0 to 9) with clickable words and sentences.',
    guide3Title: '03. Vibe Coded · Ad-Free & Free Forever',
    guide3Body:
      'Odia Typing Tool - Odia Bhasa App and all educational apps by Sandeep Biswal G are vibe coded with a clear promise: learning apps and websites are always ad-free and free forever.',
    footerLeft: 'Odia Typing Tool - Odia Bhasa App · Created by Sandeep Biswal G',
    footerRight: 'All learning apps & websites by Sandeep Biswal G are vibe coded, ad-free, and free forever',
    shareBtn: 'Share Website',
    shareCopiedBtn: 'Link Copied!',
    backToStudioBtn: 'Back to Typing Studio',
    keymapPageTitle: 'Odia Phonetic Keymap & Juktakhyara Typing Chart',
    keymapPageSubtitle:
      'See exactly what English letters to type to get each Odia vowel, consonant, matra, numeral, and Juktakhyara conjunct.',
    keymapAllTab: 'All Categories',
    keymapSearchPlaceholder: 'Search by Odia letter or English key (e.g. aa, khya, ntra)...',
    keymapShortcutsTitle: 'Quick Word & Combination Examples',
    keymapKeyColumn: 'Type in English',
    keymapOutputColumn: 'Odia Output',
    keymapExampleColumn: 'Example',
    keymapTryBtn: 'Try in Studio',
    keymapNoResults: 'No matching characters or keystrokes found.',
    keymapJuktaNote: 'Type the English phonetic sound in the studio and press Space, or tap any card below to copy.',
    keymapKidsBadge: 'Special Recommendation for Little Learners',
    keymapKidsHeadline: 'Apananka kuni kuni pilanka pain “Odia Bhasa App” heuchhi sabuthu bhala app!',
    keymapKidsSubtext:
      'For your little ones, Odia Bhasa App is the best app to learn Barnabodha letters, pronunciation, and Odia words joyfully — 100% ad-free and free forever.',
    keymapOpenGuideBtn: 'Open Full Typing Chart',
    error404Code: '୪୦୪',
    error404Title: 'Page Not Found',
    error404Desc:
      'The page you are looking for may have moved or does not exist. Return to the typing studio home page or download the Odia Bhasa App below.',
    error404HomeBtn: 'Back to Home',
    error404DownloadBtn: 'Download Odia Bhasa App',
    apiPageTitle: 'Instant Odia Typing API & Default Dataset',
    apiPageSubtitle:
      'Integrate instant English-to-Odia phonetic transliteration into your website, mobile app, or backend for free with zero API keys.',
    apiTesterTitle: 'Live Instant API Tester',
    apiTesterBtn: 'Test Endpoint',
    apiEndpointsTitle: 'REST Endpoints & JSON Response',
    apiExamplesTitle: 'Ready-to-Use Code Examples',
    apiDatasetTitle: 'Full Default Dataset (data.json)',
    apiDatasetDesc:
      'All default phonetic words, punctuation, and numerals stored cleanly for instant offline or server lookup.',
    apiDatasetDownloadBtn: 'Open data.json',
    apiVisitWebsiteBtn: 'Visit Odia Bhasa App',
  },
};


/**
 * Complete Odia Barnabodha Dataset:
 * - swarabarna (Vowels)
 * - matra (Vowel Signs & Modifiers)
 * - byanjanabarna (Consonants)
 * - sankhya (Odia Numerals 0 to 100 with Odia word names)
 * - juktakhyara (66+ Odia Conjunct Consonants with words & sentences)
 * - phala (Subjoined Consonant Forms: Ya, Ra, Wa, Ma, Na, La)
 */

const BARNABODHA_DATA = {
  swarabarna: [
    {
      char: "ଅ",
      roman: "a",
      deprecated: false,
      data: {
        words: ["ଅରଟ", "ଅଜା"],
        sentences: ["ଅରଟ ରେ ସୂତା ବୁଣା ଯାଏ ।", "ମୋ ଅଜା ମୋତେ ବହୁତ ଭଲ ପାଆନ୍ତି ।"]
      }
    },
    {
      char: "ଆ",
      roman: "aa",
      deprecated: false,
      data: {
        words: ["ଆକାଶ", "ଆମ"],
        sentences: ["ଆକାଶର ରଙ୍ଗ ନୀଳ ।", "ଆମ ଦେଶର ନାମ ଭାରତ ।"]
      }
    },
    {
      char: "ଇ",
      roman: "i",
      deprecated: false,
      data: {
        words: ["ନାମ: ହର୍ଷ ଇ", "ଇଟା", "ଇଛା"],
        sentences: ["ଇଟାରେ ଘର ତିଆରି ହୁଏ ।", "ମୋର ପଢିବାକୁ ଇଛା ଅଛି ।"]
      }
    },
    {
      char: "ଈ",
      roman: "ee / ii",
      deprecated: false,
      data: {
        words: ["ନାମ: ଦୀର୍ଘ ଈ", "ଈଶ୍ୱର", "ଈର୍ଷା"],
        sentences: ["ଈଶ୍ୱର ସବୁଠାରେ ଅଛନ୍ତି ।", "କାହା ପ୍ରତି ଈର୍ଷା କରିବା ଉଚିତ୍ ନୁହେଁ ।"]
      }
    },
    {
      char: "ଉ",
      roman: "u",
      deprecated: false,
      data: {
        words: ["ନାମ: ହର୍ଷ ଉ", "ଉପର", "ଉଠ"],
        sentences: ["ଟେବୁଲ ଉପରେ ବହି ଅଛି ।", "ସକାଳୁ ଜଲଦି ଉଠ ।"]
      }
    },
    {
      char: "ଊ",
      roman: "oo / uu",
      deprecated: false,
      data: {
        words: ["ନାମ: ଦୀର୍ଘ ଊ", "ଊଣା"],
        sentences: ["ତରକାରୀରେ ଲୁଣ ଊଣା ହେଲା ।"]
      }
    },
    {
      char: "ଋ",
      roman: "ru / ri",
      deprecated: false,
      data: {
        words: ["ନାମ: ହର୍ଷ ଋ", "ଋଷି", "ଋତୁ"],
        sentences: ["ବନରେ ଋଷି ତପସ୍ୟା କରନ୍ତି ।", "ଶୀତ ଋତୁ ରେ ଧାନ ଅମଳ ହୁଏ ।"]
      }
    },
    {
      char: "ୠ",
      roman: "ruu",
      deprecated: true,
      data: {
        words: ["ନାମ: ଦୀର୍ଘ ୠ", "ପୁରାତନ ବର୍ଣ୍ଣ"],
        sentences: ["ଏହା ଏକ ପୁରାତନ ବର୍ଣ୍ଣ ।"]
      }
    },
    {
      char: "ଏ",
      roman: "e",
      deprecated: false,
      data: {
        words: ["ଏକ", "ଏବେ"],
        sentences: ["ରବି ଏକ ଭଲ ପିଲା ।", "ମୁଁ ଏବେ ପାଠ ପଢୁଛି ।"]
      }
    },
    {
      char: "ଐ",
      roman: "ai / oi",
      deprecated: false,
      data: {
        words: ["ଐକ୍ୟ", "ଐରାବତ"],
        sentences: ["ଜାତୀୟ ଐକ୍ୟ ବଜାୟ ରଖ ।", "ଇନ୍ଦ୍ରଙ୍କ ବାହନର ନାମ ଐରାବତ ।"]
      }
    },
    {
      char: "ଓ",
      roman: "o",
      deprecated: false,
      data: {
        words: ["ଓଟ", "ଓଜନ"],
        sentences: ["ଓଟ ହେଉଛି ମରୁଭୂମିର ଜାହାଜ ।", "ଦୋକାନୀ ଜିନିଷ ଗୁଡିକ ଓଜନ କରେ ।"]
      }
    },
    {
      char: "ଔ",
      roman: "au / ou",
      deprecated: false,
      data: {
        words: ["ଔଷଧ"],
        sentences: ["ଦେହ ଖରାପ ହେଲେ ଔଷଧ ଖାଅ ।", "ଠିକ୍ ସମୟରେ ଔଷଧ ସେବନ କର ।"]
      }
    },
    {
      char: "ଌ",
      roman: "lu",
      deprecated: true,
      data: {
        words: ["ପୁରାତନ ବର୍ଣ୍ଣ"],
        sentences: ["ଏହା ଏକ ପୁରାତନ ବର୍ଣ୍ଣ ।"]
      }
    },
    {
      char: "ୡ",
      roman: "luu",
      deprecated: true,
      data: {
        words: ["ପୁରାତନ ବର୍ଣ୍ଣ"],
        sentences: ["ଏହା ଏକ ପୁରାତନ ବର୍ଣ୍ଣ ।"]
      }
    }
  ],
  matra: [
    {
      char: "ା",
      roman: "aa",
      deprecated: false,
      data: {
        words: ["ବାପା", "ମା", "ରାଜା", "ଭାଇ"],
        sentences: ["ବାପା ମୋତେ ପାଠ ପଢ଼ାଉଛନ୍ତି ।", "ମା ଘରେ ରୋଷେଇ କରୁଛନ୍ତି ।", "ସେ ଜଣେ ଦୟାଳୁ ରାଜା ଥିଲେ ।", "ମୋ ଭାଇ ବହୁତ ଭଲ ଖେଳେ ।"]
      }
    },
    {
      char: "ି",
      roman: "i",
      deprecated: false,
      data: {
        words: ["ଦିନ", "ଚିଲ"],
        sentences: ["ଆଜି ଏକ ସୁନ୍ଦର ଦିନ ।", "ଆକାଶରେ ଏକ ଚିଲ ଉଡୁଛି ।"]
      }
    },
    {
      char: "ୀ",
      roman: "ee",
      deprecated: false,
      data: {
        words: ["ନଦୀ", "ଗୀତ"],
        sentences: ["ନଦୀ କୂଳରେ ଗାଁ'ଟିଏ ଅଛି ।", "ସେ ସୁନ୍ଦର ଗୀତ ଗାଏ ।"]
      }
    },
    {
      char: "ୁ",
      roman: "u",
      deprecated: false,
      data: {
        words: ["ଫୁଲ", "ପୁଅ"],
        sentences: ["ବଗିଚାରେ ଏକ ଗୋଲାପ ଫୁଲ ଫୁଟିଛି ।", "ତାଙ୍କ ପୁଅ ଭଲ କବାଡି ଖେଳେ ।"]
      }
    },
    {
      char: "ୂ",
      roman: "oo",
      deprecated: false,
      data: {
        words: ["ମୂଳ", "ଦୂର"],
        sentences: ["ଗଛ ମୂଳରେ ପ୍ରତିଦିନ ପାଣି ଦିଅ ।", "ସେହି ସହରଟି ଏଠାରୁ ବହୁତ ଦୂରରେ ଅଛି ।"]
      }
    },
    {
      char: "ୃ",
      roman: "ru",
      deprecated: false,
      data: {
        words: ["କୃଷକ", "ଗୃହ"],
        sentences: ["କୃଷକ ବିଲରେ କାମ କରେ ।", "ଆମେ ଏକ ସୁନ୍ଦର ଗୃହରେ ରହୁ ।"]
      }
    },
    {
      char: "େ",
      roman: "e",
      deprecated: false,
      data: {
        words: ["ତେଲ", "ଦେଶ"],
        sentences: ["ବଜାରରେ ତେଲର ଦାମ୍ ବଢ଼ିଯାଇଛି ।", "ଆମ ଦେଶର ନାମ ଭାରତ ।"]
      }
    },
    {
      char: "ୈ",
      roman: "ai",
      deprecated: false,
      data: {
        words: ["ଦୈନିକ"],
        sentences: ["ସ୍ୱାସ୍ଥ୍ୟ ପାଇଁ ଦୈନିକ ବ୍ୟାୟାମ ଆବଶ୍ୟକ ।"]
      }
    },
    {
      char: "ୋ",
      roman: "o",
      deprecated: false,
      data: {
        words: ["ଲୋକ", "ଭୋକ"],
        sentences: ["ବାଟରେ ବହୁତ ଲୋକ ଯାଉଛନ୍ତି ।", "ମୋତେ ଭୋକ ଲାଗୁଛି କ'ଣ ଖାଇବି?"]
      }
    },
    {
      char: "ୌ",
      roman: "au",
      deprecated: false,
      data: {
        words: ["ମୌନ", "ଚୌକି"],
        sentences: ["ଶ୍ରେଣୀରେ ମୌନ ରୁହ ।", "ଆମ ଘରେ ଏକ କାଠର ଚୌକି ଅଛି ।"]
      }
    },
    {
      char: "ୖ",
      roman: "ai-mark",
      deprecated: true,
      data: {
        words: ["ପୁରାତନ ବର୍ଣ୍ଣ"],
        sentences: ["ଏହା ଏକ ପୁରାତନ ବର୍ଣ୍ଣ ।"]
      }
    },
    {
      char: "ୗ",
      roman: "au-mark",
      deprecated: true,
      data: {
        words: ["ପୁରାତନ ବର୍ଣ୍ଣ"],
        sentences: ["ଏହା ଏକ ପୁରାତନ ବର୍ଣ୍ଣ ।"]
      }
    },
    {
      char: "୍",
      roman: "halant",
      deprecated: false,
      data: {
        words: ["ନାମ: ହଳନ୍ତ"],
        sentences: ["ଦାମ୍ ଭଳି ଶବ୍ଦ", "ପ+ତ୍+ର= ପତ୍ର", "ଯୁକ୍ତାକ୍ଷର ପାଇଁ ମଧ୍ୟ ବ୍ୟବହାର କରାଯାଏ ।"]
      }
    },
    {
      char: "଼",
      roman: "nukta",
      deprecated: false,
      data: {
        words: ["ଓଡ଼ିଆ", "ପଡ଼ିଲା"],
        sentences: ["ଏହା ଡ ଓ ଢ ଧ୍ୱନି ପାଇଁ ବ୍ୟବହୃତ ହୁଏ ।", "ଗଛରୁ ଫଳଟି ପଡ଼ିଲା ।"]
      }
    },
    {
      char: "ୄ",
      roman: "ruu-matra",
      deprecated: true,
      data: {
        words: ["ପୁରାତନ ବର୍ଣ୍ଣ"],
        sentences: ["ଏହା ଏକ ପୁରାତନ ବର୍ଣ୍ଣ ।"]
      }
    },
    {
      char: "ୢ",
      roman: "lu-matra",
      deprecated: true,
      data: {
        words: ["ପୁରାତନ ବର୍ଣ୍ଣ"],
        sentences: ["ଏହା ଏକ ପୁରାତନ ବର୍ଣ୍ଣ ।"]
      }
    },
    {
      char: "ୣ",
      roman: "luu-matra",
      deprecated: true,
      data: {
        words: ["ପୁରାତନ ବର୍ଣ୍ଣ"],
        sentences: ["ଏହା ଏକ ପୁରାତନ ବର୍ଣ୍ଣ ।"]
      }
    }
  ],
  byanjanabarna: [
    {
      char: "କ",
      roman: "ka",
      deprecated: false,
      data: {
        words: ["କମଳା", "କଦଳୀ"],
        sentences: ["ମୋତେ କମଳା ଖାଇବାକୁ ଭଲ ଲାଗେ ।", "ମୁଁ କଦଳୀ ଖାଇବାକୁ ଭଲପାଏ ।"]
      }
    },
    {
      char: "ଖ",
      roman: "kha",
      deprecated: false,
      data: {
        words: ["ଖବର", "ଖରା"],
        sentences: ["ଖବର କାଗଜ ପଢିବା ଭଲ ।", "ଆଜି ବହୁତ ଖରା ହେଉଛି ।"]
      }
    },
    {
      char: "ଗ",
      roman: "ga",
      deprecated: false,
      data: {
        words: ["ଗାଈ", "ଗଛ"],
        sentences: ["ଗାଈ ଆମକୁ କ୍ଷୀର ଦିଏ ।", "ଗଛ ଆମକୁ ଛାଇ ଦିଏ ।"]
      }
    },
    {
      char: "ଘ",
      roman: "gha",
      deprecated: false,
      data: {
        words: ["ଘର", "ଘଣ୍ଟା"],
        sentences: ["ଆମ ଘର ଆଗରେ ଆମ୍ବ ଗଛଟିଏ ଅଛି ।", "ଆମ ବିଦ୍ୟାଳୟ ରେ ଏକ କାନ୍ଥ ଘଣ୍ଟା ଅଛି ।"]
      }
    },
    {
      char: "ଙ",
      roman: "nga",
      deprecated: false,
      data: {
        words: ["ରଙ୍ଗ"],
        sentences: ["ଆମ ଜାତୀୟ ପତାକାରେ ତିନୋଟି ରଙ୍ଗ ଅଛି ।", "ଙ ବର୍ଣ୍ଣର ସ୍ୱତନ୍ତ୍ର ବ୍ୟବହାର ନାହିଁ ।"]
      }
    },
    {
      char: "ଚ",
      roman: "cha",
      deprecated: false,
      data: {
        words: ["ଚକ", "ଚଷମା", "ଚଢ଼େଇ"],
        sentences: ["ଗାଡିର ଚକ ଗୋଲ ଅଟେ ।", "ବାପା ଚଷମା ପିନ୍ଧନ୍ତି ।", "ଚଢ଼େଇ ଆକାଶରେ ଉଡ଼େ ।"]
      }
    },
    {
      char: "ଛ",
      roman: "chha",
      deprecated: false,
      data: {
        words: ["ଛତା", "ଛବି"],
        sentences: ["ବର୍ଷା ହେଲେ ଛତା ଦରକାର ।", "ଛବିଟି ସୁନ୍ଦର ଦିଶୁଛି ।"]
      }
    },
    {
      char: "ଜ",
      roman: "ja",
      deprecated: false,
      data: {
        words: ["ଜଳ", "ଜାମୁକୋଳି"],
        sentences: ["ଜଳ ବିନା ଜୀବନ ଅସମ୍ଭବ ।", "ଜାମୁକୋଳି ଖାଇବାକୁ ସ୍ୱାଦିଷ୍ଟ ।"]
      }
    },
    {
      char: "ଝ",
      roman: "jha",
      deprecated: false,
      data: {
        words: ["ଝରକା", "ଝରଣା"],
        sentences: ["ଝରକା ଦେଇ ପବନ ଆସେ ।", "ଝରଣା ପାଣି ଥଣ୍ଡା ।"]
      }
    },
    {
      char: "ଞ",
      roman: "nya",
      deprecated: false,
      data: {
        words: ["ଞ"],
        sentences: ["ଞ ବର୍ଣ୍ଣର ସ୍ୱତନ୍ତ୍ର ବ୍ୟବହାର ନାହିଁ ।"]
      }
    },
    {
      char: "ଟ",
      roman: "ta",
      deprecated: false,
      data: {
        words: ["ଟଗର", "ଟଙ୍କା"],
        sentences: ["ଟଗର ଫୁଲର ରଙ୍ଗ ଧଳା ।", "ଟଙ୍କା ସଞ୍ଚୟ କର ।"]
      }
    },
    {
      char: "ଠ",
      roman: "tha",
      deprecated: false,
      data: {
        words: ["ଠକ", "ଠାକୁର"],
        sentences: ["ଠକ ଲୋକଙ୍କୁ ବିଶ୍ୱାସ କରନି ।", "ଆମେ ଠାକୁରଙ୍କୁ ପୂଜା କରୁ ।"]
      }
    },
    {
      char: "ଡ",
      roman: "da",
      deprecated: false,
      data: {
        words: ["ଡର", "ଡାକ୍ତର"],
        sentences: ["ମିଛ କହିବାକୁ ଡର ଲାଗେ ।", "ଅସୁସ୍ଥ ହେଲେ ଡାକ୍ତରଙ୍କ ପାଖକୁ ଯାଅ ।"]
      }
    },
    {
      char: "ଢ",
      roman: "dha",
      deprecated: false,
      data: {
        words: ["ଢଗ", "ଢାଙ୍କୁଣୀ"],
        sentences: ["ଢଗ ଢମାଳି ମଜାଦାର ଅଟେ ।", "ଖାଦ୍ୟକୁ ଢାଙ୍କୁଣୀ ଦେଇ ରଖ ।"]
      }
    },
    {
      char: "ଣ",
      roman: "na",
      deprecated: false,
      data: {
        words: ["ହରିଣ", "କ'ଣ"],
        sentences: ["ହରିଣ ଜଙ୍ଗଲରେ ରହେ ।", "ତୁମେ କ'ଣ କରୁଛ?"]
      }
    },
    {
      char: "ତ",
      roman: "ta",
      deprecated: false,
      data: {
        words: ["ତରାଜୁ", "ତାରା"],
        sentences: ["ଦୋକାନୀ ତରାଜୁରେ ଓଜନ କରେ ।", "ରାତି ଆକାଶରେ ତାରା ଝଲକେ ।"]
      }
    },
    {
      char: "ଥ",
      roman: "tha",
      deprecated: false,
      data: {
        words: ["ଥଣ୍ଡା", "ଥାଳି"],
        sentences: ["ଆଜି ବହୁତ ଥଣ୍ଡା ଲାଗୁଛି ।", "ଆମେ ଥାଳିରେ ଖାଉ ।"]
      }
    },
    {
      char: "ଦ",
      roman: "da",
      deprecated: false,
      data: {
        words: ["ଦହି", "ଦରଜା"],
        sentences: ["ଦହି ଖାଇବା ସ୍ୱାସ୍ଥ୍ୟ ପାଇଁ ଭଲ ।", "ଘରର ଦରଜା ବନ୍ଦ କର ।"]
      }
    },
    {
      char: "ଧ",
      roman: "dha",
      deprecated: false,
      data: {
        words: ["ଧାନ", "ଧନ"],
        sentences: ["ଧାନରୁ ଚାଉଳ ହୁଏ ।", "ବିଦ୍ୟା ଅଟଇ ମହା ଧନ ।"]
      }
    },
    {
      char: "ନ",
      roman: "na",
      deprecated: false,
      data: {
        words: ["ନଦୀ", "ନଖ"],
        sentences: ["ମହାନଦୀ ଓଡ଼ିଶାର ବଡ ନଦୀ ।", "ନଖକୁ ସଫା ରଖ ।"]
      }
    },
    {
      char: "ପ",
      roman: "pa",
      deprecated: false,
      data: {
        words: ["ପତ୍ର", "ପାଣି"],
        sentences: ["ଗଛରେ ପତ୍ର ଥାଏ ।", "ପାଣି ଆମ ଜୀବନ ଅଟେ ।"]
      }
    },
    {
      char: "ଫ",
      roman: "pha / fa",
      deprecated: false,
      data: {
        words: ["ଫଳ", "ଫୁଲ"],
        sentences: ["ଫଳ ଖାଇବା ଶରୀର ପାଇଁ ଲାଭଦାୟକ ।", "ବଗିଚାରେ ଫୁଲ ଫୁଟିଛି ।"]
      }
    },
    {
      char: "ବ",
      roman: "ba",
      deprecated: false,
      data: {
        words: ["ବହି", "ବଗ"],
        sentences: ["ମୁଁ ବହି ପଢୁଛି ।", "ବଗ ପୋଖରୀରେ ମାଛ ଧରେ ।"]
      }
    },
    {
      char: "ଭ",
      roman: "bha / va",
      deprecated: false,
      data: {
        words: ["ଭଉଣୀ", "ଭାତ"],
        sentences: ["ମୋର ସାନ ଭଉଣୀ ଅଛି ।", "ଆମେ ପ୍ରତିଦିନ ଭାତ ଖାଉ ।"]
      }
    },
    {
      char: "ମ",
      roman: "ma",
      deprecated: false,
      data: {
        words: ["ମନ୍ଦିର", "ମା"],
        sentences: ["ପୁରୀରେ ଶ୍ରୀ ଜଗନ୍ନାଥ ମନ୍ଦିର ଅଛି ।", "ମା'ଙ୍କୁ ସମ୍ମାନ କର ।"]
      }
    },
    {
      char: "ଯ",
      roman: "ja / ya",
      deprecated: false,
      data: {
        words: ["ଯଜ୍ଞ", "ଯମ"],
        sentences: ["ଋଷିମାନେ ଯଜ୍ଞ କରନ୍ତି ।", "ଯମ ଗୋଟିଏ ରାଜା ।"]
      }
    },
    {
      char: "ର",
      roman: "ra",
      deprecated: false,
      data: {
        words: ["ରଥ", "ରଜ"],
        sentences: ["ରଥଯାତ୍ରା ଓଡ଼ିଶାର ଏକ ବଡ ପର୍ବ ।", "ରଜରେ ମୁଁ ଦୋଳି ଖେଳିଲି ।"]
      }
    },
    {
      char: "ଳ",
      roman: "la",
      deprecated: false,
      data: {
        words: ["ଫଳ", "ଖେଳ"],
        sentences: ["ଗଛରେ ଫଳ ଫଳେ ।", "ହକି ଆମର ଜାତୀୟ ଖେଳ ।"]
      }
    },
    {
      char: "ୱ",
      roman: "wa",
      deprecated: false,
      data: {
        words: ["ୱିକେଟ"],
        sentences: ["କ୍ରିକେଟ ଖେଳରେ ୱିକେଟ୍ ଏକ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଅଂଶ ।"]
      }
    },
    {
      char: "ଶ",
      roman: "sha",
      deprecated: false,
      data: {
        words: ["ନାମ: ତାଲବ୍ୟ ଶ", "ଶିକ୍ଷକ"],
        sentences: ["ଏହା ହେଉଛି : ତାଲବ୍ୟ ଶ", "ଆମ ଶିକ୍ଷକ ବହୁତ ଭଲ ପଢ଼ାନ୍ତି ।"]
      }
    },
    {
      char: "ଷ",
      roman: "sha / sa",
      deprecated: false,
      data: {
        words: ["ନାମ: ମୂର୍ଦ୍ଧନ୍ୟ ଷ", "ଭାଷା"],
        sentences: ["ଏହା ହେଉଛି : ମୂର୍ଦ୍ଧନ୍ୟ ଷ", "ଓଡ଼ିଆ ଆମର ମାତୃଭାଷା ।"]
      }
    },
    {
      char: "ସ",
      roman: "sa",
      deprecated: false,
      data: {
        words: ["ନାମ: ଦନ୍ତ୍ୟ ସ", "ସମୟ"],
        sentences: ["ଏହା ହେଉଛି : ଦନ୍ତ୍ୟ ସ", "ସମୟ କାହାରିକୁ ଅପେକ୍ଷା କରେ ନାହିଁ ।"]
      }
    },
    {
      char: "ହ",
      roman: "ha",
      deprecated: false,
      data: {
        words: ["ହଳ", "ହାତ"],
        sentences: ["ଚାଷୀ ବିଲରେ ହଳ କରେ ।", "ଖାଇବା ପୂର୍ବରୁ ହାତ ଧୋଅ ।"]
      }
    },
    {
      char: "କ୍ଷ",
      roman: "ksha / khya / xa",
      deprecated: false,
      data: {
        words: ["କ୍ଷମା", "ଶିକ୍ଷକ"],
        sentences: ["ଭୁଲ୍ ହେଲେ କ୍ଷମା ମାଗିବା ଉଚିତ୍ ।", "ଶିକ୍ଷକ ଆମକୁ ଭଲ ଜ୍ଞାନ ଦିଅନ୍ତି ।"]
      }
    },
    {
      char: "ୟ",
      roman: "ya",
      deprecated: false,
      data: {
        words: ["ସମୟ", "ବିଜୟ"],
        sentences: ["ସମୟ ମୂଲ୍ୟବାନ ଅଟେ ।", "ପରିଶ୍ରମ କଲେ ନିଶ୍ଚୟ ବିଜୟ ମିଳେ ।"]
      }
    },
    {
      char: "ଲ",
      roman: "la",
      deprecated: false,
      data: {
        words: ["ଲତା", "ଲୁଣ"],
        sentences: ["ଲତା ଗଛରେ ଗୁଡେଇ ହୁଏ ।", "ଲୁଣ ବିନା ଖାଦ୍ୟ ଫିକା ଲାଗେ ।"]
      }
    },
    {
      char: "ଡ଼",
      roman: "da / ra",
      deprecated: false,
      data: {
        words: ["ବଡ଼", "ପାହାଡ଼"],
        sentences: ["ହାତୀ ଏକ ବଡ଼ ଜୀବ ।", "ପାହାଡ଼ ଉପରେ ମନ୍ଦିର ଅଛି ।"]
      }
    },
    {
      char: "ଢ଼",
      roman: "dha / rha",
      deprecated: false,
      data: {
        words: ["ଗାଢ଼"],
        sentences: ["ନୀଳ ରଙ୍ଗ ଗାଢ଼ ଦିଶୁଛି ।"]
      }
    }
  ],
  sankhya: [
    { char: "୦", roman: "0", deprecated: false, data: { words: ["ଶୂନ"], sentences: ["ଗଣିତରେ ଶୂନର ମୂଲ୍ୟ ଅସୀମ ଅଟେ ।"] } },
    { char: "୧", roman: "1", deprecated: false, data: { words: ["ଏକ"], sentences: ["ଚନ୍ଦ୍ର ଆକାଶରେ ଏକ ଅଟେ ।"] } },
    { char: "୨", roman: "2", deprecated: false, data: { words: ["ଦୁଇ"], sentences: ["ମଣିଷର ଦୁଇଟି ଆଖି ଅଛି ।"] } },
    { char: "୩", roman: "3", deprecated: false, data: { words: ["ତିନି"], sentences: ["ଆମ ଜାତୀୟ ପତାକାରେ ତିନୋଟି ରଙ୍ଗ ଅଛି ।"] } },
    { char: "୪", roman: "4", deprecated: false, data: { words: ["ଚାରି"], sentences: ["ଗାଈର ଚାରିଟି ଗୋଡ଼ ଅଛି ।"] } },
    { char: "୫", roman: "5", deprecated: false, data: { words: ["ପାଞ୍ଚ"], sentences: ["ହାତରେ ପାଞ୍ଚଟି ଆଙ୍ଗୁଠି ଅଛି ।"] } },
    { char: "୬", roman: "6", deprecated: false, data: { words: ["ଛଅ"], sentences: ["ଓଡ଼ିଶାରେ ଛଅଟି ଋତୁ ଅନୁଭୂତ ହୁଏ ।"] } },
    { char: "୭", roman: "7", deprecated: false, data: { words: ["ସାତ"], sentences: ["ସପ୍ତାହରେ ସାତ ଦିନ ଥାଏ ।"] } },
    { char: "୮", roman: "8", deprecated: false, data: { words: ["ଆଠ"], sentences: ["ବୁଢ଼ିଆଣୀର ଆଠଟି ଗୋଡ଼ ଥାଏ ।"] } },
    { char: "୯", roman: "9", deprecated: false, data: { words: ["ନଅ"], sentences: ["ନବଗ୍ରହରେ ନଅଟି ଗ୍ରହ ଅଛନ୍ତି ।"] } }
  ],
  juktakhyara: [
    { char: "ଙ୍କ", roman: "nka", deprecated: false, data: { words: ["ଅଙ୍କ", "ଡଙ୍କ"], sentences: ["ଗଣିତରେ ଅଙ୍କ କଷାଯାଏ ।", "କଖାରୁ ଡଙ୍କରେ ତରକାରୀ କରାଯାଏ ।"] } },
    { char: "ଙ୍ଖ", roman: "nkha", deprecated: false, data: { words: ["ଶଙ୍ଖ"], sentences: ["ମନ୍ଦିରରେ ପୂଜାରୀ ଶଙ୍ଖ ଫୁଙ୍କୁଛନ୍ତି ।"] } },
    { char: "ଙ୍ଗ", roman: "nga", deprecated: false, data: { words: ["ରଙ୍ଗ", "ଜଙ୍ଗଲ"], sentences: ["ହୋଲି ଏକ ରଙ୍ଗର ପର୍ବ ଅଟେ ।", "ଜଙ୍ଗଲରେ ବାଘ ରହେ ।"] } },
    { char: "ଙ୍ଘ", roman: "ngha", deprecated: false, data: { words: ["ସଙ୍ଘର୍ଷ"], sentences: ["ଜୀବନରେ ସଫଳତା ପାଇଁ ସଙ୍ଘର୍ଷ କରିବାକୁ ପଡେ ।"] } },
    { char: "ଞ୍ଚ", roman: "ncha", deprecated: false, data: { words: ["ପାଞ୍ଚ", "ମଞ୍ଚ"], sentences: ["ମୋ ପାଖରେ ପାଞ୍ଚଟି ଆମ୍ବ ଅଛି ।", "କଳାକାରମାନେ ମଞ୍ଚ ଉପରେ ଅଭିନୟ କରୁଛନ୍ତି ।"] } },
    { char: "ଞ୍ଛ", roman: "nchha", deprecated: false, data: { words: ["ଲାଞ୍ଛନା"], sentences: ["କାହାକୁ ଲାଞ୍ଛନା ଦେବା ଏକ ଖରାପ ଅଭ୍ୟାସ ।"] } },
    { char: "ଞ୍ଜ", roman: "nja", deprecated: false, data: { words: ["ପଞ୍ଜୁରୀ"], sentences: ["ପଞ୍ଜୁରୀ ଭିତରେ ଶୁଆଟି ରାମ-ରାମ ଡାକୁଛି ।"] } },
    { char: "ଞ୍ଝ", roman: "njha", deprecated: false, data: { words: ["ପଞ୍ଝା"], sentences: ["ବାଘର ପଞ୍ଝା ବହୁତ ଶକ୍ତ ।"] } },
    { char: "ଣ୍ଟ", roman: "nta", deprecated: false, data: { words: ["ଘଣ୍ଟି", "କଣ୍ଟା"], sentences: ["ବିଦ୍ୟାଳୟରେ ଛୁଟି ଘଣ୍ଟି ବାଜିଲା ।", "ମୋ ପଦରେ କଣ୍ଟା ଟିଏ ଫୁଟି ଗଲା ।"] } },
    { char: "ଣ୍ଠ", roman: "ntha", deprecated: false, data: { words: ["କଣ୍ଠ", "ଉତ୍କଣ୍ଠା"], sentences: ["ମୋ ବନ୍ଧୁ ସୁନ୍ଦର କଣ୍ଠରେ ଗୀତ ଗାଇଲା ।", "ମୁଁ ଉତ୍କଣ୍ଠାର ସହ କାର୍ଯ୍ୟ କରେ ।"] } },
    { char: "ଣ୍ଡ", roman: "nda", deprecated: false, data: { words: ["ଦଣ୍ଡ", "ଅଣ୍ଡା"], sentences: ["ବିନା ହେଲମେଟରେ ଗାଡି ଚଳାଇବା ଦଣ୍ଡନୀୟ ଅପରାଧ ।", "ମୋତେ ଅଣ୍ଡା ଖାଇବାକୁ ଭଲ ଲାଗେ ।"] } },
    { char: "ଣ୍ଢ", roman: "ndha", deprecated: false, data: { words: ["ଷଣ୍ଢ"], sentences: ["ରାସ୍ତା ଉପରେ ଏକ ଷଣ୍ଢ ଠିଆ ହୋଇଛି ।"] } },
    { char: "ନ୍ତ", roman: "nta", deprecated: false, data: { words: ["ଅନ୍ତ", "ଶାନ୍ତ"], sentences: ["ସମୟର ଅନ୍ତ ନାହିଁ ।", "ପିଲାଟି ବହୁତ ଶାନ୍ତ ସ୍ୱଭାବର ।"] } },
    { char: "ନ୍ଥ", roman: "ntha", deprecated: false, data: { words: ["ଗ୍ରନ୍ଥ", "ପନ୍ଥା"], sentences: ["ଭାଗବତ ଏକ ପବିତ୍ର ଗ୍ରନ୍ଥ ଅଟେ ।", "ମୋ ପାଖରେ ଅନ୍ୟ କିଛି ପନ୍ଥା ନାହିଁ ।"] } },
    { char: "ନ୍ଦ", roman: "nda", deprecated: false, data: { words: ["ଚନ୍ଦନ", "ଆନନ୍ଦ"], sentences: ["ପୂଜାରେ ଚନ୍ଦନ କାଠ ବ୍ୟବହାର ହୁଏ ।", "ମୋ ସାଙ୍ଗମାନଙ୍କ ସହିତ ମୁଁ ଆନନ୍ଦରେ ଖେଳେ ।"] } },
    { char: "ନ୍ଧ", roman: "ndha", deprecated: false, data: { words: ["ଅନ୍ଧ", "ବନ୍ଧ"], sentences: ["ସାହାଯ୍ୟ ପାଇଁ ଅନ୍ଧ ଲୋକଟି ରାସ୍ତାରେ ଠିଆ ହୋଇଥିଲା ।"] } },
    { char: "ମ୍ପ", roman: "mpa", deprecated: false, data: { words: ["କମ୍ପ", "ଚମ୍ପା"], sentences: ["ଭୂମିକମ୍ପ ସମୟରେ ଘର କମ୍ପି ଉଠିଲା ।"] } },
    { char: "ମ୍ଫ", roman: "mpha", deprecated: false, data: { words: ["ବାମ୍ଫ", "ଲମ୍ଫ"], sentences: ["ଗରମ ପାଣିରୁ ବାମ୍ଫ ବାହାରୁଛି ।"] } },
    { char: "ମ୍ବ", roman: "mba", deprecated: false, data: { words: ["ଆମ୍ବ", "କମ୍ବଳ"], sentences: ["ଆମ୍ବ ଏକ ସୁଆଦିଆ ଫଳ ।"] } },
    { char: "ମ୍ଭ", roman: "mbha", deprecated: false, data: { words: ["ଆରମ୍ଭ", "ସ୍ତମ୍ଭ"], sentences: ["କାମ ଆରମ୍ଭ କରିବା ପୂର୍ବରୁ ଭଗବାନଙ୍କୁ ସ୍ମରଣ କର ।"] } },
    { char: "କ୍କ", roman: "kka", deprecated: false, data: { words: ["ଟକ୍କର"], sentences: ["ଗାଡ଼ି ଦୁଇଟି ମଧ୍ୟରେ ଟକ୍କର ହେଲା ।"] } },
    { char: "କ୍ତ", roman: "kta", deprecated: false, data: { words: ["ଭକ୍ତ", "ରକ୍ତ"], sentences: ["ଭକ୍ତମାନେ ମନ୍ଦିରରେ ଭଗବାନଙ୍କୁ ଦର୍ଶନ କରୁଛନ୍ତି ।"] } },
    { char: "ତ୍କ", roman: "tka", deprecated: false, data: { words: ["ଉତ୍କଳ", "ଚମତ୍କାର"], sentences: ["ଉତ୍କଳ ଦିବସ ଏପ୍ରିଲ ୧ ତାରିଖ ଦିନ ପାଳନ କରାଯାଏ ।"] } },
    { char: "ଚ୍ଚ", roman: "chcha", deprecated: false, data: { words: ["ଉଚ୍ଚ", "ସଚ୍ଚା"], sentences: ["ହିମାଳୟ ପୃଥିବୀର ସବୁଠାରୁ ଉଚ୍ଚ ପର୍ବତମାଳା ।"] } },
    { char: "ଚ୍ଛ", roman: "chchha", deprecated: false, data: { words: ["ସ୍ୱଚ୍ଛ", "ଇଚ୍ଛା"], sentences: ["ଆମେ ଆମ ପରିବେଶକୁ ସ୍ୱଚ୍ଛ ରଖିବା ଉଚିତ୍ ।"] } },
    { char: "ଜ୍ଜ", roman: "jja", deprecated: false, data: { words: ["ସଜ୍ଜା", "ନିର୍ଲଜ୍ଜ"], sentences: ["ବରଯାତ୍ରୀ ପାଇଁ ଗାଡ଼ିଟି ଫୁଲରେ ସଜ୍ଜା ହୋଇଛି ।"] } },
    { char: "ଜ୍ଞ", roman: "gya / jna", deprecated: false, data: { words: ["ବିଜ୍ଞ", "ଅଜ୍ଞ"], sentences: ["ବିଜ୍ଞ ଲୋକମାନେ ସବୁବେଳେ ଜ୍ଞାନ ଅର୍ଜନ କରନ୍ତି ।"] } },
    { char: "ଟ୍ଟ", roman: "tta", deprecated: false, data: { words: ["ଭଟ୍ଟା"], sentences: ["ସମୁଦ୍ରରେ ଭଟ୍ଟା ସୃଷ୍ଟି ହୁଏ ।"] } },
    { char: "ଡ୍ଗ", roman: "dga", deprecated: false, data: { words: ["ଖଡ୍ଗଧାରୀ"], sentences: ["ଖଡ୍ଗଧାରୀ ଯୋଦ୍ଧା ଯୁଦ୍ଧ ପାଇଁ ପ୍ରସ୍ତୁତ ହେଲେ ।"] } },
    { char: "ଡ୍ଡ", roman: "dda", deprecated: false, data: { words: ["ଉଡ୍ଡୟନ"], sentences: ["ଗଛରୁ ପକ୍ଷୀଗୁଡିକ ଦୂରକୁ ଉଡ୍ଡୟନ କଲେ ।"] } },
    { char: "ତ୍ତ", roman: "tta", deprecated: false, data: { words: ["ଉତ୍ତର", "ଚିତ୍ତ"], sentences: ["ପ୍ରଶ୍ନର ଉତ୍ତର ସଠିକ୍ ଭାବେ ଦିଅ ।"] } },
    { char: "ତ୍ଥ", roman: "ttha", deprecated: false, data: { words: ["ଉତ୍ଥାନ"], sentences: ["ସୂର୍ଯ୍ୟଙ୍କ ଉତ୍ଥାନ ସକାଳୁ ହୁଏ ।"] } },
    { char: "ଦ୍ୱ", roman: "dwa", deprecated: false, data: { words: ["ଦ୍ୱାର", "ଦ୍ୱନ୍ଦ"], sentences: ["ମନ୍ଦିରର ଦ୍ୱାର ସବୁବେଳେ ଖୋଲା ଥାଏ ।"] } },
    { char: "ଗ୍ଧ", roman: "gdha", deprecated: false, data: { words: ["ଦୁଗ୍ଧ", "ସ୍ନିଗ୍ଧ"], sentences: ["ଗାଈ ଦୁଗ୍ଧ ଶିଶୁମାନଙ୍କ ପାଇଁ ଉପକାରୀ ।"] } },
    { char: "ଦ୍ଘ", roman: "dgha", deprecated: false, data: { words: ["ଉଦ୍ଘାଟନ"], sentences: ["ମନ୍ତ୍ରୀ ନୂଆ ପୋଲର ଉଦ୍ଘାଟନ କଲେ ।"] } },
    { char: "ଦ୍ଦ", roman: "dda", deprecated: false, data: { words: ["ଉଦ୍ଦେଶ୍ୟ"], sentences: ["ପାଠ ପଢିବାର ମୂଳ ଉଦ୍ଦେଶ୍ୟ ହେଉଛି ଜ୍ଞାନ ଆହରଣ ।"] } },
    { char: "ଦ୍ଧ", roman: "ddha", deprecated: false, data: { words: ["ଯୁଦ୍ଧ", "ବୁଦ୍ଧ"], sentences: ["ଯୁଦ୍ଧ କରିବା ଦ୍ୱାରା କେବଳ କ୍ଷତି ହୁଏ ।"] } },
    { char: "ବ୍ଦ", roman: "bda", deprecated: false, data: { words: ["ଶବ୍ଦ", "ଶତାବ୍ଦୀ"], sentences: ["ଜୋରରେ ଶବ୍ଦ କରିବା ଅନୁଚିତ୍ ।"] } },
    { char: "ବ୍ବ", roman: "bba", deprecated: false, data: { words: ["ମୁରବ୍ବା"], sentences: ["ମୁରବ୍ବା ଖାଇବାକୁ ଭାରି ମିଠା ଲାଗେ ।"] } },
    { char: "ଦ୍ଭ", roman: "dbha", deprecated: false, data: { words: ["ଉଦ୍ଭବ", "ଅଦ୍ଭୁତ"], sentences: ["ଗଙ୍ଗା ନଦୀର ଉଦ୍ଭବ ହିମାଳୟରୁ ହୋଇଛି ।"] } },
    { char: "ପ୍ପ", roman: "ppa", deprecated: false, data: { words: ["ପିପ୍ପଳୀ"], sentences: ["ପିପ୍ପଳୀ ଏକ ଔଷଧୀୟ ଗଛ ।"] } },
    { char: "ପ୍ତ", roman: "pta", deprecated: false, data: { words: ["ସପ୍ତ", "ଗୁପ୍ତ"], sentences: ["ଇନ୍ଦ୍ରଧନୁରେ ସପ୍ତ ରଙ୍ଗ ଥାଏ ।"] } },
    { char: "ତ୍ମ", roman: "tma", deprecated: false, data: { words: ["ଆତ୍ମନିର୍ଭର"], sentences: ["ମୁଁ କାହା ଉପରେ ଆତ୍ମନିର୍ଭର କରେ ନାହିଁ ।"] } },
    { char: "ଳ୍କ", roman: "lka", deprecated: false, data: { words: ["ଉଲ୍କା"], sentences: ["ରାତିରେ ଆକାଶରୁ ଉଲ୍କା ପିଣ୍ଡ ଖସିବାର ଦେଖାଯାଏ ।"] } },
    { char: "ଳ୍ପ", roman: "lpa", deprecated: false, data: { words: ["ଗଳ୍ପ", "ସ୍ୱଳ୍ପ"], sentences: ["ଆଈମା ଛୋଟ ପିଲାଙ୍କୁ ଗଳ୍ପ ଶୁଣାନ୍ତି ।"] } },
    { char: "ଶ୍ଚ", roman: "shcha", deprecated: false, data: { words: ["ପଶ୍ଚିମ", "ନିଶ୍ଚୟ"], sentences: ["ସୂର୍ଯ୍ୟ ପଶ୍ଚିମ ଦିଗରେ ଅସ୍ତ ହୁଅନ୍ତି ।"] } },
    { char: "ଶ୍ନ", roman: "shna", deprecated: false, data: { words: ["ପ୍ରଶ୍ନ"], sentences: ["ଶିକ୍ଷକ ଛାତ୍ରଙ୍କୁ କଠିନ ପ୍ରଶ୍ନ ପଚାରିଲେ ।"] } },
    { char: "ଷ୍କ", roman: "shka", deprecated: false, data: { words: ["ଶୁଷ୍କ", "ପୁଷ୍କରିଣୀ"], sentences: ["ଖରାଦିନେ ନଦୀ ପୋଖରୀ ଶୁଷ୍କ ହୋଇଯାଏ ।"] } },
    { char: "ଷ୍ଟ", roman: "shta", deprecated: false, data: { words: ["କଷ୍ଟ", "ନଷ୍ଟ"], sentences: ["ପରିଶ୍ରମ କଲେ କଷ୍ଟର ଫଳ ମିଳେ ।"] } },
    { char: "ଷ୍ଠ", roman: "shtha", deprecated: false, data: { words: ["ଷଷ୍ଠ", "ଓଷ୍ଠ"], sentences: ["ସେ ଷଷ୍ଠ ଶ୍ରେଣୀରେ ପାଠ ପଢ଼େ ।"] } },
    { char: "ଷ୍ଣ", roman: "shna", deprecated: false, data: { words: ["କୃଷ୍ଣ", "ଉଷ୍ଣ"], sentences: ["ଭଗବାନ ଶ୍ରୀକୃଷ୍ଣଙ୍କୁ ସମସ୍ତେ ପୂଜା କରନ୍ତି ।"] } },
    { char: "ଷ୍ମ", roman: "shma", deprecated: false, data: { words: ["ଗ୍ରୀଷ୍ମ"], sentences: ["ଗ୍ରୀଷ୍ମ ଋତୁରେ ପ୍ରବଳ ଗରମ ହୁଏ ।"] } },
    { char: "ସ୍କ", roman: "ska", deprecated: false, data: { words: ["ପୁରସ୍କାର", "ଭାସ୍କର"], sentences: ["ଭଲ କାମ ପାଇଁ ତାଙ୍କୁ ପୁରସ୍କାର ମିଳିଲା ।"] } },
    { char: "ସ୍ତ", roman: "sta", deprecated: false, data: { words: ["ଅସ୍ତ", "ସମସ୍ତ"], sentences: ["ସୂର୍ଯ୍ୟ ସନ୍ଧ୍ୟାରେ ଅସ୍ତ ଯାଆନ୍ତି ।"] } },
    { char: "ସ୍ଥ", roman: "stha", deprecated: false, data: { words: ["ସ୍ଥାନ", "ସୁସ୍ଥ"], sentences: ["ଏହି ସ୍ଥାନ ବୁଲିବା ପାଇଁ ବହୁତ ସୁନ୍ଦର ।"] } },
    { char: "ସ୍ନ", roman: "sna", deprecated: false, data: { words: ["ସ୍ନାନ", "ସ୍ନେହ"], sentences: ["ସକାଳୁ ଉଠି ସ୍ନାନ କରିବା ଉଚିତ୍ ।"] } },
    { char: "ସ୍ପ", roman: "spa", deprecated: false, data: { words: ["ପରସ୍ପର", "ସ୍ପର୍ଶ"], sentences: ["ଆମେ ପରସ୍ପରକୁ ସାହାଯ୍ୟ କରିବା ଉଚିତ୍ ।"] } },
    { char: "ସ୍ଫ", roman: "spha", deprecated: false, data: { words: ["ସ୍ଫଟିକ"], sentences: ["ସ୍ଫଟିକ ପରି ମନକୁ ସ୍ୱଚ୍ଛ ରଖିବା ଉଚିତ୍ ।"] } },
    { char: "ସ୍ତ୍ର", roman: "stra", deprecated: false, data: { words: ["ବସ୍ତ୍ର", "ଅସ୍ତ୍ର"], sentences: ["ଗରିବ ଲୋକଙ୍କୁ ବସ୍ତ୍ର ଦାନ କରିବା ଏକ ପୁଣ୍ୟ କାମ ।"] } },
    { char: "ତ୍ସ", roman: "tsa", deprecated: false, data: { words: ["ଉତ୍ସବ", "ବତ୍ସ"], sentences: ["ଦୀପାବଳି ଏକ ଆଲୋକର ଉତ୍ସବ ।"] } },
    { char: "କ୍ଷ୍ଣ", roman: "kshna", deprecated: false, data: { words: ["ତୀକ୍ଷ୍ଣ"], sentences: ["ଛୁରୀଟି ବହୁତ ତୀକ୍ଷ୍ଣ ଅଟେ ।"] } },
    { char: "କ୍ଷ୍ମ", roman: "kshma", deprecated: false, data: { words: ["ସୂକ୍ଷ୍ମ", "ଯକ୍ଷ୍ମା", "ଲକ୍ଷ୍ମୀ"], sentences: ["ଲକ୍ଷ୍ମୀ ପୂଜାରେ ଘରକୁ ସଜାଯାଏ ।"] } },
    { char: "କ୍ଷ୍ୟ", roman: "kshya", deprecated: false, data: { words: ["ଲକ୍ଷ୍ୟ", "ସାକ୍ଷ୍ୟ"], sentences: ["ଜୀବନରେ ଏକ ବଡ ଲକ୍ଷ୍ୟ ରଖିବା ଉଚିତ୍ ।"] } },
    { char: "ଙ୍\u200cକ୍ତ", roman: "nkta", deprecated: false, data: { words: ["ପଙ୍\u200cକ୍ତି"], sentences: ["କବିତାର ପ୍ରତିଟି ପଙ୍\u200cକ୍ତି ସୁନ୍ଦର ଅଟେ ।"] } },
    { char: "ଙ୍କ୍ଷ", roman: "nksha", deprecated: false, data: { words: ["ଆକାଙ୍କ୍ଷା"], sentences: ["ସମସ୍ତଙ୍କର ବଡ ହେବାର ଆକାଙ୍କ୍ଷା ଥାଏ ।"] } },
    { char: "ଜ୍ଜ୍ୱ", roman: "jjwa", deprecated: false, data: { words: ["ଉଜ୍ଜ୍ୱଳ"], sentences: ["ଚନ୍ଦ୍ର ରାତିରେ ଉଜ୍ଜ୍ୱଳ ଆଲୋକ ଦିଏ ।"] } },
    { char: "ତ୍ତ୍ୱ", roman: "ttwa", deprecated: false, data: { words: ["ମହତ୍ତ୍ୱ"], sentences: ["ସମୟର ମହତ୍ତ୍ୱ ବୁଝିବା ଦରକାର ।"] } },
    { char: "ତ୍ତ୍ର", roman: "ttra", deprecated: false, data: { words: ["ଛତ୍ତ୍ର"], sentences: ["ବର୍ଷା ଦିନେ ଛତୁଗୁଡିକ ରାଜାଙ୍କ ଛତ୍ତ୍ର ପରି ଦେଖାଯାଏ ।"] } },
    { char: "ତ୍ମ୍ୟ", roman: "tmya", deprecated: false, data: { words: ["ଦୌରାତ୍ମ୍ୟ"], sentences: ["ଦୁଷ୍ଟ ଲୋକର ଦୌରାତ୍ମ୍ୟ ବଢିଗଲାଣି ।"] } },
    { char: "ଣ୍ଡ୍ର", roman: "ndra", deprecated: false, data: { words: ["ପୁଣ୍ଡ୍ର"], sentences: ["ସାଧୁମାନେ କପାଳରେ ପୁଣ୍ଡ୍ର ଧାରଣ କରନ୍ତି ।"] } },
    { char: "ତ୍ସ୍ନ", roman: "tsna", deprecated: false, data: { words: ["ଜ୍ୟୋତ୍ସ୍ନା"], sentences: ["ପୂର୍ଣ୍ଣମୀ ରାତିରେ ଜ୍ୟୋତ୍ସ୍ନା ପଡେ ।"] } },
    { char: "ତ୍ସ୍ୟ", roman: "tsya", deprecated: false, data: { words: ["ମତ୍ସ୍ୟ"], sentences: ["ମତ୍ସ୍ୟ ଜଳରେ ବାସ କରେ ।"] } },
    { char: "ନ୍ତ୍ୟ", roman: "ntya", deprecated: false, data: { words: ["ଅନ୍ତ୍ୟ"], sentences: ["ଅନ୍ତ୍ୟ ସମୟରେ ସତ୍ୟ କୁହ ।"] } },
    { char: "ନ୍ତ୍ର", roman: "ntra", deprecated: false, data: { words: ["ମନ୍ତ୍ର", "ଯନ୍ତ୍ର"], sentences: ["ପୂଜାରେ ବ୍ରାହ୍ମଣ ମନ୍ତ୍ର ପାଠ କରୁଛନ୍ତି ।"] } },
    { char: "ନ୍ତ୍ୱ", roman: "ntwa", deprecated: false, data: { words: ["ସାନ୍ତ୍ୱନା"], sentences: ["ଦୁଃଖୀ ଲୋକକୁ ସାନ୍ତ୍ୱନା ଦିଅ ।"] } },
    { char: "ନ୍ଦ୍ର", roman: "ndra", deprecated: false, data: { words: ["ଚନ୍ଦ୍ର", "ଇନ୍ଦ୍ର"], sentences: ["ରାତି ଆକାଶରେ ଚନ୍ଦ୍ର ଦେଖାଯାଏ ।"] } },
    { char: "ନ୍ଦ୍ୱ", roman: "ndwa", deprecated: false, data: { words: ["ଦ୍ୱନ୍ଦ୍ୱ"], sentences: ["ମନରୁ ସବୁ ଦ୍ୱନ୍ଦ୍ୱ ଦୂର କର ।"] } },
    { char: "ନ୍ଧ୍ର", roman: "ndhra", deprecated: false, data: { words: ["ରନ୍ଧ୍ର"], sentences: ["ଆମ ଚର୍ମରେ ଛୋଟ ଛୋଟ ଲୋମ ରନ୍ଧ୍ର ଥାଏ ।"] } },
    { char: "ନ୍ଧ୍ୟ", roman: "ndhya", deprecated: false, data: { words: ["ସନ୍ଧ୍ୟା"], sentences: ["ସନ୍ଧ୍ୟା ସମୟରେ ତୁଳସୀ ଚଉରା ମୂଳେ ଦୀପ ଜଳାଯାଏ ।"] } },
    { char: "ନ୍ନ୍ୟ", roman: "nnya", deprecated: false, data: { words: ["ସନ୍ନ୍ୟାସୀ"], sentences: ["ସନ୍ନ୍ୟାସୀ ହିମାଳୟରେ ତପସ୍ୟା କରନ୍ତି ।"] } },
    { char: "ମ୍ପ୍ର", roman: "mpra", deprecated: false, data: { words: ["ସମ୍ପ୍ରଦାୟ"], sentences: ["ସବୁ ସମ୍ପ୍ରଦାୟର ଲୋକ ମିଳିମିଶି ରହିବା ଉଚିତ୍ ।"] } },
    { char: "ମ୍ଭ୍ର", roman: "mbhra", deprecated: false, data: { words: ["ସମ୍ଭ୍ରାନ୍ତ"], sentences: ["ସେ ଏକ ସମ୍ଭ୍ରାନ୍ତ ପରିବାରର ଲୋକ ।"] } },
    { char: "ର୍ଚ୍ଚ", roman: "rchcha", deprecated: false, data: { words: ["ଚର୍ଚ୍ଚା", "ଅର୍ଚ୍ଚନା"], sentences: ["ଗାଁରେ ମେଳା ବିଷୟରେ ଚର୍ଚ୍ଚା ହେଉଛି ।"] } },
    { char: "ର୍ଚ୍ଛ", roman: "rchchha", deprecated: false, data: { words: ["ମୂର୍ଚ୍ଛା"], sentences: ["ଅତ୍ୟଧିକ ଗରମ ଯୋଗୁଁ ସେ ମୂର୍ଚ୍ଛା ହୋଇଗଲେ ।"] } },
    { char: "ର୍ଣ୍ଣ", roman: "rnna", deprecated: false, data: { words: ["ବର୍ଣ୍ଣ", "ପୂର୍ଣ୍ଣ"], sentences: ["ଓଡ଼ିଆ ଭାଷାରେ ଅନେକ ବର୍ଣ୍ଣ ଅଛି ।"] } },
    { char: "ର୍ତ୍ତ", roman: "rtta", deprecated: false, data: { words: ["ଗର୍ତ୍ତ", "ନର୍ତ୍ତକୀ"], sentences: ["ସେ ଜଣେ ଭଲ ନର୍ତ୍ତକୀ ।"] } },
    { char: "ର୍ଦ୍ଧ", roman: "rddha", deprecated: false, data: { words: ["ଅର୍ଦ୍ଧ"], sentences: ["ମହାଦେବ ଅର୍ଦ୍ଧ ଚନ୍ଦ୍ରକୁ ନିଜ ଜଟାରେ ଧାରଣ କରଛନ୍ତି ।"] } },
    { char: "ର୍ଦ୍ଦ", roman: "rdda", deprecated: false, data: { words: ["ମାର୍ଦ୍ଦଳ"], sentences: ["ଓଡ଼ିଶୀ ନୃତ୍ୟ ପରିବେଷଣ ସମୟରେ ମାର୍ଦ୍ଦଳର ତାଳ ଏକ ସ୍ୱତନ୍ତ୍ର ମାଧୁର୍ଯ୍ୟ ସୃଷ୍ଟି କରିଥାଏ ।"] } },
    { char: "ର୍ତ୍ସ", roman: "rtsa", deprecated: false, data: { words: ["ଭର୍ତ୍ସନା"], sentences: ["ଭୁଲ କାମ ପାଇଁ ଗୁରୁ ଭର୍ତ୍ସନା କଲେ ।"] } },
    { char: "ର୍ଦ୍ର", roman: "rdra", deprecated: false, data: { words: ["ଆର୍ଦ୍ର"], sentences: ["ବର୍ଷା ଦିନେ ପାଗ ଆର୍ଦ୍ର ଥାଏ ।"] } },
    { char: "ର୍ଯ୍ୟ", roman: "rjya", deprecated: false, data: { words: ["ସୂର୍ଯ୍ୟ", "କାର୍ଯ୍ୟ"], sentences: ["ସୂର୍ଯ୍ୟ ପୂର୍ବ ଦିଗରେ ଉଦୟ ହୁଅନ୍ତି ।"] } },
    { char: "ର୍ଶ୍ୱ", roman: "rshwa", deprecated: false, data: { words: ["ପାର୍ଶ୍ୱ"], sentences: ["ରାସ୍ତାର ବାମ ପାର୍ଶ୍ୱରେ ଚାଲିବା ଉଚିତ୍ ।"] } },
    { char: "ଷ୍କ୍ର", roman: "shkra", deprecated: false, data: { words: ["ନିଷ୍କ୍ରିୟ"], sentences: ["ଯନ୍ତ୍ରଟି ନିଷ୍କ୍ରିୟ ହୋଇ ପଡିଛି ।"] } },
    { char: "ଷ୍ଟ୍ର", roman: "shtra", deprecated: false, data: { words: ["ରାଷ୍ଟ୍ର"], sentences: ["ଭାରତ ଆମର ରାଷ୍ଟ୍ର ଅଟେ ।"] } },
    { char: "ଷ୍ପ୍ର", roman: "shpra", deprecated: false, data: { words: ["ଦୁଷ୍ପ୍ରାପ୍ୟ"], sentences: ["ଏହି ଔଷଧ ବହୁତ ଦୁଷ୍ପ୍ରାପ୍ୟ ଅଟେ ।"] } },
    { char: "ସ୍ଥ୍ୟ", roman: "sthya", deprecated: false, data: { words: ["ସ୍ୱାସ୍ଥ୍ୟ"], sentences: ["ସ୍ୱାସ୍ଥ୍ୟ ହିଁ ସମ୍ପଦ ।"] } },
    { char: "ନ୍ତ୍ର୍ୟ", roman: "ntrya", deprecated: false, data: { words: ["ସ୍ୱାତନ୍ତ୍ର୍ୟ"], sentences: ["ଓଡ଼ିଶାର କଳାର ସ୍ୱାତନ୍ତ୍ର୍ୟ ରହିଛି ।"] } },
    { char: "ର୍ତ୍ତ୍ୟ", roman: "rttya", deprecated: false, data: { words: ["ମର୍ତ୍ତ୍ୟ"], sentences: ["ମର୍ତ୍ତ୍ୟ ମଣ୍ଡଳେ ଦେହ ବହି, ଦେବତା ହେଲେ ମରଇ ।"] } },
    { char: "ର୍ତ୍ତ୍ର", roman: "rttra", deprecated: false, data: { words: ["କର୍ତ୍ତ୍ରୀ"], sentences: ["ସେ ହେଉଛନ୍ତି ଘରର କର୍ତ୍ତ୍ରୀ ।"] } },
    { char: "ର୍ଦ୍ଧ୍ୱ", roman: "rddhwa", deprecated: false, data: { words: ["ଊର୍ଦ୍ଧ୍ୱ"], sentences: ["ପକ୍ଷୀଟି ଆକାଶର ଊର୍ଦ୍ଧ୍ୱକୁ ଉଡିଗଲା ।"] } }
  ],
  phala: [
    {
      char: "୍ୟ",
      roman: "ya-phala",
      deprecated: false,
      data: {
        words: ["ସୂର୍ଯ୍ୟ", "ସତ୍ୟ"],
        sentences: ["ସୂର୍ଯ୍ୟ ପୂର୍ବ ଦିଗରେ ଉଦୟ ହୁଅନ୍ତି ।", "ସଦା ସର୍ବଦା ସତ୍ୟ କୁହ ।"]
      }
    },
    {
      char: "୍ର",
      roman: "ra-phala",
      deprecated: false,
      data: {
        words: ["ଗ୍ରାମ", "ଚକ୍ର"],
        sentences: ["ଆମ ଗ୍ରାମର ନାମ ମହୁଲି ।", "ଜାତୀୟ ପତାକାରେ ଅଶୋକ ଚକ୍ର ଅଛି ।"]
      }
    },
    {
      char: "୍ୱ",
      roman: "wa-phala",
      deprecated: false,
      data: {
        words: ["ଦ୍ୱାର", "ସ୍ୱାଧୀନ"],
        sentences: ["ମନ୍ଦିରର ଦ୍ୱାର ଖୋଲା ଅଛି ।", "ଭାରତ ଏକ ସ୍ୱାଧୀନ ଦେଶ ।"]
      }
    },
    {
      char: "୍ମ",
      roman: "ma-phala",
      deprecated: false,
      data: {
        words: ["ପଦ୍ମ", "ଜନ୍ମ"],
        sentences: ["ପଦ୍ମ ଆମର ଜାତୀୟ ଫୁଲ ।"]
      }
    },
    {
      char: "୍ନ",
      roman: "na-phala",
      deprecated: false,
      data: {
        words: ["ରତ୍ନ", "ଯତ୍ନ"],
        sentences: ["ପରିଶ୍ରମ ହିଁ ପ୍ରକୃତ ରତ୍ନ ।", "ଶରୀରର ଯତ୍ନ ନେବା ଉଚିତ୍ ।"]
      }
    },
    {
      char: "୍ଳ",
      roman: "la-phala",
      deprecated: false,
      data: {
        words: ["ଶୁକ୍ଳ", "ବିପ୍ଳବ"],
        sentences: ["ଅମାବାସ୍ୟା ରୁ ପୂର୍ଣ୍ଣମୀ ଯାଏ ଶୁକ୍ଳପକ୍ଷ ।"]
      }
    },
    {
      char: "୍ଲ",
      roman: "lla-phala",
      deprecated: false,
      data: {
        words: ["ପଲ୍ଲୀ"],
        sentences: ["ଆମ ପଲ୍ଲୀ ବହୁତ ସୁନ୍ଦର ।"]
      }
    }
  ]
};


  root.OdiaTool = Object.assign(root.OdiaTool || {}, {
    toOdiaNumerals: toOdiaNumerals,
    STARTER_PHRASES: STARTER_PHRASES,
    UI_STRINGS: UI_STRINGS,
    BARNABODHA_DATA: BARNABODHA_DATA
  });
})(typeof window !== "undefined" ? window : globalThis);
