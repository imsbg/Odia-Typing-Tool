(function () {
  'use strict';

  var tool = window.OdiaTool || {};
  var UI_STRINGS = tool.UI_STRINGS;
  var STARTER_PHRASES = tool.STARTER_PHRASES;
  var BARNABODHA_DATA = tool.BARNABODHA_DATA;
  var toOdiaNumerals = tool.toOdiaNumerals;
  var getLocalOdiaSuggestions = tool.getLocalOdiaSuggestions;
  var fetchOdiaSuggestionsByMode = tool.fetchOdiaSuggestionsByMode;
  var extractActiveRomanWord = tool.extractActiveRomanWord;
  var applySuggestionToText = tool.applySuggestionToText;

  var STORAGE_TEXT_KEY = 'odia_typing_draft_v3';
  var STORAGE_SNIPPETS_KEY = 'odia_typing_snippets_v3';
  var STORAGE_HISTORY_KEY = 'odia_typing_history_v3';
  var STORAGE_THEME_KEY = 'odia_typing_theme_v3';
  var STORAGE_ENGINE_KEY = 'odia_typing_engine_v4';
  var STORAGE_UILANG_KEY = 'odia_typing_uilang_v3';

  var QUICK_COMBINATION_EXAMPLES = [
    { key: 'a', odia: 'ଅ', word: 'ଅରଟ' },
    { key: 'aa', odia: 'ଆ', word: 'ଆକାଶ' },
    { key: 'k', odia: 'କ · କ୍', word: 'କମଳା' },
    { key: 'khya', odia: 'ଖ୍ୟ · ଖ୍ୟା · କ୍ଷ', word: 'ଖ୍ୟାତି / କ୍ଷମା' },
    { key: 'karichhi', odia: 'କରିଛି', word: 'ମୁଁ କାମ କରିଛି' },
    { key: 'aangya', odia: 'ଆଜ୍ଞା', word: 'ଆଜ୍ଞା' },
    { key: 'ebn', odia: 'ଏବଂ', word: 'ଓଡ଼ିଆ ଏବଂ ଉତ୍କଳ' },
    { key: 'thik', odia: 'ଠିକ · ଥିକ · ଠିକ୍', word: 'ଠିକ୍ କଥା' },
    { key: 'sadharana', odia: 'ସାଧାରଣ · ସଧାରଣ', word: 'ସାଧାରଣ ଜ୍ଞାନ' },
    { key: 'sanskarana', odia: 'ସଂସ୍କରଣ · ସଂସ୍କାରଣ', word: 'ନୂଆ ସଂସ୍କରଣ' },
    { key: '.', odia: '। · .', word: 'ପୂର୍ଣ୍ଣଚ୍ଛେଦ' },
  ];

  var CATEGORY_KEYS = [
    'swarabarna',
    'byanjanabarna',
    'matra',
    'juktakhyara',
    'phala',
    'sankhya',
  ];

  var KEYMAP_CATEGORIES = [
    { id: 'swarabarna', labelKey: 'tabSwara' },
    { id: 'matra', labelKey: 'tabMatra' },
    { id: 'byanjanabarna', labelKey: 'tabByanjana' },
    { id: 'juktakhyara', labelKey: 'tabJukta' },
    { id: 'phala', labelKey: 'tabPhala' },
    { id: 'sankhya', labelKey: 'tabSankhya' },
  ];

  function loadStorage(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {
      // ignore storage errors
    }
  }

  function getNumericTimestamp() {
    var now = new Date();
    return (
      String(now.getHours()).padStart(2, '0') +
      ':' +
      String(now.getMinutes()).padStart(2, '0')
    );
  }

  function copyToClipboard(textToCopy) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(textToCopy).catch(function () {
        fallbackCopy(textToCopy);
      });
    }
    fallbackCopy(textToCopy);
    return Promise.resolve();
  }

  function fallbackCopy(textToCopy) {
    var helper = document.createElement('textarea');
    helper.value = textToCopy;
    document.body.appendChild(helper);
    helper.select();
    try {
      document.execCommand('copy');
    } catch {
      // ignore
    }
    document.body.removeChild(helper);
  }

  var state = {
    isDark: loadStorage(STORAGE_THEME_KEY, 'light') === 'dark',
    uiLang: loadStorage(STORAGE_UILANG_KEY, 'or') === 'en' ? 'en' : 'or',
    engineMode: (function () {
      var m = loadStorage(STORAGE_ENGINE_KEY, 'both');
      return m === 'default' || m === 'hybrid' || m === 'both' ? m : 'both';
    })(),
    activePage:
      window.location.hash === '#typing-chart'
        ? 'keymap'
        : window.location.hash === '#api'
        ? 'api'
        : 'studio',
    text: loadStorage(STORAGE_TEXT_KEY, ''),
    cursorPos: 0,
    typingMode: 'odia',
    fontSize: 'large',
    undoStack: [],
    redoStack: [],
    activeMatch: null,
    suggestions: [],
    selectedIndex: 0,
    dismissedMatchKey: null,
    copiedTextFlag: false,
    shareCopiedFlag: false,
    copiedItemId: null,
    activeCategory: 'swarabarna',
    showDeprecated: false,
    selectedCharObj: BARNABODHA_DATA.swarabarna[0],
    keymapCategory: 'all',
    keymapSearch: '',
    apiTestWord: 'namaskara',
    apiCodeTab: 'js',
    apiResponse: null,
    apiCopiedId: null,
    typingHistory: (function () {
      try {
        var raw = localStorage.getItem(STORAGE_HISTORY_KEY);
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return [
        { id: 'hist-1', odia: 'ନମସ୍କାର', time: '10:00' },
        { id: 'hist-2', odia: 'ଓଡ଼ିଶା', time: '10:01' },
        { id: 'hist-3', odia: 'ଆଜ୍ଞା', time: '10:02' },
      ];
    })(),
    snippets: (function () {
      try {
        var raw = localStorage.getItem(STORAGE_SNIPPETS_KEY);
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return [
        {
          id: 'seed-1',
          text: 'ନମସ୍କାର ! ଓଡ଼ିଆ ଟାଇପିଂ ଟୁଲ୍ - ଓଡ଼ିଆ ଭାଷା ଆପ୍‌କୁ ଆପଣଙ୍କୁ ସ୍ୱାଗତ ।',
          createdAt: '10:00',
        },
      ];
    })(),
  };

  var fetchAbortController = null;
  var fetchDebounceTimer = null;

  function $(id) {
    return document.getElementById(id);
  }

  function getStrings() {
    return UI_STRINGS[state.uiLang] || UI_STRINGS.or;
  }

  function applyTheme() {
    if (state.isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveStorage(STORAGE_THEME_KEY, state.isDark ? 'dark' : 'light');
  }

  function pushUndo(prevText, prevCursor) {
    state.undoStack = state.undoStack.slice(-49);
    state.undoStack.push({
      text: prevText,
      cursorPos: typeof prevCursor === 'number' ? prevCursor : prevText.length,
    });
    state.redoStack = [];
  }

  function logWrittenHistory(odiaText) {
    var cleaned = String(odiaText || '').trim();
    if (!cleaned) return;
    var timestamp = getNumericTimestamp();
    var filtered = state.typingHistory.filter(function (item) {
      return item.odia !== cleaned;
    });
    state.typingHistory = [
      {
        id: 'hist-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        odia: cleaned,
        time: timestamp,
      },
    ]
      .concat(filtered)
      .slice(0, 24);
    saveStorage(STORAGE_HISTORY_KEY, JSON.stringify(state.typingHistory));
  }

  function focusEditorAt(pos) {
    var ta = $('odia-editor-textarea');
    if (!ta) return;
    requestAnimationFrame(function () {
      ta.focus();
      try {
        ta.setSelectionRange(pos, pos);
      } catch {
        // ignore
      }
    });
  }

  function computeSuggestions() {
    if (fetchDebounceTimer) clearTimeout(fetchDebounceTimer);
    if (fetchAbortController) {
      fetchAbortController.abort();
      fetchAbortController = null;
    }

    if (state.typingMode !== 'odia') {
      state.activeMatch = null;
      state.suggestions = [];
      renderSuggestionDock();
      return;
    }

    var match = extractActiveRomanWord(state.text, state.cursorPos);
    if (!match) {
      state.activeMatch = null;
      state.suggestions = [];
      state.dismissedMatchKey = null;
      renderSuggestionDock();
      return;
    }

    var matchKey = match.startIndex + ':' + match.word;
    if (state.dismissedMatchKey === matchKey) {
      state.activeMatch = null;
      state.suggestions = [];
      renderSuggestionDock();
      return;
    }

    state.activeMatch = match;
    var localRes = getLocalOdiaSuggestions(match.word, 10);
    state.suggestions = localRes.suggestions;
    state.selectedIndex = 0;
    renderSuggestionDock();

    if (state.engineMode === 'default') return;

    var currentWord = match.word;
    var controller = new AbortController();
    fetchAbortController = controller;
    fetchDebounceTimer = setTimeout(function () {
      fetchOdiaSuggestionsByMode(currentWord, state.engineMode, controller.signal, 10).then(
        function (modeRes) {
          if (
            !controller.signal.aborted &&
            state.activeMatch &&
            state.activeMatch.word === currentWord &&
            modeRes &&
            Array.isArray(modeRes.suggestions) &&
            modeRes.suggestions.length > 0
          ) {
            state.suggestions = modeRes.suggestions;
            renderSuggestionDock();
          }
        }
      );
    }, 50);
  }

  function acceptSuggestion(index, trailingChar) {
    if (!state.activeMatch || !state.suggestions[index]) return false;
    var chosen = state.suggestions[index];
    var suffix = typeof trailingChar === 'string' ? trailingChar : ' ';
    if (chosen === '.' && suffix === ' ') {
      suffix = '';
    }
    pushUndo(state.text, state.cursorPos);
    var res = applySuggestionToText(state.text, state.activeMatch, chosen, suffix);
    if (chosen === '.' && suffix === '') {
      state.dismissedMatchKey = state.activeMatch.startIndex + ':.';
    }
    state.text = res.newText;
    state.cursorPos = res.newCursorPos;
    state.activeMatch = null;
    state.suggestions = [];
    state.selectedIndex = 0;
    saveStorage(STORAGE_TEXT_KEY, state.text);
    if (chosen !== '.') {
      logWrittenHistory(chosen);
    }
    syncEditorUI();
    renderHistoryAndNotes();
    focusEditorAt(res.newCursorPos);
    return true;
  }

  function insertAtCursor(snippetText, addSpace) {
    var ta = $('odia-editor-textarea');
    var start = ta && typeof ta.selectionStart === 'number' ? ta.selectionStart : state.text.length;
    var end = ta && typeof ta.selectionEnd === 'number' ? ta.selectionEnd : state.text.length;
    pushUndo(state.text, start);
    var suffix = addSpace ? ' ' : '';
    state.text = state.text.slice(0, start) + snippetText + suffix + state.text.slice(end);
    state.cursorPos = start + snippetText.length + suffix.length;
    saveStorage(STORAGE_TEXT_KEY, state.text);
    if (snippetText && snippetText.trim().length > 1) {
      logWrittenHistory(snippetText.trim());
    }
    syncEditorUI();
    renderHistoryAndNotes();
    computeSuggestions();
    focusEditorAt(state.cursorPos);
  }

  function handleUndo() {
    if (state.undoStack.length === 0) return;
    var previous = state.undoStack.pop();
    state.redoStack.push({ text: state.text, cursorPos: state.cursorPos });
    state.text = previous.text;
    state.cursorPos = previous.cursorPos;
    saveStorage(STORAGE_TEXT_KEY, state.text);
    syncEditorUI();
    computeSuggestions();
    focusEditorAt(previous.cursorPos);
  }

  function handleRedo() {
    if (state.redoStack.length === 0) return;
    var next = state.redoStack.pop();
    state.undoStack.push({ text: state.text, cursorPos: state.cursorPos });
    state.text = next.text;
    state.cursorPos = next.cursorPos;
    saveStorage(STORAGE_TEXT_KEY, state.text);
    syncEditorUI();
    computeSuggestions();
    focusEditorAt(next.cursorPos);
  }

  function navigateToPage(page, sectionId) {
    state.activePage = page;
    var targetHash =
      page === 'keymap'
        ? '#typing-chart'
        : page === 'api'
        ? '#api'
        : sectionId
        ? '#' + sectionId
        : '#studio-workspace';
    if (window.location.hash !== targetHash) {
      try {
        window.history.pushState(null, '', targetHash);
      } catch {
        window.location.hash = targetHash;
      }
    }
    renderPageVisibility();
    requestAnimationFrame(function () {
      if (page === 'keymap' || page === 'api' || !sectionId) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        var el = $(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  function renderPageVisibility() {
    var studioView = $('studio-view');
    var keymapView = $('keymap-view');
    var apiView = $('api-view');
    var navStudio = $('nav-studio');
    var navKeymap = $('nav-keymap');
    var navApi = $('nav-api');
    var mobStudio = $('mobile-tab-studio');
    var mobKeymap = $('mobile-tab-keymap');
    var mobApi = $('mobile-tab-api');

    studioView.classList.add('hidden');
    keymapView.classList.add('hidden');
    if (apiView) apiView.classList.add('hidden');
    navStudio.classList.remove('active');
    navKeymap.classList.remove('active');
    if (navApi) navApi.classList.remove('active');
    mobStudio.classList.remove('active');
    mobKeymap.classList.remove('active');
    if (mobApi) mobApi.classList.remove('active');

    if (state.activePage === 'keymap') {
      keymapView.classList.remove('hidden');
      navKeymap.classList.add('active');
      mobKeymap.classList.add('active');
      renderKeymapPage();
    } else if (state.activePage === 'api' && apiView) {
      apiView.classList.remove('hidden');
      if (navApi) navApi.classList.add('active');
      if (mobApi) mobApi.classList.add('active');
      renderApiPage();
    } else {
      studioView.classList.remove('hidden');
      navStudio.classList.add('active');
      mobStudio.classList.add('active');
    }
  }

  function renderSuggestionDock() {
    var t = getStrings();
    var chipsWrap = $('suggestion-chips');
    var modeStatus = $('active-mode-status');
    var countsEl = $('word-char-counts');
    var inlineSaveBtn = $('inline-save-note-btn');
    if (!chipsWrap) return;

    chipsWrap.innerHTML = '';

    var hasActive = Boolean(state.activeMatch && state.suggestions.length > 0);
    var items = hasActive
      ? state.suggestions
      : !state.text.trim()
      ? ['ନମସ୍କାର', 'ଓଡ଼ିଶା', 'ଆଜ୍ଞା', 'ଭାଷା', 'ଜଗନ୍ନାଥ']
      : [];

    items.forEach(function (label, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      var isSelected = hasActive && index === state.selectedIndex;
      btn.className = 'suggestion-chip font-odia' + (isSelected ? ' selected' : '');

      var numSpan = document.createElement('span');
      numSpan.className = 'chip-num font-odia';
      numSpan.textContent =
        state.uiLang === 'or' ? toOdiaNumerals(index + 1) : String(index + 1);

      var textSpan = document.createElement('span');
      textSpan.className = 'font-odia';
      textSpan.textContent = label;

      btn.appendChild(numSpan);
      btn.appendChild(textSpan);

      btn.addEventListener('click', function () {
        if (hasActive) {
          acceptSuggestion(index, label === '.' ? '' : ' ');
        } else {
          insertAtCursor(label, true);
        }
      });

      chipsWrap.appendChild(btn);
    });

    var engineLabel =
      state.engineMode === 'both'
        ? t.engineBoth
        : state.engineMode === 'hybrid'
        ? t.engineHybrid
        : t.engineDefault;

    if (state.uiLang === 'en' && state.activeMatch) {
      modeStatus.textContent =
        '“' + state.activeMatch.word + '” · ' + t.activeModeLabel + ' ' + engineLabel;
    } else {
      modeStatus.textContent = t.activeModeLabel + ' ' + engineLabel;
    }

    var trimmed = state.text.trim();
    var wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
    var charCount = Array.from(state.text).length;
    var wStr = state.uiLang === 'or' ? toOdiaNumerals(wordCount) : String(wordCount);
    var cStr = state.uiLang === 'or' ? toOdiaNumerals(charCount) : String(charCount);
    countsEl.textContent = wStr + ' ' + t.wordsLabel + ' · ' + cStr + ' ' + t.charsLabel;

    if (trimmed.length > 0) {
      inlineSaveBtn.classList.remove('hidden');
      inlineSaveBtn.textContent = '+ ' + t.saveNoteBtn;
    } else {
      inlineSaveBtn.classList.add('hidden');
    }
  }

  function syncEditorUI() {
    var ta = $('odia-editor-textarea');
    if (ta && ta.value !== state.text) {
      ta.value = state.text;
    }
    if (ta) {
      ta.classList.remove('size-normal', 'size-large', 'size-xlarge');
      ta.classList.add('size-' + state.fontSize);
    }

    $('undo-btn').disabled = state.undoStack.length === 0;
    $('redo-btn').disabled = state.redoStack.length === 0;
    $('clear-btn').disabled = !state.text;
    $('download-txt-btn').disabled = !state.text.trim();
    $('copy-text-btn').disabled = !state.text;
    $('save-draft-btn').disabled = !state.text.trim();

    renderSuggestionDock();
  }

  function renderBarnabodha() {
    var t = getStrings();
    var catLabels = {
      swarabarna: t.tabSwara,
      byanjanabarna: t.tabByanjana,
      matra: t.tabMatra,
      juktakhyara: t.tabJukta,
      phala: t.tabPhala,
      sankhya: t.tabSankhya,
    };

    var tabsWrap = $('barnabodha-tabs');
    tabsWrap.innerHTML = '';
    CATEGORY_KEYS.forEach(function (catKey) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      var isActive = state.activeCategory === catKey;
      btn.setAttribute('aria-selected', String(isActive));
      btn.className = 'cat-tab font-odia' + (isActive ? ' active' : '');
      btn.textContent = catLabels[catKey];
      btn.addEventListener('click', function () {
        state.activeCategory = catKey;
        var list = BARNABODHA_DATA[catKey] || [];
        var first = list.find(function (item) {
          return state.showDeprecated || !item.deprecated;
        });
        state.selectedCharObj = first || list[0] || null;
        renderBarnabodha();
      });
      tabsWrap.appendChild(btn);
    });

    var raw = BARNABODHA_DATA[state.activeCategory] || [];
    var items = state.showDeprecated
      ? raw
      : raw.filter(function (item) {
          return !item.deprecated;
        });

    var inspector = $('barnabodha-inspector');
    inspector.innerHTML = '';
    if (state.selectedCharObj) {
      var sel = state.selectedCharObj;
      var top = document.createElement('div');
      top.className = 'inspector-top';

      var left = document.createElement('div');
      left.className = 'inspector-left';

      var glyph = document.createElement('div');
      glyph.className = 'inspector-glyph font-odia';
      glyph.textContent = sel.char;

      var lbl = document.createElement('div');
      lbl.className = 'inspector-label font-odia';
      lbl.textContent =
        t.charPronunciationLabel +
        ' ' +
        (state.uiLang === 'or' ? sel.char : sel.roman || sel.char) +
        (sel.deprecated ? ' · ' + t.classicalLabel : '');

      left.appendChild(glyph);
      left.appendChild(lbl);

      var insBtn = document.createElement('button');
      insBtn.type = 'button';
      insBtn.className = 'btn-primary-sm font-odia';
      insBtn.setAttribute('aria-label', 'Insert ' + sel.char);
      insBtn.textContent = '+ ' + t.insertCharBtn;
      insBtn.addEventListener('click', function () {
        insertAtCursor(sel.char, false);
      });

      top.appendChild(left);
      top.appendChild(insBtn);
      inspector.appendChild(top);

      if (sel.data && Array.isArray(sel.data.words) && sel.data.words.length > 0) {
        var wordsHeading = document.createElement('div');
        wordsHeading.className = 'panel-subtitle font-odia';
        wordsHeading.textContent = t.exampleWordsHeading + ':';
        inspector.appendChild(wordsHeading);

        var wordsRow = document.createElement('div');
        wordsRow.className = 'inspector-words-row';
        sel.data.words.forEach(function (w) {
          var wb = document.createElement('button');
          wb.type = 'button';
          wb.className = 'mini-pill-btn font-odia';
          wb.textContent = '+ ' + w;
          wb.addEventListener('click', function () {
            var cleanWord = w.startsWith('ନାମ:') ? sel.char : w;
            insertAtCursor(cleanWord, true);
          });
          wordsRow.appendChild(wb);
        });
        inspector.appendChild(wordsRow);
      }

      var validSentences = ((sel.data && sel.data.sentences) || []).filter(function (s) {
        return s && s !== 'ଉଦାହରଣ ନାହିଁ';
      });
      if (validSentences.length > 0) {
        var sentHeading = document.createElement('div');
        sentHeading.className = 'panel-subtitle font-odia';
        sentHeading.textContent = t.exampleSentencesHeading + ':';
        inspector.appendChild(sentHeading);

        validSentences.forEach(function (s) {
          var sb = document.createElement('button');
          sb.type = 'button';
          sb.className = 'sentence-btn font-odia';
          sb.textContent = s;
          sb.addEventListener('click', function () {
            insertAtCursor(s, true);
          });
          inspector.appendChild(sb);
        });
      }
    }

    var grid = $('barnabodha-grid');
    grid.innerHTML = '';
    items.forEach(function (item) {
      var tile = document.createElement('button');
      tile.type = 'button';
      tile.setAttribute('aria-label', 'Odia character ' + item.char);
      var isSel = state.selectedCharObj && state.selectedCharObj.char === item.char;
      tile.className = 'char-tile' + (isSel ? ' selected' : '');

      var mainSpan = document.createElement('span');
      mainSpan.className = 'char-tile-main font-odia';
      mainSpan.textContent = item.char;
      tile.appendChild(mainSpan);

      if (state.uiLang === 'en') {
        var subSpan = document.createElement('span');
        subSpan.className = 'char-tile-sub font-odia';
        subSpan.textContent = item.roman || '';
        tile.appendChild(subSpan);
      }

      tile.addEventListener('click', function () {
        state.selectedCharObj = item;
        insertAtCursor(item.char, false);
        renderBarnabodha();
      });
      grid.appendChild(tile);
    });
  }

  function renderHistoryAndNotes() {
    var t = getStrings();
    var histWrap = $('history-list');
    var clearHistBtn = $('clear-history-btn');
    histWrap.innerHTML = '';

    if (state.typingHistory.length === 0) {
      clearHistBtn.classList.add('hidden');
      var emptyP = document.createElement('p');
      emptyP.className = 'panel-subtitle font-odia';
      emptyP.textContent = t.emptyHistoryText;
      histWrap.appendChild(emptyP);
    } else {
      clearHistBtn.classList.remove('hidden');
      state.typingHistory.forEach(function (entry) {
        var row = document.createElement('div');
        row.className = 'history-item';

        var wordBtn = document.createElement('button');
        wordBtn.type = 'button';
        wordBtn.className = 'history-word-btn font-odia';
        wordBtn.textContent = entry.odia;
        wordBtn.addEventListener('click', function () {
          insertAtCursor(entry.odia, true);
        });

        var timeSpan = document.createElement('span');
        timeSpan.className = 'history-time font-odia';
        timeSpan.textContent =
          state.uiLang === 'or' ? toOdiaNumerals(entry.time) : entry.time;

        var cpBtn = document.createElement('button');
        cpBtn.type = 'button';
        cpBtn.className = 'tile-mini-btn font-odia';
        cpBtn.setAttribute('aria-label', 'Copy ' + entry.odia);
        cpBtn.textContent =
          state.copiedItemId === entry.id ? t.copiedBtn : t.shortCopyBtn;
        cpBtn.addEventListener('click', function () {
          copyToClipboard(entry.odia);
          state.copiedItemId = entry.id;
          renderHistoryAndNotes();
          setTimeout(function () {
            state.copiedItemId = null;
            renderHistoryAndNotes();
          }, 1500);
        });

        row.appendChild(wordBtn);
        row.appendChild(timeSpan);
        row.appendChild(cpBtn);
        histWrap.appendChild(row);
      });
    }

    var phrasesWrap = $('starter-phrases-list');
    phrasesWrap.innerHTML = '';
    STARTER_PHRASES.forEach(function (phrase) {
      var row = document.createElement('div');
      row.className = 'phrase-row';

      var textBox = document.createElement('div');
      if (state.uiLang === 'en') {
        var rom = document.createElement('div');
        rom.className = 'phrase-roman font-mono-tabular';
        rom.textContent = phrase.roman;
        textBox.appendChild(rom);
      }
      var odP = document.createElement('p');
      odP.className = 'phrase-text font-odia';
      odP.textContent = phrase.odia;
      textBox.appendChild(odP);

      var actions = document.createElement('div');
      actions.className = 'row-actions';

      var ins = document.createElement('button');
      ins.type = 'button';
      ins.className = 'btn-outline-sm font-odia';
      ins.textContent = t.insertBtn;
      ins.addEventListener('click', function () {
        insertAtCursor(phrase.odia, true);
      });

      var cp = document.createElement('button');
      cp.type = 'button';
      cp.className = 'btn-outline-sm font-odia';
      cp.textContent =
        state.copiedItemId === phrase.id ? t.copiedBtn : t.shortCopyBtn;
      cp.addEventListener('click', function () {
        copyToClipboard(phrase.odia);
        state.copiedItemId = phrase.id;
        renderHistoryAndNotes();
        setTimeout(function () {
          state.copiedItemId = null;
          renderHistoryAndNotes();
        }, 1500);
      });

      actions.appendChild(ins);
      actions.appendChild(cp);
      row.appendChild(textBox);
      row.appendChild(actions);
      phrasesWrap.appendChild(row);
    });

    var notesWrap = $('saved-notes-list');
    notesWrap.innerHTML = '';
    if (state.snippets.length === 0) {
      var noNotes = document.createElement('p');
      noNotes.className = 'panel-subtitle font-odia';
      noNotes.textContent = t.emptyNotesText;
      notesWrap.appendChild(noNotes);
    } else {
      state.snippets.forEach(function (note) {
        var row = document.createElement('div');
        row.className = 'note-row';

        var txtCol = document.createElement('div');
        var p = document.createElement('p');
        p.className = 'phrase-text font-odia';
        p.textContent = note.text;
        var dt = document.createElement('span');
        dt.className = 'history-time font-odia';
        dt.textContent =
          state.uiLang === 'or' ? toOdiaNumerals(note.createdAt) : note.createdAt;
        txtCol.appendChild(p);
        txtCol.appendChild(dt);

        var actions = document.createElement('div');
        actions.className = 'row-actions';

        var ins = document.createElement('button');
        ins.type = 'button';
        ins.className = 'btn-outline-sm font-odia';
        ins.textContent = t.insertBtn;
        ins.addEventListener('click', function () {
          insertAtCursor(note.text, true);
        });

        var cp = document.createElement('button');
        cp.type = 'button';
        cp.className = 'btn-outline-sm font-odia';
        cp.textContent = state.copiedItemId === note.id ? t.copiedBtn : t.shortCopyBtn;
        cp.addEventListener('click', function () {
          copyToClipboard(note.text);
          state.copiedItemId = note.id;
          renderHistoryAndNotes();
          setTimeout(function () {
            state.copiedItemId = null;
            renderHistoryAndNotes();
          }, 1500);
        });

        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'btn-outline-sm btn-danger font-odia';
        del.textContent = '✕';
        del.setAttribute('aria-label', 'Delete note');
        del.addEventListener('click', function () {
          state.snippets = state.snippets.filter(function (s) {
            return s.id !== note.id;
          });
          saveStorage(STORAGE_SNIPPETS_KEY, JSON.stringify(state.snippets));
          renderHistoryAndNotes();
        });

        actions.appendChild(ins);
        actions.appendChild(cp);
        actions.appendChild(del);
        row.appendChild(txtCol);
        row.appendChild(actions);
        notesWrap.appendChild(row);
      });
    }
  }

  function renderKeymapPage() {
    var t = getStrings();
    $('keymap-back-btn').textContent = '← ' + t.backToStudioBtn;
    $('keymap-page-title').textContent = t.keymapPageTitle;
    $('keymap-page-subtitle').textContent = t.keymapPageSubtitle;
    $('keymap-lang-or-btn').textContent = t.langOdiaBtn;
    $('keymap-lang-en-btn').textContent = t.langEnglishBtn;
    $('keymap-lang-or-btn').className =
      'seg-btn font-odia' + (state.uiLang === 'or' ? ' active-white' : '');
    $('keymap-lang-en-btn').className =
      'seg-btn font-odia' + (state.uiLang === 'en' ? ' active-white' : '');

    var searchInput = $('keymap-search-input');
    searchInput.placeholder = t.keymapSearchPlaceholder;
    searchInput.setAttribute('aria-label', t.keymapSearchPlaceholder);
    if (searchInput.value !== state.keymapSearch) {
      searchInput.value = state.keymapSearch;
    }

    $('keymap-shortcuts-title').textContent = t.keymapShortcutsTitle;
    $('keymap-jukta-note').textContent = t.keymapJuktaNote;
    $('kids-badge-text').textContent = t.keymapKidsBadge;
    $('kids-headline').textContent = t.keymapKidsHeadline;
    $('kids-subtext').textContent = t.keymapKidsSubtext;
    $('kids-play-btn').textContent = t.playStoreBtn + ' ↗';

    var tabsWrap = $('keymap-category-tabs');
    tabsWrap.innerHTML = '';

    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.setAttribute('role', 'tab');
    allBtn.setAttribute('aria-selected', String(state.keymapCategory === 'all'));
    allBtn.className = 'cat-tab font-odia' + (state.keymapCategory === 'all' ? ' active' : '');
    allBtn.textContent = t.keymapAllTab;
    allBtn.addEventListener('click', function () {
      state.keymapCategory = 'all';
      renderKeymapPage();
    });
    tabsWrap.appendChild(allBtn);

    KEYMAP_CATEGORIES.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      var isAct = state.keymapCategory === cat.id;
      btn.setAttribute('aria-selected', String(isAct));
      btn.className = 'cat-tab font-odia' + (isAct ? ' active' : '');
      btn.textContent = t[cat.labelKey];
      btn.addEventListener('click', function () {
        state.keymapCategory = cat.id;
        renderKeymapPage();
      });
      tabsWrap.appendChild(btn);
    });

    var query = state.keymapSearch.trim().toLowerCase();
    var quickSection = $('keymap-quick-examples');
    var examplesGrid = $('keymap-examples-grid');
    if (query) {
      quickSection.classList.add('hidden');
    } else {
      quickSection.classList.remove('hidden');
      examplesGrid.innerHTML = '';
      QUICK_COMBINATION_EXAMPLES.forEach(function (ex) {
        var card = document.createElement('div');
        card.className = 'example-card';

        var info = document.createElement('div');
        var pair = document.createElement('div');
        pair.className = 'example-pair';

        var odSpan = document.createElement('span');
        odSpan.className = 'example-odia font-odia';
        odSpan.textContent = ex.odia;

        var dash = document.createElement('span');
        dash.textContent = '—';

        var keyCode = document.createElement('code');
        keyCode.className = 'example-key font-mono-tabular';
        keyCode.textContent = ex.key;

        pair.appendChild(odSpan);
        pair.appendChild(dash);
        pair.appendChild(keyCode);

        var wordP = document.createElement('p');
        wordP.className = 'example-word font-odia';
        wordP.textContent = ex.word;

        info.appendChild(pair);
        info.appendChild(wordP);

        var insBtn = document.createElement('button');
        insBtn.type = 'button';
        insBtn.className = 'btn-outline-sm font-odia';
        insBtn.textContent = t.insertBtn + ' ↗';
        insBtn.addEventListener('click', function () {
          var firstOdia = ex.odia.split('·')[0].trim();
          navigateToPage('studio');
          insertAtCursor(firstOdia, true);
        });

        card.appendChild(info);
        card.appendChild(insBtn);
        examplesGrid.appendChild(card);
      });
    }

    var activeCats =
      state.keymapCategory === 'all'
        ? KEYMAP_CATEGORIES
        : KEYMAP_CATEGORIES.filter(function (c) {
            return c.id === state.keymapCategory;
          });

    var container = $('keymap-sections-container');
    container.innerHTML = '';
    var totalCount = 0;

    activeCats.forEach(function (cat) {
      var items = (BARNABODHA_DATA[cat.id] || []).filter(function (item) {
        if (item.deprecated) return false;
        if (!query) return true;
        var matchChar = item.char.includes(state.keymapSearch.trim());
        var matchRoman = (item.roman || '').toLowerCase().includes(query);
        var matchWord = (item.data && item.data.words ? item.data.words : []).some(function (w) {
          return w.toLowerCase().includes(query);
        });
        return matchChar || matchRoman || matchWord;
      });

      if (items.length === 0) return;
      totalCount += items.length;

      var sec = document.createElement('section');
      sec.id = 'keymap-' + cat.id;
      sec.className = 'card section-card';

      var head = document.createElement('div');
      head.className = 'section-header-row';
      var h2 = document.createElement('h2');
      h2.className = 'panel-title font-odia';
      h2.textContent = t[cat.labelKey];
      var cnt = document.createElement('span');
      cnt.className = 'muted-meta font-odia';
      cnt.textContent =
        (state.uiLang === 'or' ? toOdiaNumerals(items.length) : String(items.length)) +
        ' ' +
        t.charsLabel;
      head.appendChild(h2);
      head.appendChild(cnt);
      sec.appendChild(head);

      var grid = document.createElement('div');
      grid.className = 'keymap-cards-grid';

      items.forEach(function (item, idx) {
        var cardId = cat.id + '-' + item.char + '-' + idx;
        var tile = document.createElement('div');
        tile.className = 'keymap-tile';

        var top = document.createElement('div');
        var pair = document.createElement('div');
        pair.className = 'keymap-tile-pair';

        var ch = document.createElement('span');
        ch.className = 'keymap-char font-odia';
        ch.textContent = item.char;

        var dash = document.createElement('span');
        dash.textContent = '—';

        var rm = document.createElement('code');
        rm.className = 'keymap-roman font-mono-tabular';
        rm.textContent = item.roman || '';

        pair.appendChild(ch);
        pair.appendChild(dash);
        pair.appendChild(rm);
        top.appendChild(pair);

        var firstWord =
          item.data && item.data.words && item.data.words[0]
            ? item.data.words[0].replace(/^ନାମ:\s*/, '')
            : '';
        if (firstWord) {
          var wp = document.createElement('p');
          wp.className = 'keymap-word font-odia';
          wp.textContent = firstWord;
          top.appendChild(wp);
        }

        var actions = document.createElement('div');
        actions.className = 'keymap-tile-actions';

        var cpBtn = document.createElement('button');
        cpBtn.type = 'button';
        cpBtn.className = 'tile-mini-btn font-odia';
        cpBtn.textContent =
          state.copiedItemId === cardId ? t.copiedBtn : t.shortCopyBtn;
        cpBtn.addEventListener('click', function () {
          copyToClipboard(item.char);
          state.copiedItemId = cardId;
          renderKeymapPage();
          setTimeout(function () {
            state.copiedItemId = null;
            renderKeymapPage();
          }, 1500);
        });

        var tryBtn = document.createElement('button');
        tryBtn.type = 'button';
        tryBtn.className = 'tile-mini-btn accent font-odia';
        tryBtn.textContent = t.insertBtn + ' ↗';
        tryBtn.addEventListener('click', function () {
          navigateToPage('studio');
          insertAtCursor(item.char, true);
        });

        actions.appendChild(cpBtn);
        actions.appendChild(tryBtn);

        tile.appendChild(top);
        tile.appendChild(actions);
        grid.appendChild(tile);
      });

      sec.appendChild(grid);
      container.appendChild(sec);
    });

    if (totalCount === 0) {
      var emptyCard = document.createElement('div');
      emptyCard.className = 'card';
      var emptyMsg = document.createElement('p');
      emptyMsg.className = 'panel-subtitle font-odia';
      emptyMsg.textContent = t.keymapNoResults;
      emptyCard.appendChild(emptyMsg);
      container.appendChild(emptyCard);
    }

    $('keymap-count-meta').textContent =
      t.kicker1 +
      ' · ' +
      (state.uiLang === 'or' ? toOdiaNumerals(totalCount) : String(totalCount)) +
      ' ' +
      t.charsLabel;
  }

  var API_SAMPLE_WORDS = ['namaskara', 'sadharana', 'sanskarana', 'karichhi', 'khya', 'sampurna', '.'];
  var API_CODE_EXAMPLES = [
    {
      id: 'js',
      label: 'JavaScript (fetch)',
      code:
        "const word = 'namaskara';\n" +
        'const res = await fetch(`https://odiabhasa.cv/api/v1/${encodeURIComponent(word)}`);\n' +
        'const data = await res.json();\n\n' +
        'console.log(data.output);      // "ନମସ୍କାର"\n' +
        'console.log(data.suggestions); // ["ନମସ୍କାର", "ନାମସ୍କାର", "ନାମସଙ୍କର", "ନମସ୍କାରରେ"]',
    },
    {
      id: 'html',
      label: 'HTML + JS Box',
      code:
        '<input id="odia-input" placeholder="Type sadharana..." />\n' +
        '<div id="odia-output"></div>\n' +
        '<script>\n' +
        "  const input = document.getElementById('odia-input');\n" +
        "  const out = document.getElementById('odia-output');\n" +
        "  input.addEventListener('input', async () => {\n" +
        '    const word = input.value.trim();\n' +
        "    if (!word) { out.textContent = ''; return; }\n" +
        "    const url = word === '.'\n" +
        "      ? 'https://odiabhasa.cv/api/v1?word=.'\n" +
        "      : 'https://odiabhasa.cv/api/v1/' + encodeURIComponent(word);\n" +
        '    const res = await fetch(url);\n' +
        '    const data = await res.json();\n' +
        "    out.textContent = (data.suggestions || []).join(' · ');\n" +
        '  });\n' +
        '</script>',
    },
    {
      id: 'curl',
      label: 'cURL',
      code:
        'curl -s "https://odiabhasa.cv/api/v1/namaskara"\n' +
        'curl -s "https://odiabhasa.cv/api/v1/sadharana?limit=5"\n' +
        'curl -s "https://odiabhasa.cv/data.json"',
    },
    {
      id: 'python',
      label: 'Python',
      code:
        'import requests\n\n' +
        'res = requests.get("https://odiabhasa.cv/api/v1/namaskara", timeout=5)\n' +
        'data = res.json()\n' +
        'print(data["output"])       # ନମସ୍କାର\n' +
        'print(data["suggestions"])  # [\'ନମସ୍କାର\', \'ନାମସ୍କାର\', ...]',
    },
  ];

  function buildApiEndpointPath(word) {
    var clean = String(word || '').trim() || 'namaskara';
    if (clean === '.' || clean.includes('/')) {
      return '/api/v1?word=' + encodeURIComponent(clean);
    }
    return '/api/v1/' + encodeURIComponent(clean);
  }

  function runApiTest(rawWord) {
    var clean = String(rawWord || '').trim() || 'namaskara';
    state.apiTestWord = clean;
    var local = getLocalOdiaSuggestions(clean, 10);
    var localPayload = {
      input: clean,
      output: local.suggestions[0] || '',
      suggestions: local.suggestions,
      source: local.source,
      poweredBy: 'Odia Bhasa App',
      appUrl: 'https://imsbg.github.io/odiabhasa/',
    };
    state.apiResponse = localPayload;
    renderApiPage();

    if (typeof fetch === 'function') {
      fetch(buildApiEndpointPath(clean))
        .then(function (res) {
          var ctype = res.headers.get('content-type') || '';
          if (res.ok && ctype.includes('application/json')) {
            return res.json();
          }
          return null;
        })
        .then(function (json) {
          if (json && Array.isArray(json.suggestions)) {
            state.apiResponse = json;
            renderApiPage();
          }
        })
        .catch(function () {});
    }
  }

  function renderApiPage() {
    var apiView = $('api-view');
    if (!apiView) return;
    var t = getStrings();
    $('api-back-btn').textContent = '← ' + t.backToStudioBtn;
    $('api-lang-or-btn').textContent = t.langOdiaBtn;
    $('api-lang-en-btn').textContent = t.langEnglishBtn;
    $('api-lang-or-btn').className =
      'seg-btn font-odia' + (state.uiLang === 'or' ? ' active-white' : '');
    $('api-lang-en-btn').className =
      'seg-btn font-odia' + (state.uiLang === 'en' ? ' active-white' : '');

    $('api-page-title').textContent = t.apiPageTitle;
    $('api-page-subtitle').textContent = t.apiPageSubtitle;
    $('api-tester-title').textContent = t.apiTesterTitle;
    $('api-test-submit').textContent = t.apiTesterBtn;
    $('api-endpoints-title').textContent = t.apiEndpointsTitle;
    $('api-dataset-title').textContent = t.apiDatasetTitle;
    $('api-dataset-desc').textContent = t.apiDatasetDesc;
    $('api-dataset-link').textContent = t.apiDatasetDownloadBtn + ' ↗';
    $('api-examples-title').textContent = t.apiExamplesTitle;
    $('api-powered-tagline').textContent = t.odiaBhasaTagline;
    $('api-visit-website-btn').textContent = t.apiVisitWebsiteBtn + ' ↗';

    var testInput = $('api-test-input');
    if (testInput && testInput.value !== state.apiTestWord) {
      testInput.value = state.apiTestWord;
    }

    if (!state.apiResponse) {
      var initLocal = getLocalOdiaSuggestions(state.apiTestWord || 'namaskara', 5);
      state.apiResponse = {
        input: state.apiTestWord || 'namaskara',
        output: initLocal.suggestions[0] || '',
        suggestions: initLocal.suggestions,
        source: initLocal.source,
        poweredBy: 'Odia Bhasa App',
        appUrl: 'https://imsbg.github.io/odiabhasa/',
      };
    }

    $('api-request-url').textContent =
      'GET https://odiabhasa.cv' + buildApiEndpointPath(state.apiTestWord);
    $('api-json-preview').textContent = JSON.stringify(state.apiResponse, null, 2);
    $('api-copy-json-btn').textContent =
      state.apiCopiedId === 'json-out' ? t.copiedBtn : t.shortCopyBtn;

    var samplesWrap = $('api-sample-chips');
    samplesWrap.innerHTML = '';
    API_SAMPLE_WORDS.forEach(function (sample) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'api-sample-chip font-mono-tabular' +
        (state.apiTestWord === sample ? ' active' : '');
      btn.textContent = sample;
      btn.addEventListener('click', function () {
        runApiTest(sample);
      });
      samplesWrap.appendChild(btn);
    });

    var codeTabs = $('api-code-tabs');
    codeTabs.innerHTML = '';
    API_CODE_EXAMPLES.forEach(function (ex) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      var isAct = state.apiCodeTab === ex.id;
      btn.setAttribute('aria-selected', String(isAct));
      btn.className = 'cat-tab' + (isAct ? ' active' : '');
      btn.textContent = ex.label;
      btn.addEventListener('click', function () {
        state.apiCodeTab = ex.id;
        renderApiPage();
      });
      codeTabs.appendChild(btn);
    });

    var activeEx =
      API_CODE_EXAMPLES.find(function (ex) {
        return ex.id === state.apiCodeTab;
      }) || API_CODE_EXAMPLES[0];
    $('api-code-preview').textContent = activeEx.code;
    $('api-copy-code-btn').textContent =
      state.apiCopiedId === 'code-' + activeEx.id ? t.copiedBtn : t.shortCopyBtn;
  }

  function renderAllText() {
    var t = getStrings();
    $('brand-short').textContent = t.brandShort;
    $('brand-full').textContent = t.brandName;
    $('nav-studio').textContent = t.navEditor;
    $('nav-keymap').textContent = t.navKeymap;
    if ($('nav-api')) $('nav-api').textContent = t.navApi;
    $('nav-barnabodha').textContent = t.navBarnabodha;
    $('nav-history').textContent = t.navHistory;
    $('nav-templates').textContent = t.navTemplates;
    $('mobile-tab-studio').textContent = t.navEditor;
    $('mobile-tab-keymap').textContent = t.navKeymap;
    if ($('mobile-tab-api')) $('mobile-tab-api').textContent = t.navApi;

    var ghBtn = $('desktop-github-link');
    if (ghBtn) {
      ghBtn.setAttribute('aria-label', t.githubAriaLabel);
      ghBtn.setAttribute('title', t.githubAriaLabel);
    }

    $('top-download-label').textContent = t.topAppDownloadBtn;
    $('theme-icon-wrap').textContent = state.isDark ? '☀' : '☾';
    $('theme-label').textContent = state.isDark ? t.lightModeBtn : t.darkModeBtn;
    $('theme-toggle-btn').setAttribute(
      'aria-label',
      state.isDark ? t.lightModeBtn : t.darkModeBtn
    );

    $('hero-kickers').textContent = t.kicker1 + ' · ' + t.kicker2 + ' · ' + t.kicker3;
    $('hero-title').textContent = t.heroTitle;
    $('hero-subtitle').textContent = t.heroSubtitle;

    $('lang-or-btn').textContent = t.langOdiaBtn;
    $('lang-en-btn').textContent = t.langEnglishBtn;
    $('lang-or-btn').className =
      'seg-btn font-odia' + (state.uiLang === 'or' ? ' active-white' : '');
    $('lang-en-btn').className =
      'seg-btn font-odia' + (state.uiLang === 'en' ? ' active-white' : '');

    $('engine-default-btn').textContent = t.engineDefault;
    $('engine-hybrid-btn').textContent = t.engineHybrid;
    $('engine-both-btn').textContent = t.engineBoth;
    $('engine-default-btn').setAttribute('aria-pressed', String(state.engineMode === 'default'));
    $('engine-hybrid-btn').setAttribute('aria-pressed', String(state.engineMode === 'hybrid'));
    $('engine-both-btn').setAttribute('aria-pressed', String(state.engineMode === 'both'));
    $('engine-default-btn').className =
      'seg-btn font-odia' + (state.engineMode === 'default' ? ' active-accent' : '');
    $('engine-hybrid-btn').className =
      'seg-btn font-odia' + (state.engineMode === 'hybrid' ? ' active-accent' : '');
    $('engine-both-btn').className =
      'seg-btn font-odia' + (state.engineMode === 'both' ? ' active-accent' : '');

    $('mode-odia-btn').textContent = t.typingModeOdia;
    $('mode-english-btn').textContent = t.typingModeEnglish;
    $('mode-odia-btn').className =
      'seg-btn font-odia' + (state.typingMode === 'odia' ? ' active-accent' : '');
    $('mode-english-btn').className =
      'seg-btn font-odia' + (state.typingMode === 'english' ? ' active-accent' : '');

    $('font-normal-btn').textContent = t.fontNormal;
    $('font-large-btn').textContent = t.fontLarge;
    $('font-xlarge-btn').textContent = t.fontXLarge;
    $('font-normal-btn').className =
      'seg-btn font-odia' + (state.fontSize === 'normal' ? ' active-white' : '');
    $('font-large-btn').className =
      'seg-btn font-odia' + (state.fontSize === 'large' ? ' active-white' : '');
    $('font-xlarge-btn').className =
      'seg-btn font-odia' + (state.fontSize === 'xlarge' ? ' active-white' : '');

    $('undo-label').textContent = t.undoBtn;
    $('redo-label').textContent = t.redoBtn;
    $('clear-label').textContent = t.clearBtn;
    $('download-txt-label').textContent = t.downloadBtn;
    $('copy-text-label').textContent = state.copiedTextFlag ? t.copiedBtn : t.copyBtn;

    var ta = $('odia-editor-textarea');
    ta.placeholder = t.placeholder;
    $('textarea-sr-label').textContent = t.placeholder;
    $('suggestion-hint').textContent = t.suggestionHint;

    $('barnabodha-title').textContent = t.barnabodhaTitle;
    $('barnabodha-subtitle').textContent = t.barnabodhaSubtitle;
    $('show-classical-label').textContent = t.showDeprecated;
    $('util-halant-btn').textContent = t.halantBtn;
    $('util-danda-btn').textContent = t.purnaachedaBtn;
    $('util-space-btn').textContent = t.spaceBtn;

    $('history-title').textContent = t.historyTitle;
    $('history-subtitle').textContent = t.historySubtitle;
    $('clear-history-btn').textContent = t.clearHistoryBtn;
    $('templates-title').textContent = t.templatesTitle;
    $('templates-subtitle').textContent = t.templatesSubtitle;
    $('saved-notes-title').textContent = t.savedNotesTitle;
    $('saved-notes-subtitle').textContent = t.savedNotesSubtitle;
    $('save-draft-btn').textContent = t.saveDraftBtn;

    $('powered-by-badge').textContent = t.poweredByBadge;
    $('odia-bhasa-app-name').textContent = t.odiaBhasaAppName;
    $('odia-bhasa-tagline').textContent = t.odiaBhasaTagline;
    $('play-store-btn').textContent = t.playStoreBtn + ' ↗';
    $('creator-mission-title').textContent = t.creatorMissionTitle;
    $('creator-mission-text').textContent = t.creatorMissionText;

    $('guide-section-title').textContent = t.guideSectionTitle;
    $('open-keymap-from-guide-btn').textContent = t.keymapOpenGuideBtn;
    $('guide-1-title').textContent = t.guide1Title;
    $('guide-1-body').textContent = t.guide1Body;
    $('guide-2-title').textContent = t.guide2Title;
    $('guide-2-body').textContent = t.guide2Body;
    $('guide-3-title').textContent = t.guide3Title;
    $('guide-3-body').textContent = t.guide3Body;

    $('footer-left-text').textContent = t.footerLeft;
    $('footer-right-text').textContent = t.footerRight;
    $('share-website-btn').textContent = state.shareCopiedFlag
      ? '✓ ' + t.shareCopiedBtn
      : t.shareBtn;

    $('sticky-app-name').textContent = t.odiaBhasaAppName;
    $('sticky-app-tagline').textContent = t.odiaBhasaTagline;
    $('sticky-download-btn').textContent = t.stickyDownloadBtn;

    syncEditorUI();
    renderBarnabodha();
    renderHistoryAndNotes();
    renderPageVisibility();
  }

  function wireEvents() {
    $('brand-link').addEventListener('click', function (e) {
      e.preventDefault();
      navigateToPage('studio');
    });

    $('nav-studio').addEventListener('click', function (e) {
      e.preventDefault();
      navigateToPage('studio');
    });
    $('nav-keymap').addEventListener('click', function (e) {
      e.preventDefault();
      navigateToPage('keymap');
    });
    if ($('nav-api')) {
      $('nav-api').addEventListener('click', function (e) {
        e.preventDefault();
        navigateToPage('api');
      });
    }
    $('nav-barnabodha').addEventListener('click', function (e) {
      e.preventDefault();
      navigateToPage('studio', 'barnabodha-explorer');
    });
    $('nav-history').addEventListener('click', function (e) {
      e.preventDefault();
      navigateToPage('studio', 'typing-history');
    });
    $('nav-templates').addEventListener('click', function (e) {
      e.preventDefault();
      navigateToPage('studio', 'phrases-and-snippets');
    });

    $('mobile-tab-studio').addEventListener('click', function () {
      navigateToPage('studio');
    });
    $('mobile-tab-keymap').addEventListener('click', function () {
      navigateToPage('keymap');
    });
    if ($('mobile-tab-api')) {
      $('mobile-tab-api').addEventListener('click', function () {
        navigateToPage('api');
      });
    }
    $('open-keymap-from-guide-btn').addEventListener('click', function () {
      navigateToPage('keymap');
    });
    $('keymap-back-btn').addEventListener('click', function () {
      navigateToPage('studio');
    });
    if ($('api-back-btn')) {
      $('api-back-btn').addEventListener('click', function () {
        navigateToPage('studio');
      });
    }

    window.addEventListener('hashchange', function () {
      state.activePage =
        window.location.hash === '#typing-chart'
          ? 'keymap'
          : window.location.hash === '#api'
          ? 'api'
          : 'studio';
      renderPageVisibility();
    });

    $('theme-toggle-btn').addEventListener('click', function () {
      state.isDark = !state.isDark;
      applyTheme();
      renderAllText();
    });

    function setLang(lang) {
      state.uiLang = lang;
      saveStorage(STORAGE_UILANG_KEY, lang);
      renderAllText();
    }
    $('lang-or-btn').addEventListener('click', function () {
      setLang('or');
    });
    $('lang-en-btn').addEventListener('click', function () {
      setLang('en');
    });
    $('keymap-lang-or-btn').addEventListener('click', function () {
      setLang('or');
    });
    $('keymap-lang-en-btn').addEventListener('click', function () {
      setLang('en');
    });
    if ($('api-lang-or-btn')) {
      $('api-lang-or-btn').addEventListener('click', function () {
        setLang('or');
      });
    }
    if ($('api-lang-en-btn')) {
      $('api-lang-en-btn').addEventListener('click', function () {
        setLang('en');
      });
    }
    if ($('api-test-form')) {
      $('api-test-form').addEventListener('submit', function (e) {
        e.preventDefault();
        runApiTest($('api-test-input').value);
      });
    }
    if ($('api-test-input')) {
      $('api-test-input').addEventListener('input', function (e) {
        state.apiTestWord = e.target.value;
      });
    }
    if ($('api-copy-json-btn')) {
      $('api-copy-json-btn').addEventListener('click', function () {
        copyToClipboard($('api-json-preview').textContent || '');
        state.apiCopiedId = 'json-out';
        renderApiPage();
        setTimeout(function () {
          state.apiCopiedId = null;
          renderApiPage();
        }, 1600);
      });
    }
    if ($('api-copy-code-btn')) {
      $('api-copy-code-btn').addEventListener('click', function () {
        copyToClipboard($('api-code-preview').textContent || '');
        state.apiCopiedId = 'code-' + state.apiCodeTab;
        renderApiPage();
        setTimeout(function () {
          state.apiCopiedId = null;
          renderApiPage();
        }, 1600);
      });
    }

    function setEngine(mode) {
      state.engineMode = mode;
      saveStorage(STORAGE_ENGINE_KEY, mode);
      renderAllText();
      computeSuggestions();
    }
    $('engine-default-btn').addEventListener('click', function () {
      setEngine('default');
    });
    $('engine-hybrid-btn').addEventListener('click', function () {
      setEngine('hybrid');
    });
    $('engine-both-btn').addEventListener('click', function () {
      setEngine('both');
    });

    $('mode-odia-btn').addEventListener('click', function () {
      state.typingMode = 'odia';
      renderAllText();
      computeSuggestions();
    });
    $('mode-english-btn').addEventListener('click', function () {
      state.typingMode = 'english';
      renderAllText();
      computeSuggestions();
    });

    $('font-normal-btn').addEventListener('click', function () {
      state.fontSize = 'normal';
      renderAllText();
    });
    $('font-large-btn').addEventListener('click', function () {
      state.fontSize = 'large';
      renderAllText();
    });
    $('font-xlarge-btn').addEventListener('click', function () {
      state.fontSize = 'xlarge';
      renderAllText();
    });

    $('undo-btn').addEventListener('click', handleUndo);
    $('redo-btn').addEventListener('click', handleRedo);

    $('clear-btn').addEventListener('click', function () {
      if (!state.text) return;
      if (state.text.trim()) logWrittenHistory(state.text.trim());
      pushUndo(state.text, state.cursorPos);
      state.text = '';
      state.cursorPos = 0;
      state.activeMatch = null;
      state.suggestions = [];
      saveStorage(STORAGE_TEXT_KEY, '');
      syncEditorUI();
      renderHistoryAndNotes();
      focusEditorAt(0);
    });

    $('download-txt-btn').addEventListener('click', function () {
      if (!state.text.trim()) return;
      logWrittenHistory(state.text.trim());
      var blob = new Blob([state.text], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'odia-bhasa-writing.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    $('copy-text-btn').addEventListener('click', function () {
      if (!state.text) return;
      if (state.text.trim()) logWrittenHistory(state.text.trim());
      copyToClipboard(state.text);
      state.copiedTextFlag = true;
      renderAllText();
      setTimeout(function () {
        state.copiedTextFlag = false;
        renderAllText();
      }, 2000);
    });

    function saveDraftToNotes() {
      var trimmed = state.text.trim();
      if (!trimmed) return;
      logWrittenHistory(trimmed);
      state.snippets.unshift({
        id: 'snippet-' + Date.now(),
        text: trimmed,
        createdAt: getNumericTimestamp(),
      });
      saveStorage(STORAGE_SNIPPETS_KEY, JSON.stringify(state.snippets));
      renderHistoryAndNotes();
    }

    $('save-draft-btn').addEventListener('click', saveDraftToNotes);
    $('inline-save-note-btn').addEventListener('click', saveDraftToNotes);

    $('clear-history-btn').addEventListener('click', function () {
      state.typingHistory = [];
      saveStorage(STORAGE_HISTORY_KEY, '[]');
      renderHistoryAndNotes();
    });

    $('show-classical-checkbox').addEventListener('change', function (e) {
      state.showDeprecated = Boolean(e.target.checked);
      renderBarnabodha();
    });

    $('util-halant-btn').addEventListener('click', function () {
      insertAtCursor('୍', false);
    });
    $('util-danda-btn').addEventListener('click', function () {
      insertAtCursor(' । ', false);
    });
    $('util-space-btn').addEventListener('click', function () {
      insertAtCursor(' ', false);
    });
    $('util-enter-btn').addEventListener('click', function () {
      insertAtCursor('\n', false);
    });
    $('util-backspace-btn').addEventListener('click', function () {
      if (!state.text) return;
      var ta = $('odia-editor-textarea');
      var start = ta ? ta.selectionStart : state.text.length;
      var end = ta ? ta.selectionEnd : state.text.length;
      pushUndo(state.text, start);
      if (start !== end) {
        state.text = state.text.slice(0, start) + state.text.slice(end);
        state.cursorPos = start;
      } else if (start > 0) {
        var chars = Array.from(state.text.slice(0, start));
        chars.pop();
        var before = chars.join('');
        state.text = before + state.text.slice(end);
        state.cursorPos = before.length;
      }
      saveStorage(STORAGE_TEXT_KEY, state.text);
      syncEditorUI();
      computeSuggestions();
      focusEditorAt(state.cursorPos);
    });

    $('keymap-search-input').addEventListener('input', function (e) {
      state.keymapSearch = e.target.value;
      renderKeymapPage();
    });

    $('share-website-btn').addEventListener('click', function () {
      var t = getStrings();
      var shareUrl =
        window.location &&
        window.location.origin &&
        window.location.origin !== 'null' &&
        !window.location.origin.includes('localhost')
          ? window.location.href
          : 'https://imsbg.github.io/Odia-Typing-Tool/';

      if (navigator && typeof navigator.share === 'function') {
        navigator
          .share({
            title: t.brandName,
            text: t.odiaBhasaTagline,
            url: shareUrl,
          })
          .catch(function () {});
        return;
      }
      copyToClipboard(shareUrl);
      state.shareCopiedFlag = true;
      renderAllText();
      setTimeout(function () {
        state.shareCopiedFlag = false;
        renderAllText();
      }, 2500);
    });

    // Image fallback to Odia "ଓ" badge
    ['powered-app-icon', 'kids-app-icon', 'sticky-app-icon', 'api-app-icon'].forEach(function (imgId) {
      var img = $(imgId);
      if (!img) return;
      img.addEventListener('error', function () {
        var badge = document.createElement('div');
        badge.className = 'brand-emblem font-odia';
        badge.textContent = 'ଓ';
        if (imgId !== 'sticky-app-icon') {
          badge.style.width = '64px';
          badge.style.height = '64px';
          badge.style.fontSize = '1.8rem';
        }
        img.replaceWith(badge);
      });
    });

    // Editor Keydown & Input (Desktop + Mobile IME)
    var ta = $('odia-editor-textarea');
    ta.addEventListener('keydown', function (e) {
      var keyLower = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && keyLower === 'm') {
        e.preventDefault();
        state.typingMode = state.typingMode === 'odia' ? 'english' : 'odia';
        renderAllText();
        computeSuggestions();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && keyLower === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (
        ((e.ctrlKey || e.metaKey) && e.shiftKey && keyLower === 'z') ||
        ((e.ctrlKey || e.metaKey) && !e.shiftKey && keyLower === 'y')
      ) {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (state.typingMode !== 'odia') return;

      if (e.key === '.') {
        if (
          state.activeMatch &&
          state.suggestions.length > 0 &&
          state.activeMatch.word !== '.' &&
          !/^\d+$/.test(state.activeMatch.word)
        ) {
          e.preventDefault();
          acceptSuggestion(state.selectedIndex, '.');
          computeSuggestions();
        }
        return;
      }

      if (!state.activeMatch || state.suggestions.length === 0) return;

      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        acceptSuggestion(state.selectedIndex, ' ');
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        state.selectedIndex = (state.selectedIndex + 1) % state.suggestions.length;
        renderSuggestionDock();
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        state.selectedIndex =
          (state.selectedIndex - 1 + state.suggestions.length) % state.suggestions.length;
        renderSuggestionDock();
        return;
      }
      if (['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].includes(e.key)) {
        var idx = e.key === '0' ? 9 : Number(e.key) - 1;
        if (state.suggestions[idx]) {
          e.preventDefault();
          acceptSuggestion(idx, state.suggestions[idx] === '.' ? '' : ' ');
          return;
        }
      }
      if ([',', '?', '!'].includes(e.key)) {
        e.preventDefault();
        acceptSuggestion(state.selectedIndex, e.key + ' ');
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        state.dismissedMatchKey =
          state.activeMatch.startIndex + ':' + state.activeMatch.word;
        state.activeMatch = null;
        state.suggestions = [];
        renderSuggestionDock();
      }
    });

    ta.addEventListener('input', function (e) {
      var newVal = e.target.value;
      var newCaret = typeof e.target.selectionStart === 'number' ? e.target.selectionStart : newVal.length;
      var isSimpleDeletion =
        newVal.length < state.text.length &&
        state.text.startsWith(newVal.slice(0, newCaret)) &&
        state.text.endsWith(newVal.slice(newCaret));

      if (
        state.typingMode === 'odia' &&
        newCaret > 0 &&
        newVal !== state.text &&
        !isSimpleDeletion
      ) {
        var insertedChar = newVal[newCaret - 1];
        if (insertedChar === '.') {
          var matchBeforeDot = extractActiveRomanWord(newVal, newCaret - 1);
          if (
            matchBeforeDot &&
            matchBeforeDot.endIndex === newCaret - 1 &&
            !/^\d+$/.test(matchBeforeDot.word) &&
            state.dismissedMatchKey !== matchBeforeDot.startIndex + ':' + matchBeforeDot.word
          ) {
            var chosenDot =
              state.activeMatch &&
              state.activeMatch.word.toLowerCase() === matchBeforeDot.word.toLowerCase() &&
              state.suggestions[state.selectedIndex]
                ? state.suggestions[state.selectedIndex]
                : getLocalOdiaSuggestions(matchBeforeDot.word, 1).suggestions[0];
            if (chosenDot) {
              pushUndo(state.text, state.cursorPos);
              var beforeDot = newVal.slice(0, matchBeforeDot.startIndex);
              var afterDot = newVal.slice(newCaret);
              var repDot = chosenDot + '.';
              state.text = beforeDot + repDot + afterDot;
              state.cursorPos = beforeDot.length + repDot.length;
              state.activeMatch = null;
              state.suggestions = [];
              state.selectedIndex = 0;
              saveStorage(STORAGE_TEXT_KEY, state.text);
              logWrittenHistory(chosenDot);
              syncEditorUI();
              renderHistoryAndNotes();
              computeSuggestions();
              focusEditorAt(state.cursorPos);
              return;
            }
          }
          pushUndo(state.text, state.cursorPos);
          state.text = newVal;
          state.cursorPos = newCaret;
          saveStorage(STORAGE_TEXT_KEY, state.text);
          syncEditorUI();
          computeSuggestions();
          return;
        }

        if ([' ', '\n', ',', '?', '!'].includes(insertedChar)) {
          var matchBeforeSpace = extractActiveRomanWord(newVal, newCaret - 1);
          if (
            matchBeforeSpace &&
            matchBeforeSpace.endIndex === newCaret - 1 &&
            state.dismissedMatchKey !== matchBeforeSpace.startIndex + ':' + matchBeforeSpace.word
          ) {
            var chosen =
              state.activeMatch &&
              state.activeMatch.word.toLowerCase() === matchBeforeSpace.word.toLowerCase() &&
              state.suggestions[state.selectedIndex]
                ? state.suggestions[state.selectedIndex]
                : getLocalOdiaSuggestions(matchBeforeSpace.word, 1).suggestions[0];
            if (chosen) {
              pushUndo(state.text, state.cursorPos);
              var before = newVal.slice(0, matchBeforeSpace.startIndex);
              var after = newVal.slice(newCaret);
              var trailing =
                insertedChar === ' '
                  ? ' '
                  : insertedChar === '\n'
                  ? '\n'
                  : insertedChar + ' ';
              var rep = chosen + trailing;
              state.text = before + rep + after;
              state.cursorPos = before.length + rep.length;
              state.activeMatch = null;
              state.suggestions = [];
              state.selectedIndex = 0;
              saveStorage(STORAGE_TEXT_KEY, state.text);
              logWrittenHistory(chosen);
              syncEditorUI();
              renderHistoryAndNotes();
              focusEditorAt(state.cursorPos);
              return;
            }
          }
        }
      }

      pushUndo(state.text, state.cursorPos);
      state.text = newVal;
      state.cursorPos = newCaret;
      saveStorage(STORAGE_TEXT_KEY, state.text);
      syncEditorUI();
      computeSuggestions();
    });

    ta.addEventListener('click', function () {
      state.cursorPos = ta.selectionStart || 0;
      computeSuggestions();
    });
    ta.addEventListener('keyup', function () {
      state.cursorPos = ta.selectionStart || 0;
      computeSuggestions();
    });
  }

  function bootApp() {
    applyTheme();
    renderAllText();
    wireEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootApp);
  } else {
    bootApp();
  }
})();
