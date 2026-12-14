(function (root) {
  "use strict";
/**
 * Pure JavaScript English-to-Odia Phonetic Transliteration & Predictive Text Engine
 * Supports 3 explicit engine modes requested by user:
 * - 'both' (Default): Instant Offline JavaScript engine + Live API suggestions merged together
 * - 'default': 100% Offline JavaScript dictionary + algorithmic syllable/matra parser
 * - 'hybrid': Remote odiatyping.com API prioritized with local JS fallback
 */

const ODIA_DICTIONARY = {
  // Core prompt & screenshot examples
  namaskar: ['ନମସ୍କାର', 'ନାମସ୍କାର', 'ନାମସଙ୍କର', 'ନମସ୍କାରରେ'],
  namaskara: ['ନମସ୍କାର', 'ନାମସ୍କାର', 'ନାମସଙ୍କର', 'ନମସ୍କାରରେ'],
  namaste: ['ନମସ୍ତେ', 'ନମସ୍କାର', 'ନମସ୍ତେରେ'],
  odisha: ['ଓଡ଼ିଶା', 'ଓଡିଶା', 'ଓଡ଼ିଶାର', 'ଓଡ଼ିଶାରେ'],
  orissa: ['ଓଡ଼ିଶା', 'ଓଡିଶା', 'ଓଡ଼ିଶାର', 'ଓଡ଼ିଶାରେ'],
  odia: ['ଓଡ଼ିଆ', 'ଓଡିଆ', 'ଓଡ଼ିଆରେ', 'ଓଡ଼ିଆର'],
  oriya: ['ଓଡ଼ିଆ', 'ଓଡିଆ', 'ଓଡ଼ିଆରେ'],
  bhasha: ['ଭାଷା', 'ଭାଷାର', 'ଭାଷାରେ', 'ଭାଷାକୁ'],
  bhasa: ['ଭାଷା', 'ଭାଷାର', 'ଭାଷାରେ', 'ଭାଷାକୁ'],

  // Barnabodha Vocabulary Words
  arata: ['ଅରଟ', 'ଅରଟରେ'],
  aja: ['ଅଜା', 'ଆଜା', 'ଅଜାଙ୍କ'],
  akasha: ['ଆକାଶ', 'ଆକାଶରେ', 'ଆକାଶର'],
  akash: ['ଆକାଶ', 'ଆକାଶରେ', 'ଆକାଶର'],
  ama: ['ଆମ', 'ଆମର', 'ଆମ୍ବ'],
  ita: ['ଇଟା', 'ଇଟାରେ'],
  ichha: ['ଇଚ୍ଛା', 'ଇଛା', 'ଇଚ୍ଛାରେ'],
  iswara: ['ଈଶ୍ୱର', 'ଈଶ୍ୱରଙ୍କ'],
  ishwar: ['ଈଶ୍ୱର', 'ଈଶ୍ୱରଙ୍କ'],
  irsha: ['ଈର୍ଷା', 'ଈର୍ଷାରେ'],
  upara: ['ଉପର', 'ଉପରେ', 'ଉପରକୁ'],
  utha: ['ଉଠ', 'ଉଠିବା', 'ଉଠନ୍ତୁ'],
  una: ['ଊଣା', 'ଉଣା'],
  rushi: ['ଋଷି', 'ଋଷିମାନେ'],
  rutu: ['ଋତୁ', 'ଋତୁରେ'],
  eka: ['ଏକ', 'ଏକା', 'ଏକତା'],
  ebe: ['ଏବେ', 'ଏବେଠାରୁ'],
  aikya: ['ଐକ୍ୟ', 'ଐକ୍ୟତା'],
  airabata: ['ଐରାବତ'],
  ota: ['ଓଟ', 'ଓଠ'],
  ojana: ['ଓଜନ', 'ଓଜନର'],
  aushadha: ['ଔଷଧ', 'ଔଷଧୀୟ'],
  ousadha: ['ଔଷଧ', 'ଔଷଧୀୟ'],
  kamala: ['କମଳା', 'କମଳ', 'କମଳାର'],
  kadali: ['କଦଳୀ', 'କଦଳୀର'],
  khabara: ['ଖବର', 'ଖବରକାଗଜ'],
  khabar: ['ଖବର', 'ଖବରକାଗଜ'],
  khara: ['ଖରା', 'ଖରାଦିନେ'],
  gai: ['ଗାଈ', 'ଗାଇ', 'ଗାଈର'],
  gachha: ['ଗଛ', 'ଗଛରେ', 'ଗଛରୁ'],
  ghanta: ['ଘଣ୍ଟା', 'ଘଣ୍ଟି'],
  ranga: ['ରଙ୍ଗ', 'ରଙ୍ଗର'],
  chaka: ['ଚକ', 'ଚକ୍ର'],
  chasama: ['ଚଷମା'],
  chadhei: ['ଚଢ଼େଇ', 'ଚଢେଇ'],
  chhata: ['ଛତା', 'ଛତାରେ'],
  chhabi: ['ଛବି', 'ଛବିଟି'],
  jala: ['ଜଳ', 'ଜଳରେ', 'ଜାଲ'],
  jamukoli: ['ଜାମୁକୋଳି'],
  jharaka: ['ଝରକା', 'ଝରକାରେ'],
  jharana: ['ଝରଣା', 'ଝରଣାର'],
  tagara: ['ଟଗର'],
  tanka: ['ଟଙ୍କା', 'ଟଙ୍କାର'],
  thaka: ['ଠକ', 'ଠାକୁର'],
  thakura: ['ଠାକୁର', 'ଠାକୁରଙ୍କୁ'],
  dara: ['ଡର', 'ଦର'],
  daktara: ['ଡାକ୍ତର', 'ଡାକ୍ତରଙ୍କ'],
  dhaga: ['ଢଗ', 'ଢଗଢମାଳି'],
  dhankuni: ['ଢାଙ୍କୁଣୀ'],
  harina: ['ହରିଣ', 'ହରିଣଟି'],
  taraju: ['ତରାଜୁ', 'ତରାଜୁରେ'],
  tara: ['ତାରା', 'ତାରାମାନେ'],
  thanda: ['ଥଣ୍ଡା', 'ଥଣ୍ଡାରେ'],
  thali: ['ଥାଳି', 'ଥାଳିରେ'],
  dahi: ['ଦହି', 'ଦହିବରା'],
  daraja: ['ଦରଜା', 'ଦରଜାରେ'],
  dhana: ['ଧାନ', 'ଧନ', 'ଧନୀ'],
  nadi: ['ନଦୀ', 'ନଦୀରେ', 'ନଦୀର'],
  nakha: ['ନଖ', 'ନଖକୁ'],
  patra: ['ପତ୍ର', 'ପାତ୍ର'],
  phala: ['ଫଳ', 'ଫଳଟି'],
  phula: ['ଫୁଲ', 'ଫୁଲର', 'ଫୁଲଟି'],
  bahi: ['ବହି', 'ବହିର', 'ବହିଟି'],
  baga: ['ବଗ', 'ବାଘ'],
  bhauni: ['ଭଉଣୀ', 'ଭଉଣି', 'ଭଉଣୀଙ୍କ'],
  bhata: ['ଭାତ', 'ଭାତରେ'],
  mandira: ['ମନ୍ଦିର', 'ମନ୍ଦିରରେ'],
  mandir: ['ମନ୍ଦିର', 'ମନ୍ଦିରରେ'],
  jagnya: ['ଯଜ୍ଞ', 'ଯଜ୍ଞରେ'],
  ratha: ['ରଥ', 'ରଥଯାତ୍ରା'],
  raja: ['ରଜ', 'ରାଜା', 'ରାଜ'],
  khela: ['ଖେଳ', 'ଖେଳିବା'],
  sikshyaka: ['ଶିକ୍ଷକ', 'ଶିକ୍ଷକଙ୍କ'],
  sikshaka: ['ଶିକ୍ଷକ', 'ଶିକ୍ଷକଙ୍କ'],
  samaya: ['ସମୟ', 'ସମୟରେ', 'ସମୟର'],
  hala: ['ହଳ', 'ହଳଦୀ'],
  hata: ['ହାତ', 'ହାଟ', 'ହାତୀ'],
  kshyama: ['କ୍ଷମା', 'କ୍ଷମତା'],
  bijaya: ['ବିଜୟ', 'ବିଜୟୀ'],
  lata: ['ଲତା', 'ଲତାରେ'],
  luna: ['ଲୁଣ', 'ଲୁଣର'],
  bada: ['ବଡ଼', 'ବଡ', 'ବାଦ'],
  pahada: ['ପାହାଡ଼', 'ପାହାଡ'],
  gadha: ['ଗାଢ଼', 'ଗଧ'],
  sankha: ['ଶଙ୍ଖ', 'ସଂଖ୍ୟା'],
  jangala: ['ଜଙ୍ଗଲ', 'ଜଙ୍ଗଲରେ'],
  sangharsha: ['ସଙ୍ଘର୍ଷ', 'ସଂଘର୍ଷ'],
  pancha: ['ପାଞ୍ଚ', 'ମଞ୍ଚ'],
  mancha: ['ମଞ୍ଚ', 'ମଞ୍ଚରେ'],
  panjuri: ['ପଞ୍ଜୁରୀ'],
  ghanti: ['ଘଣ୍ଟି', 'ଘଣ୍ଟା'],
  kanta: ['କଣ୍ଟା', 'କାନ୍ତ'],
  kantha: ['କଣ୍ଠ', 'କାନ୍ଥ'],
  anda: ['ଅଣ୍ଡା', 'ଅଣ୍ଡାର'],
  grantha: ['ଗ୍ରନ୍ଥ', 'ଗ୍ରନ୍ଥାଗାର'],
  chandana: ['ଚନ୍ଦନ', 'ଚନ୍ଦନର'],
  ananda: ['ଆନନ୍ଦ', 'ଆନନ୍ଦରେ'],
  amba: ['ଆମ୍ବ', 'ଆମ୍ବର'],
  arambha: ['ଆରମ୍ଭ', 'ଆରମ୍ଭରୁ'],
  bhakta: ['ଭକ୍ତ', 'ଭକ୍ତି'],
  rakta: ['ରକ୍ତ'],
  utkala: ['ଉତ୍କଳ', 'ଉତ୍କଳର', 'ଉତ୍କଳୀୟ'],
  utkal: ['ଉତ୍କଳ', 'ଉତ୍କଳର', 'ଉତ୍କଳୀୟ'],
  swachha: ['ସ୍ୱଚ୍ଛ', 'ସ୍ୱଚ୍ଛତା'],
  biggya: ['ବିଜ୍ଞ', 'ବିଜ୍ଞାନ'],
  uttara: ['ଉତ୍ତର', 'ଉତ୍ତରରେ'],
  dwara: ['ଦ୍ୱାର', 'ଦ୍ୱାରା'],
  dugdha: ['ଦୁଗ୍ଧ'],
  buddha: ['ବୁଦ୍ଧ', 'ବୁଦ୍ଧି'],
  sabda: ['ଶବ୍ଦ', 'ଶବ୍ଦକୋଷ'],
  galpa: ['ଗଳ୍ପ', 'ଗଳ୍ପର'],
  prasna: ['ପ୍ରଶ୍ନ', 'ପ୍ରଶ୍ନର'],
  prashna: ['ପ୍ରଶ୍ନ', 'ପ୍ରଶ୍ନର'],
  kasta: ['କଷ୍ଟ', 'କଷ୍ଟର'],
  krushna: ['କୃଷ୍ଣ', 'ଶ୍ରୀକୃଷ୍ଣ'],
  grishma: ['ଗ୍ରୀଷ୍ମ'],
  puraskara: ['ପୁରସ୍କାର'],
  sthana: ['ସ୍ଥାନ', 'ସ୍ଥାନରେ'],
  sustha: ['ସୁସ୍ଥ', 'ସୁସ୍ଥତା'],
  snana: ['ସ୍ନାନ', 'ସ୍ନେହ'],
  bastra: ['ବସ୍ତ୍ର'],
  utsaba: ['ଉତ୍ସବ', 'ଉତ୍ସବରେ'],
  lakshmi: ['ଲକ୍ଷ୍ମୀ', 'ମହାଲକ୍ଷ୍ମୀ'],
  lakshya: ['ଲକ୍ଷ୍ୟ', 'ଲକ୍ଷ'],
  ujjwala: ['ଉଜ୍ଜ୍ୱଳ'],
  mahattwa: ['ମହତ୍ତ୍ୱ'],
  jyotsna: ['ଜ୍ୟୋତ୍ସ୍ନା'],
  matsya: ['ମତ୍ସ୍ୟ'],
  mantra: ['ମନ୍ତ୍ର', 'ମନ୍ତ୍ରୀ'],
  chandra: ['ଚନ୍ଦ୍ର', 'ଚନ୍ଦ୍ରମା'],
  sandhya: ['ସନ୍ଧ୍ୟା', 'ସନ୍ଧ୍ୟାରେ', 'ସନ୍ଧ୍ୟାର'],
  sannyasi: ['ସନ୍ନ୍ୟାସୀ'],
  barna: ['ବର୍ଣ୍ଣ', 'ବର୍ଣ୍ଣବୋଧ'],
  barnabodha: ['ବର୍ଣ୍ଣବୋଧ', 'ବର୍ଣ୍ଣମାଳା'],
  mardala: ['ମାର୍ଦ୍ଦଳ'],
  surjya: ['ସୂର୍ଯ୍ୟ', 'ସୂର୍ଯ୍ୟଙ୍କ'],
  karjya: ['କାର୍ଯ୍ୟ', 'କାର୍ଯ୍ୟାଳୟ'],
  rashtra: ['ରାଷ୍ଟ୍ର', 'ରାଷ୍ଟ୍ରୀୟ'],
  swasthya: ['ସ୍ୱାସ୍ଥ୍ୟ'],
  padma: ['ପଦ୍ମ', 'ପଦ୍ମଫୁଲ'],
  janma: ['ଜନ୍ମ', 'ଜନ୍ମଭୂମି'],
  ratna: ['ରତ୍ନ'],
  grama: ['ଗ୍ରାମ', 'ଗ୍ରାମର', 'ଗ୍ରାମରେ'],
  chakra: ['ଚକ୍ର', 'ଚକ୍ରଧର'],
  swadhina: ['ସ୍ୱାଧୀନ', 'ସ୍ୱାଧୀନତା'],

  // Core prompt, greetings & high-frequency conversational words
  aangya: ['ଆଜ୍ଞା', 'ଆଜ୍ଞାରେ', 'ଆଜ୍ଞାକୁ'],
  angya: ['ଆଜ୍ଞା', 'ଆଜ୍ଞାରେ', 'ଆଜ୍ଞାକୁ'],
  ajna: ['ଆଜ୍ଞା', 'ଆଜ୍ଞାରେ'],
  agnya: ['ଆଜ୍ଞା', 'ଆଜ୍ଞାରେ'],
  agya: ['ଆଜ୍ଞା', 'ଆଜ୍ଞାରେ'],
  thik: ['ଠିକ', 'ଥିକ', 'ଠିକ୍', 'ଥିକ୍', 'ଠିକଣା'],
  theek: ['ଠିକ', 'ଠିକ୍', 'ଥିକ'],
  ebn: ['ଏବଂ', 'ଏବନ୍'],
  ebm: ['ଏବଂ'],
  ebng: ['ଏବଂ'],
  gyana: ['ଜ୍ଞାନ', 'ଜ୍ଞାନୀ', 'ଜ୍ଞାନର'],
  gyan: ['ଜ୍ଞାନ', 'ଜ୍ଞାନୀ'],
  bigyana: ['ବିଜ୍ଞାନ', 'ବିଜ୍ଞାନର'],
  bigyan: ['ବିଜ୍ଞାନ', 'ବିଜ୍ଞାନର'],
  pragnya: ['ପ୍ରଜ୍ଞା', 'ପ୍ରଜ୍ଞାର'],
  pragya: ['ପ୍ରଜ୍ଞା', 'ପ୍ରଜ୍ଞାର'],
  krutagnya: ['କୃତଜ୍ଞ', 'କୃତଜ୍ଞତା'],
  dhanyabad: ['ଧନ୍ୟବାଦ', 'ଧନ୍ୟବାଦରେ', 'ଧନ୍ୟବାଦର'],
  dhanyabada: ['ଧନ୍ୟବାଦ', 'ଧନ୍ୟବାଦରେ', 'ଧନ୍ୟବାଦର'],
  nmsk: ['ନମସ୍କାର'],
  nmskr: ['ନମସ୍କାର'],
  swagat: ['ସ୍ୱାଗତ', 'ସ୍ୱାଗତମ', 'ସ୍ୱାଗତରେ'],
  swagata: ['ସ୍ୱାଗତ', 'ସ୍ୱାଗତମ', 'ସ୍ୱାଗତରେ'],
  subha: ['ଶୁଭ', 'ସୁଭ', 'ଶୁଭେଚ୍ଛା'],
  shubha: ['ଶୁଭ', 'ଶୁଭେଚ୍ଛା', 'ଶୁଭଙ୍କର'],
  sakala: ['ସକାଳ', 'ସକାଳେ', 'ସକାଳୁ'],
  sakal: ['ସକାଳ', 'ସକାଳେ', 'ସକାଳର'],
  rati: ['ରାତି', 'ରାତିରେ', 'ରାତ୍ରି'],
  subharatri: ['ଶୁଭରାତ୍ରି', 'ଶୁଭ ରାତ୍ରି'],
  suprabhat: ['ସୁପ୍ରଭାତ', 'ଶୁଭ ସକାଳ'],
  suprabhata: ['ସୁପ୍ରଭାତ', 'ଶୁଭ ସକାଳ'],
  abhinandan: ['ଅଭିନନ୍ଦନ', 'ଅଭିନନ୍ଦନର'],
  subhechha: ['ଶୁଭେଚ୍ଛା', 'ଶୁଭେଚ୍ଛାର'],
  pranam: ['ପ୍ରଣାମ', 'ପ୍ରଣାମରେ', 'ପ୍ରଣାମର'],
  pranama: ['ପ୍ରଣାମ', 'ପ୍ରଣାମରେ'],
  prarthana: ['ପ୍ରାର୍ଥନା', 'ପ୍ରାର୍ଥନାରେ'],
  prathana: ['ପ୍ରାର୍ଥନା', 'ପ୍ରାର୍ଥନାରେ'],
  jai: ['ଜୟ', 'ଯାଇ', 'ଜୈ'],
  jaya: ['ଜୟ', 'ଜୟର', 'ଜୟରେ'],
  jagannath: ['ଜଗନ୍ନାଥ', 'ଜଗନ୍ନାଥଙ୍କ', 'ଜଗନ୍ନାଥଙ୍କୁ', 'ଜଗନ୍ନାଥର'],
  jagannatha: ['ଜଗନ୍ନାଥ', 'ଜଗନ୍ନାଥଙ୍କ', 'ଜଗନ୍ନାଥଙ୍କୁ'],
  mahaprabhu: ['ମହାପ୍ରଭୁ', 'ମହାପ୍ରଭୁଙ୍କ', 'ମହାପ୍ରଭୁଙ୍କୁ'],
  sandeep: ['ସନ୍ଦୀପ୍', 'ସନ୍ଦୀପ'],
  sandip: ['ସନ୍ଦୀପ୍', 'ସନ୍ଦୀପ'],
  biswal: ['ବିଶ୍ୱାଳ', 'ବିଶ୍ୱାଳଙ୍କ'],
  shri: ['ଶ୍ରୀ', 'ଶ୍ରୀମାନ'],
  shree: ['ଶ୍ରୀ', 'ଶ୍ରୀମାନ'],
  sri: ['ଶ୍ରୀ', 'ଶ୍ରୀମାନ'],
  om: ['ଓଁ', 'ଓମ୍'],

  // Pronouns & Question Words
  mu: ['ମୁଁ', 'ମୁ', 'ମୂ'],
  mun: ['ମୁଁ', 'ମୁନ', 'ମୂନ'],
  tume: ['ତୁମେ', 'ତୁମ୍ଭେ', 'ତୁମର'],
  tuma: ['ତୁମ', 'ତୁମର', 'ତୁମକୁ'],
  tumara: ['ତୁମର', 'ତୁମରି', 'ତୁମରରେ'],
  apana: ['ଆପଣ', 'ଆପଣଙ୍କ', 'ଆପଣଙ୍କୁ', 'ଆପଣା'],
  apananka: ['ଆପଣଙ୍କ', 'ଆପଣଙ୍କର', 'ଆପଣଙ୍କୁ'],
  ame: ['ଆମେ', 'ଆମ୍ଭେ', 'ଆମର'],
  amara: ['ଆମର', 'ଆମରି', 'ଅମର'],
  se: ['ସେ', 'ସେହି', 'ସେମାନେ'],
  semane: ['ସେମାନେ', 'ସେମାନଙ୍କର', 'ସେମାନଙ୍କୁ'],
  eha: ['ଏହା', 'ଏହାର', 'ଏହାକୁ'],
  taha: ['ତାହା', 'ତାହାର', 'ତାହାକୁ'],
  ehi: ['ଏହି', 'ଏହିପରି'],
  sehi: ['ସେହି', 'ସେହିପରି'],
  kemiti: ['କେମିତି', 'କେମିତିକା'],
  kemitika: ['କେମିତିକା', 'କେମିତି'],
  kana: ['କଣ', 'କ’ଣ', 'କାନ', 'କଣା'],
  kan: ['କଣ', 'କ’ଣ', 'କାନ'],
  kn: ['କଣ', 'କ’ଣ'],
  kahinki: ['କାହିଁକି', 'କାହିଁକିନା'],
  kebe: ['କେବେ', 'କେବେଠାରୁ'],
  tebe: ['ତେବେ'],
  jebe: ['ଯେବେ'],
  sebe: ['ସେବେ'],
  keunthi: ['କେଉଁଠି', 'କେଉଁଠାରେ'],
  kie: ['କିଏ', 'କିଏସେ'],
  kete: ['କେତେ', 'କେତେବେଳେ', 'କେତେକ'],
  kintu: ['କିନ୍ତୁ'],
  kntu: ['କିନ୍ତୁ'],
  ebong: ['ଏବଂ'],
  ebam: ['ଏବଂ'],
  aau: ['ଆଉ'],
  au: ['ଆଉ', 'ଔ'],
  sabu: ['ସବୁ', 'ସବୁଠୁ'],
  samaste: ['ସମସ୍ତେ', 'ସମସ୍ତଙ୍କ', 'ସମସ୍ତଙ୍କୁ'],
  samastanku: ['ସମସ୍ତଙ୍କୁ'],
  amaku: ['ଆମକୁ'],
  tumaku: ['ତୁମକୁ'],
  bahut: ['ବହୁତ', 'ବହୁତଗୁଡ଼ିଏ'],
  bhari: ['ଭାରି', 'ଭରୀ'],
  pain: ['ପାଇଁ'],
  paine: ['ପାଇଁ'],
  sahita: ['ସହିତ'],
  madhya: ['ମଧ୍ୟ'],
  gote: ['ଗୋଟେ', 'ଗୋଟିଏ'],
  gotie: ['ଗୋଟିଏ', 'ଗୋଟେ'],
  badhia: ['ବଢ଼ିଆ'],

  // Common Verbs & Conversational Words
  achanti: ['ଅଛନ୍ତି', 'ଅଛନ୍ତି କି', 'ଆଛନ୍ତି'],
  achhi: ['ଅଛି', 'ଆଛି', 'ଅଛନ୍ତି'],
  achi: ['ଅଛି', 'ଆଛି', 'ଅଛନ୍ତି'],
  achha: ['ଅଛ', 'ଆଛ'],
  karichhi: ['କରିଛି', 'କରିଛୁ', 'କରିଛନ୍ତି', 'କରିଥିଲେ'],
  karichi: ['କରିଛି', 'କରିଚି', 'କରିଛନ୍ତି'],
  karuchhi: ['କରୁଛି', 'କରୁଛୁ', 'କରୁଛନ୍ତି'],
  karuchi: ['କରୁଛି', 'କରୁଚି', 'କରୁଛନ୍ତି'],
  karibi: ['କରିବି', 'କରିବୁ', 'କରିବେ'],
  karibu: ['କରିବୁ', 'କରିବି'],
  karanti: ['କରନ୍ତି', 'କରନ୍ତୁ'],
  karantu: ['କରନ୍ତୁ', 'କରନ୍ତି'],
  kari: ['କରି', 'କରୀ'],
  jaichhi: ['ଯାଇଛି', 'ଯାଇଛନ୍ତି', 'ଯାଇଛୁ'],
  jaichi: ['ଯାଇଛି', 'ଯାଇଚି'],
  asichhi: ['ଆସିଛି', 'ଆସିଛନ୍ତି'],
  asichi: ['ଆସିଛି', 'ଆସିଚି'],
  khaichhi: ['ଖାଇଛି', 'ଖାଇଛନ୍ତି'],
  dekhichhi: ['ଦେଖିଛି', 'ଦେଖିଛନ୍ତି'],
  padhichhi: ['ପଢ଼ିଛି', 'ପଢିଛି', 'ପଢ଼ିଛନ୍ତି'],
  lekhichhi: ['ଲେଖିଛି', 'ଲେଖିଛନ୍ତି'],
  kahichhi: ['କହିଛି', 'କହିଛନ୍ତି'],
  hoichhi: ['ହୋଇଛି', 'ହୋଇଛନ୍ତି'],
  heichhi: ['ହେଇଛି', 'ହୋଇଛି'],
  heuchhi: ['ହେଉଛି', 'ହେଉଛନ୍ତି'],
  heuchi: ['ହେଉଛି', 'ହେଉଚି'],
  heba: ['ହେବ', 'ହେବା'],
  kuni: ['କୁନି', 'କୁନୀ'],
  pilanka: ['ପିଲାଙ୍କ', 'ପିଲାଙ୍କର', 'ପିଲାଙ୍କୁ'],
  sabuthu: ['ସବୁଠୁ', 'ସବୁଠାରୁ'],
  bhala: ['ଭଲ', 'ଭାଲ', 'ଭଲରେ'],
  bhal: ['ଭଲ', 'ଭଲରେ', 'ଭାଲ'],
  kharapa: ['ଖରାପ', 'ଖରାପରେ'],
  katha: ['କଥା', 'କଥାର', 'କଥାବାର୍ତ୍ତା'],
  kam: ['କାମ', 'କମ', 'କାମରେ'],
  kama: ['କାମ', 'କାମରେ', 'କାମର'],
  ghar: ['ଘର', 'ଘରେ', 'ଘରକୁ'],
  ghara: ['ଘର', 'ଘରେ', 'ଘରକୁ', 'ଘରର'],
  pani: ['ପାଣି', 'ପାଣିରେ', 'ପାଣିର'],
  khai: ['ଖାଇ', 'ଖାଇବା', 'ଖାଇଲି'],
  khaiba: ['ଖାଇବା', 'ଖାଇବାକୁ', 'ଖାଇବାର'],
  jiba: ['ଯିବା', 'ଯିବାକୁ', 'ଜୀବ'],
  asiba: ['ଆସିବା', 'ଆସିବାକୁ', 'ଆସିବ'],
  kariba: ['କରିବା', 'କରିବାକୁ', 'କରିବାର'],
  dekhiba: ['ଦେଖିବା', 'ଦେଖିବାକୁ'],
  padhiba: ['ପଢ଼ିବା', 'ପଢିବା', 'ପଢ଼ିବାକୁ'],
  lekhiba: ['ଲେଖିବା', 'ଲେଖିବାକୁ'],
  kuhantu: ['କୁହନ୍ତୁ', 'କୁହନ୍ତି'],
  asantu: ['ଆସନ୍ତୁ', 'ଆସନ୍ତି'],
  basantu: ['ବସନ୍ତୁ', 'ବସନ୍ତ'],
  rakhantu: ['ରଖନ୍ତୁ', 'ରଖନ୍ତି'],
  ruha: ['ରୁହ', 'ରୁହନ୍ତୁ', 'ଲୁହ'],
  han: ['ହଁ', 'ହାନ'],
  ha: ['ହଁ', 'ହା'],
  na: ['ନା', 'ନ', 'ଣ', 'ଣା', 'ନାହିଁ'],
  nahi: ['ନାହିଁ', 'ନାହି'],
  nahin: ['ନାହିଁ', 'ନାହି'],
  aji: ['ଆଜି', 'ଆଜିର', 'ଆଜିଠାରୁ'],
  aaji: ['ଆଜି', 'ଆଜିର', 'ଆଜିଠାରୁ'],
  kali: ['କାଲି', 'କାଳୀ'],
  kaali: ['କାଲି', 'କାଳୀ'],
  nua: ['ନୂଆ', 'ନୂଆଁ'],
  puruna: ['ପୁରୁଣା', 'ପୁରାତନ'],
  sundar: ['ସୁନ୍ଦର', 'ସୁନ୍ଦରୀ'],
  sundara: ['ସୁନ୍ଦର', 'ସୁନ୍ଦରୀ'],
  pabitra: ['ପବିତ୍ର', 'ପବିତ୍ରତା'],

  // Family & People
  maa: ['ମା', 'ମାଆ', 'ମା’'],
  ma: ['ମା', 'ମାଆ', 'ମ'],
  bapa: ['ବାପା', 'ବାପାଙ୍କ', 'ବାପାଙ୍କୁ'],
  pita: ['ପିତା', 'ପିତାଙ୍କ', 'ପିଠା'],
  mata: ['ମାତା', 'ମତ', 'ମାତାଙ୍କ'],
  bhai: ['ଭାଇ', 'ଭାଇଙ୍କ', 'ଭାଇଙ୍କୁ'],
  bhaina: ['ଭାଇନା', 'ଭାଇ'],
  dada: ['ଦାଦା', 'ଦାଦାଙ୍କ'],
  didi: ['ଦିଦି', 'ଦିଦିଙ୍କ'],
  bandhu: ['ବନ୍ଧୁ', 'ବନ୍ଧୁଙ୍କ', 'ବନ୍ଧୁତ୍ୱ'],
  sanga: ['ସାଙ୍ଗ', 'ସଙ୍ଗ', 'ସାଙ୍ଗମାନେ'],
  pila: ['ପିଲା', 'ପିଲାମାନେ', 'ପିଲାର'],
  pilamane: ['ପିଲାମାନେ', 'ପିଲାମାନଙ୍କର'],
  loka: ['ଲୋକ', 'ଲୋକମାନେ', 'ଲୋକଙ୍କ'],
  manisha: ['ମଣିଷ', 'ମନିଷ', 'ମଣିଷର'],

  // Places & Geography of Odisha / India
  bharat: ['ଭାରତ', 'ଭାରତର', 'ଭାରତୀୟ'],
  bharata: ['ଭାରତ', 'ଭାରତର', 'ଭାରତରେ'],
  bhubaneswar: ['ଭୁବନେଶ୍ୱର', 'ଭୁବନେଶ୍ୱରରେ', 'ଭୁବନେଶ୍ୱରର'],
  cuttack: ['କଟକ', 'କଟକରେ', 'କଟକର'],
  katak: ['କଟକ', 'କଟକରେ', 'କଟକର'],
  kataka: ['କଟକ', 'କଟକରେ', 'କଟକର'],
  puri: ['ପୁରୀ', 'ପୁରୀରେ', 'ପୁରୀର'],
  konark: ['କୋଣାର୍କ', 'କୋଣାର୍କର', 'କୋଣାର୍କରେ'],
  konarka: ['କୋଣାର୍କ', 'କୋଣାର୍କର'],
  rourkela: ['ରାଉରକେଲା', 'ରାଉରକେଲାରେ'],
  sambalpur: ['ସମ୍ବଲପୁର', 'ସମ୍ବଲପୁରୀ', 'ସମ୍ବଲପୁରରେ'],
  berhampur: ['ବ୍ରହ୍ମପୁର', 'ବ୍ରହ୍ମପୁରରେ'],
  brahmapur: ['ବ୍ରହ୍ମପୁର', 'ବ୍ରହ୍ମପୁରରେ'],
  balasore: ['ବାଲେଶ୍ୱର', 'ବାଲେଶ୍ୱରରେ'],
  baleswar: ['ବାଲେଶ୍ୱର', 'ବାଲେଶ୍ୱରରେ'],
  baripada: ['ବାରିପଦା', 'ବାରିପଦାରେ'],
  koraput: ['କୋରାପୁଟ', 'କୋରାପୁଟରେ'],
  kalahandi: ['କଳାହାଣ୍ଡି', 'କଳାହାଣ୍ଡିର'],
  kendrapara: ['କେନ୍ଦ୍ରାପଡ଼ା', 'କେନ୍ଦ୍ରାପଡା'],
  jajpur: ['ଯାଜପୁର', 'ଯାଜପୁରରେ'],
  bhadrak: ['ଭଦ୍ରକ', 'ଭଦ୍ରକରେ'],
  angul: ['ଅନୁଗୁଳ', 'ଅନୁଗୋଳ'],
  dhenkanal: ['ଢେଙ୍କାନାଳ', 'ଢେଙ୍କାନାଳରେ'],
  jharsuguda: ['ଝାରସୁଗୁଡ଼ା', 'ଝାରସୁଗୁଡା'],
  bargarh: ['ବରଗଡ଼', 'ବରଗଡ'],
  bolangir: ['ବଲାଙ୍ଗୀର', 'ବଲାଙ୍ଗିର'],
  balangir: ['ବଲାଙ୍ଗୀର', 'ବଲାଙ୍ଗିର'],
  rayagada: ['ରାୟଗଡ଼ା', 'ରାୟଗଡା'],
  ganjam: ['ଗଞ୍ଜାମ', 'ଗଞ୍ଜାମର'],
  mayurbhanj: ['ମୟୂରଭଞ୍ଜ', 'ମୟୁରଭଞ୍ଜ'],
  sundargarh: ['ସୁନ୍ଦରଗଡ଼', 'ସୁନ୍ଦରଗଡ'],
  keonjhar: ['କେନ୍ଦୁଝର', 'କେନ୍ଦୁଝରରେ'],
  kendujhar: ['କେନ୍ଦୁଝର', 'କେନ୍ଦୁଝରରେ'],
  nayagarh: ['ନୟାଗଡ଼', 'ନୟାଗଡ'],
  khordha: ['ଖୋର୍ଦ୍ଧା', 'ଖୋର୍ଦ୍ଧାରେ'],
  khurda: ['ଖୋର୍ଦ୍ଧା', 'ଖୋର୍ଦ୍ଧାରେ'],
  chilika: ['ଚିଲିକା', 'ଚିଲିକାର'],
  mahanadi: ['ମହାନଦୀ', 'ମହାନଦୀର'],

  // Culture, Education, Food & Nature
  kalinga: ['କଳିଙ୍ଗ', 'କଳିଙ୍ଗର'],
  sahitya: ['ସାହିତ୍ୟ', 'ସାହିତ୍ୟର', 'ସାହିତ୍ୟିକ'],
  sanskruti: ['ସଂସ୍କୃତି', 'ସଂସ୍କୃତିର'],
  khya: ['ଖ୍ୟ', 'ଖ୍ୟା', 'କ୍ଷ', 'କ୍ଷା', 'ଖ୍ୟତ୍'],
  khy: ['ଖ୍ୟ', 'କ୍ଷ', 'ଖ୍ୟା', 'ଖ୍ୟ୍'],
  khyama: ['କ୍ଷମା', 'କ୍ଷମତା'],
  khyata: ['ଖ୍ୟାତ', 'ଖ୍ୟାତି'],
  khyati: ['ଖ୍ୟାତି', 'ଖ୍ୟାତ'],
  mukhya: ['ମୁଖ୍ୟ', 'ମୁଖ୍ୟତଃ', 'ମୁଖ୍ୟାଳୟ'],
  byakhya: ['ବ୍ୟାଖ୍ୟା', 'ବ୍ୟାଖ୍ୟାନ'],
  byakhyana: ['ବ୍ୟାଖ୍ୟାନ', 'ବ୍ୟାଖ୍ୟା'],
  juktakhyara: ['ଯୁକ୍ତାକ୍ଷର', 'ଯୁକ୍ତାକ୍ଷରରେ'],
  akhyara: ['ଅକ୍ଷର', 'ଅକ୍ଷରରେ'],
  sikhya: ['ଶିକ୍ଷା', 'ଶିଖ୍ୟା', 'ଶିକ୍ଷକ'],
  parikhya: ['ପରୀକ୍ଷା', 'ପରୀକ୍ଷାର'],
  parikshya: ['ପରୀକ୍ଷା', 'ପରୀକ୍ଷାର'],
  samikhya: ['ସମୀକ୍ଷା', 'ସମୀକ୍ଷାର'],
  sikshya: ['ଶିକ୍ଷା', 'ଶିକ୍ଷାର', 'ଶିକ୍ଷକ'],
  siksha: ['ଶିକ୍ଷା', 'ଶିକ୍ଷାର', 'ଶିକ୍ଷକ'],
  shiksha: ['ଶିକ୍ଷା', 'ଶିକ୍ଷାର', 'ଶିକ୍ଷକ'],
  bidya: ['ବିଦ୍ୟା', 'ବିଦ୍ୟାଳୟ'],
  bidyarthi: ['ବିଦ୍ୟାର୍ଥୀ', 'ବିଦ୍ୟାର୍ଥୀମାନେ'],
  vidyalaya: ['ବିଦ୍ୟାଳୟ', 'ବିଦ୍ୟାଳୟରେ'],
  bidyalaya: ['ବିଦ୍ୟାଳୟ', 'ବିଦ୍ୟାଳୟରେ'],
  kalama: ['କଲମ', 'କଲମରେ'],
  kalam: ['କଲମ', 'କଲାମ'],
  desha: ['ଦେଶ', 'ଦେଶର', 'ଦେଶରେ'],
  desh: ['ଦେଶ', 'ଦେଶର', 'ଦେଶରେ'],
  rajya: ['ରାଜ୍ୟ', 'ରାଜ୍ୟର', 'ରାଜ୍ୟରେ'],
  gaan: ['ଗାଁ', 'ଗାଁରେ', 'ଗାଁର'],
  sahara: ['ସହର', 'ସହରରେ', 'ସହରର'],
  dina: ['ଦିନ', 'ଦିନରେ', 'ଦିନକୁ'],
  barsa: ['ବର୍ଷା', 'ବର୍ଷ', 'ବର୍ଷାରେ'],
  barsha: ['ବର୍ଷା', 'ବର୍ଷ', 'ବର୍ଷାରେ'],
  pruthibi: ['ପୃଥିବୀ', 'ପୃଥିବୀର'],
  prakruti: ['ପ୍ରକୃତି', 'ପ୍ରକୃତିର'],
  pakhala: ['ପଖାଳ', 'ପଖାଳଭାତ'],
  pakhal: ['ପଖାଳ', 'ପଖାଳର'],
  rasagola: ['ରସଗୋଲା', 'ରସଗୋଲାର'],
  chhenapoda: ['ଛେନାପୋଡ଼', 'ଛେନାପୋଡ'],
  mahaprasad: ['ମହାପ୍ରସାଦ', 'ମହାପ୍ରସାଦର'],
  rathajatra: ['ରଥଯାତ୍ରା', 'ରଥଯାତ୍ରାରେ'],
  jatra: ['ଯାତ୍ରା', 'ଯାତ୍ରାରେ'],
  parba: ['ପର୍ବ', 'ପର୍ବପର୍ବାଣୀ'],
  nuakhai: ['ନୂଆଖାଇ', 'ନୂଆଖାଇର'],
  kumar: ['କୁମାର', 'କୁମାରଙ୍କ'],
  kumara: ['କୁମାର', 'କୁମାରୀ'],
  prem: ['ପ୍ରେମ', 'ପ୍ରେମର', 'ପ୍ରେମରେ'],
  prema: ['ପ୍ରେମ', 'ପ୍ରେମର', 'ପ୍ରେମିକ'],
  hrudaya: ['ହୃଦୟ', 'ହୃଦୟରେ', 'ହୃଦୟର'],
  mana: ['ମନ', 'ମନର', 'ମନରେ', 'ମାନ'],
  jibana: ['ଜୀବନ', 'ଜୀବନର', 'ଜୀବନରେ'],
  jiban: ['ଜୀବନ', 'ଜୀବନର', 'ଜୀବନରେ'],
  satya: ['ସତ୍ୟ', 'ସତ୍ୟର'],
  dharma: ['ଧର୍ମ', 'ଧର୍ମର'],
  karma: ['କର୍ମ', 'କର୍ମର'],
  shanti: ['ଶାନ୍ତି', 'ଶାନ୍ତିର'],
  santi: ['ଶାନ୍ତି', 'ଶାନ୍ତିର'],
  khusi: ['ଖୁସି', 'ଖୁସିରେ'],
  dukh: ['ଦୁଃଖ', 'ଦୁଃଖରେ'],
  dukha: ['ଦୁଃଖ', 'ଦୁଃଖରେ'],
  sarakar: ['ସରକାର', 'ସରକାରୀ', 'ସରକାରଙ୍କ'],
  sarkar: ['ସରକାର', 'ସରକାରୀ', 'ସରକାରଙ୍କ'],
  sambhaba: ['ସମ୍ଭବ', 'ସମ୍ଭବତଃ'],
  asambhaba: ['ଅସମ୍ଭବ'],
  parishrama: ['ପରିଶ୍ରମ', 'ପରିଶ୍ରମୀ'],
  sahajya: ['ସାହାଯ୍ୟ', 'ସାହାଯ୍ୟରେ'],
  dhanyawad: ['ଧନ୍ୟବାଦ', 'ଧନ୍ୟବାଦରେ'],
  sampurna: ['ସମ୍ପୂର୍ଣ୍ଣ'],
  sampurnna: ['ସମ୍ପୂର୍ଣ୍ଣ'],
  purna: ['ପୂର୍ଣ୍ଣ', 'ପୂର୍ଣ୍ଣମୀ'],
  purnna: ['ପୂର୍ଣ୍ଣ', 'ପୂର୍ଣ୍ଣମୀ'],
  rnna: ['ର୍ଣ୍ଣ', 'ର୍ନ୍ନ'],
  rna: ['ର୍ଣ୍ଣ', 'ର୍ଣ', 'ର୍ନ'],
  n: ['ନ', 'ନ୍', 'ଣ', 'ଣ୍', 'ଂ'],
  nn: ['ନ୍ନ', 'ଣ୍ଣ', 'ନ୍ନ୍', 'ଣ୍ଣ୍'],
  nna: ['ଣ୍ଣ', 'ନ୍ନ', 'ଣ୍ଣା', 'ନ୍ନା'],
  sadharana: ['ସାଧାରଣ', 'ସଧାରଣ', 'ସାଧାରଣା', 'ସଧରନ', 'ସାଧାରଣତଃ'],
  sadharan: ['ସାଧାରଣ', 'ସଧାରଣ', 'ସାଧାରଣା', 'ସାଧାରଣତଃ'],
  saadharana: ['ସାଧାରଣ', 'ସାଧାରଣା', 'ସାଧାରଣତଃ'],
  saadharan: ['ସାଧାରଣ', 'ସାଧାରଣା'],
  karana: ['କାରଣ', 'କରଣ', 'କରନ', 'କାରଣା'],
  karan: ['କାରଣ', 'କରଣ', 'କରନ୍'],
  marana: ['ମରଣ', 'ମାରଣ', 'ମରନ'],
  dharana: ['ଧାରଣା', 'ଧରଣ', 'ଧରନ'],
  barana: ['ବାରଣ', 'ବରଣ', 'ବରନ'],
  charana: ['ଚରଣ', 'ଚାରଣ'],
  prana: ['ପ୍ରାଣ', 'ପ୍ରଣ', 'ପ୍ରାଣୀ'],
  pramana: ['ପ୍ରମାଣ', 'ପ୍ରମାଣିକ'],
  parinama: ['ପରିଣାମ', 'ପରିଣତି'],
  parinam: ['ପରିଣାମ', 'ପରିଣମ୍'],
  ramayana: ['ରାମାୟଣ'],
  narayana: ['ନାରାୟଣ'],
  purana: ['ପୁରାଣ', 'ପୁରୁଣା'],
  gana: ['ଗଣ', 'ଗଣନା', 'ଗାଁ'],
  guna: ['ଗୁଣ', 'ଗୁଣୀ', 'ଗୁଣା'],
  gun: ['ଗୁଣ', 'ଗୁଣ୍'],
  kshana: ['କ୍ଷଣ', 'କ୍ଷଣିକ'],
  truna: ['ତୃଣ'],
  shrabana: ['ଶ୍ରାବଣ'],
  bhramana: ['ଭ୍ରମଣ'],
  bishnu: ['ବିଷ୍ଣୁ'],
  ganesha: ['ଗଣେଶ'],
  kanika: ['କଣିକା'],
  kalyana: ['କଲ୍ୟାଣ'],
  punya: ['ପୁଣ୍ୟ'],
  puny: ['ପୁଣ୍ୟ'],
  swarna: ['ସ୍ୱର୍ଣ୍ଣ'],
  karna: ['କର୍ଣ୍ଣ'],
  parna: ['ପର୍ଣ୍ଣ'],
  arnna: ['ଅର୍ଣ୍ଣ'],
  sanskarana: ['ସଂସ୍କରଣ', 'ସଂସ୍କାରଣ', 'ସଂସ୍କାର', 'ସଂସ୍କରଣରେ', 'ସଂସ୍କରଣର', 'ସନ୍ସ୍କରଣ', 'ସଂସ୍କରନ', 'ସଂସ୍କାରଣର', 'ସଂସ୍କାରନ', 'ସନ୍ସ୍କାରଣ'],
  sanskaran: ['ସଂସ୍କରଣ', 'ସଂସ୍କାରଣ', 'ସଂସ୍କାର', 'ସନ୍ସ୍କରଣ', 'ସଂସ୍କରନ୍', 'ସଂସ୍କାରନ୍'],
  samskarana: ['ସଂସ୍କରଣ', 'ସଂସ୍କାରଣ', 'ସଂସ୍କାର', 'ସମ୍ସ୍କରଣ', 'ସଂସ୍କରଣରେ'],
  samskaran: ['ସଂସ୍କରଣ', 'ସଂସ୍କାରଣ', 'ସଂସ୍କାର', 'ସମ୍ସ୍କରଣ'],
  sanskara: ['ସଂସ୍କାର', 'ସଂସ୍କରଣ', 'ସଂସ୍କାରଣ', 'ସଂସ୍କାରୀ', 'ସଂସ୍କାରକ', 'ସଂସ୍କର'],
  sanskar: ['ସଂସ୍କାର', 'ସଂସ୍କରଣ', 'ସଂସ୍କାରଣ', 'ସଂସ୍କାରୀ', 'ସଂସ୍କର'],
  samskara: ['ସଂସ୍କାର', 'ସଂସ୍କରଣ', 'ସଂସ୍କାରୀ', 'ସଂସ୍କାରଣ'],
  sanskruta: ['ସଂସ୍କୃତ', 'ସଂସ୍କୃତି', 'ସଂସ୍କୃତରେ', 'ସଂସ୍କୃତର'],
  sanskrut: ['ସଂସ୍କୃତ', 'ସଂସ୍କୃତି'],
  sanshodhana: ['ସଂଶୋଧନ', 'ସଂଶୋଧିତ', 'ସଂଶୋଧନରେ', 'ସଂଶୋଧନର'],
  sanrakshana: ['ସଂରକ୍ଷଣ', 'ସଂରକ୍ଷିତ', 'ସଂରକ୍ଷଣରେ', 'ସଂରକ୍ଷଣର'],
  samrakshana: ['ସଂରକ୍ଷଣ', 'ସଂରକ୍ଷିତ', 'ସଂରକ୍ଷଣରେ'],
  sankalana: ['ସଂକଳନ', 'ସଙ୍କଳନ', 'ସଂକଳନରେ', 'ସଂକାଳନ'],
  sanchalana: ['ସଞ୍ଚାଳନ', 'ସଂଚାଳନ', 'ସଞ୍ଚାଳକ', 'ସଞ୍ଚାଳନରେ'],
  sangathana: ['ସଂଗଠନ', 'ସଙ୍ଗଠନ', 'ସଂଗଠନରେ', 'ସଂଗଠିତ'],
  sanyojana: ['ସଂଯୋଜନ', 'ସଂଯୋଜନା', 'ସଂଯୋଜକ', 'ସଂଯୋଜିତ'],
  sankhya: ['ସଂଖ୍ୟା', 'ସଂଖ୍ୟାରେ', 'ସଂଖ୍ୟାର', 'ସଂଖ୍ୟକ'],
  prashansa: ['ପ୍ରଶଂସା', 'ପ୍ରଶଂସିତ', 'ପ୍ରଶଂସନୀୟ'],
  prasansa: ['ପ୍ରଶଂସା', 'ପ୍ରଶଂସିତ', 'ପ୍ରଶଂସନୀୟ'],
  sansada: ['ସଂସଦ', 'ସଂସଦରେ', 'ସଂସଦୀୟ'],
  sanstha: ['ସଂସ୍ଥା', 'ସଂସ୍ଥାନ', 'ସଂସ୍ଥାପକ', 'ସଂସ୍ଥାରେ'],
};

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

function transliterateAlgorithmic(word) {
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
      nConsonantMap[i] = 0;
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

    if (shortAIndices.length >= 2 && hasAnusvaraVariant) {
      const secondAa = assembleOdiaWord(segments, {
        altConsonants: cMap,
        altVowels: { [shortAIndices[1]]: true },
      });
      if (secondAa) candidates.add(secondAa);
    }

    if (shortAIndices.length >= 2) {
      const allButLastAaMap = {};
      for (const aIdx of shortAIndices.slice(0, -1)) allButLastAaMap[aIdx] = true;
      const allButLastAa = assembleOdiaWord(segments, {
        altConsonants: cMap,
        altVowels: allButLastAaMap,
      });
      if (allButLastAa) candidates.add(allButLastAa);
    }

    const firstAa = assembleOdiaWord(segments, {
      altConsonants: cMap,
      altVowels: { [shortAIndices[0]]: true },
    });
    if (firstAa) candidates.add(firstAa);

    if (shortAIndices.length > 2) {
      const secondAa = assembleOdiaWord(segments, {
        altConsonants: cMap,
        altVowels: { [shortAIndices[1]]: true },
      });
      if (secondAa) candidates.add(secondAa);
    }

    if (shortAIndices.length > 1) {
      const lastAaIdx = shortAIndices[shortAIndices.length - 1];
      const lastAa = assembleOdiaWord(segments, {
        altConsonants: cMap,
        altVowels: { [lastAaIdx]: true },
      });
      if (lastAa) candidates.add(lastAa);
    }

    const allAaMap = {};
    for (const aIdx of shortAIndices) allAaMap[aIdx] = true;
    const allAa = assembleOdiaWord(segments, {
      altConsonants: cMap,
      altVowels: allAaMap,
    });
    if (allAa) candidates.add(allAa);
  };

  if (hasAnusvaraVariant && hasNVariant) {
    const combinedAnusvaraAndN = Object.assign({}, nConsonantMap, anusvaraMap);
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

function getLocalOdiaSuggestions(word, maxResults = 12) {
  const clean = String(word || '').trim().toLowerCase();
  if (!clean) {
    return { word, suggestions: [], source: 'default-js' };
  }

  if (clean === '.') {
    return {
      word,
      suggestions: ['।', '.'].slice(0, maxResults),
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
async function fetchOdiaSuggestionsByMode(word, engineMode = "both", externalSignal, maxResults = 10) {
  const clean = String(word || "").trim().toLowerCase();
  const localResult = getLocalOdiaSuggestions(word, maxResults);

  if (!clean || clean === "." || engineMode === "default") {
    return Object.assign({}, localResult, { source: "default-js" });
  }

  const mergeByMode = (remoteList) => {
    if (!Array.isArray(remoteList) || remoteList.length === 0) {
      return localResult;
    }
    if (engineMode === "hybrid") {
      return {
        word: word,
        suggestions: Array.from(new Set([...remoteList, ...localResult.suggestions])).slice(0, maxResults),
        source: "hybrid-api",
      };
    }
    const hasExactDict = Boolean(ODIA_DICTIONARY[clean] || ODIA_DICTIONARY[clean + "a"]);
    const combined = hasExactDict
      ? Array.from(new Set([...localResult.suggestions.slice(0, 3), ...remoteList, ...localResult.suggestions]))
      : Array.from(new Set([...remoteList, ...localResult.suggestions]));
    return {
      word: word,
      suggestions: combined.slice(0, maxResults),
      source: "both-merged",
    };
  };

  if (apiCache.has(clean)) {
    return mergeByMode(apiCache.get(clean));
  }

  try {
    const encoded = encodeURIComponent(clean);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);
    if (externalSignal) {
      if (externalSignal.aborted) controller.abort();
      else externalSignal.addEventListener("abort", () => controller.abort(), { once: true });
    }
    const directRes = await fetch(
      "https://www.odiatyping.com/api/transliterate?word=" + encoded,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);
    if (directRes.ok) {
      const data = await directRes.json();
      if (Array.isArray(data && data.suggestions) && data.suggestions.length > 0) {
        apiCache.set(clean, data.suggestions);
        return mergeByMode(data.suggestions);
      }
    }
  } catch {
    // Graceful instant fallback to pure JavaScript local dictionary & phonetic parser
  }

  return localResult;
}

function extractActiveRomanWord(text, cursorPosition) {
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

function applySuggestionToText(text, match, replacement, trailingChar = '') {
  const before = text.slice(0, match.startIndex);
  const after = text.slice(match.endIndex);
  const inserted = `${replacement}${trailingChar}`;
  const newText = `${before}${inserted}${after}`;
  const newCursorPos = before.length + inserted.length;
  return { newText, newCursorPos };
}


  root.OdiaTool = Object.assign(root.OdiaTool || {}, {
    ODIA_DICTIONARY: ODIA_DICTIONARY,
    transliterateAlgorithmic: transliterateAlgorithmic,
    getLocalOdiaSuggestions: getLocalOdiaSuggestions,
    fetchOdiaSuggestionsByMode: fetchOdiaSuggestionsByMode,
    extractActiveRomanWord: extractActiveRomanWord,
    applySuggestionToText: applySuggestionToText
  });
})(typeof window !== "undefined" ? window : globalThis);
