import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  getLocalOdiaSuggestions,
  fetchOdiaSuggestionsByMode,
  extractActiveRomanWord,
  applySuggestionToText,
} from './utils/odiaTransliterator.js';
import { UI_STRINGS, toOdiaNumerals } from './data/odiaScriptData.js';
import { BarnabodhaExplorer } from './components/BarnabodhaExplorer.jsx';
import { SavedSnippetsPanel } from './components/SavedSnippetsPanel.jsx';
import { TypingKeymapPage } from './components/TypingKeymapPage.jsx';
import { ApiDocsPage } from './components/ApiDocsPage.jsx';
import {
  Copy,
  Check,
  Download,
  Trash2,
  Sun,
  Moon,
  RotateCcw,
  RotateCw,
  BookmarkPlus,
  Globe,
  Cpu,
  HelpCircle,
  ExternalLink,
  HeartHandshake,
  Smartphone,
  Share2,
  Keyboard,
  Home,
  Code2,
} from 'lucide-react';

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=in.sandeep.odiabhasa';
const APP_ICON_URL = 'https://imsbg.github.io/odiabhasa/images/app.png';
const GITHUB_REPO_URL = 'https://github.com/imsbg/Odia-Typing-Tool';

const STORAGE_TEXT_KEY = 'odia_typing_draft_v3';
const STORAGE_SNIPPETS_KEY = 'odia_typing_snippets_v3';
const STORAGE_HISTORY_KEY = 'odia_typing_history_v3';
const STORAGE_THEME_KEY = 'odia_typing_theme_v3';
const STORAGE_ENGINE_KEY = 'odia_typing_engine_v4';
const STORAGE_UILANG_KEY = 'odia_typing_uilang_v3';

function getNumericTimestamp() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Bilingual UI Language ('or' for 100% pure Odia UI, 'en' for English UI)
  const [uiLang, setUiLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_UILANG_KEY);
      if (saved === 'en' || saved === 'or') return saved;
    } catch {
      // ignore
    }
    return 'or';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UILANG_KEY, uiLang);
    } catch {
      // ignore
    }
  }, [uiLang]);

  // Transliteration Engine Mode: 'both' (default), 'default', 'hybrid'
  const [engineMode, setEngineMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ENGINE_KEY);
      if (saved === 'default' || saved === 'hybrid' || saved === 'both') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'both';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ENGINE_KEY, engineMode);
    } catch {
      // ignore
    }
  }, [engineMode]);

  // Editor state
  const [text, setText] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_TEXT_KEY) || '';
    } catch {
      return '';
    }
  });
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [cursorPos, setCursorPos] = useState(0);
  const [typingMode, setTypingMode] = useState('odia');
  const [fontSize, setFontSize] = useState('large');
  const [copied, setCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [dismissedMatchKey, setDismissedMatchKey] = useState(null);
  const [appIconFailed, setAppIconFailed] = useState(false);

  // Predictive suggestion state
  const [activeMatch, setActiveMatch] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // User Typing History state
  const [typingHistory, setTypingHistory] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [
      { id: 'hist-1', odia: 'ନମସ୍କାର', time: '10:00' },
      { id: 'hist-2', odia: 'ଓଡ଼ିଶା', time: '10:01' },
      { id: 'hist-3', odia: 'ଆଜ୍ଞା', time: '10:02' },
    ];
  });

  // Saved snippets state
  const [snippets, setSnippets] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SNIPPETS_KEY);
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
  });

  const textareaRef = useRef(null);
  const t = UI_STRINGS[uiLang] || UI_STRINGS.or;

  const isUnknownPath = (pathname) => {
    if (!pathname) return false;
    return !['/', '/index.html', '/docs', '/docs/', '/docs/index.html'].includes(pathname);
  };

  const [activePage, setActivePage] = useState(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#404' || isUnknownPath(window.location.pathname)) {
        return '404';
      }
      if (window.location.hash === '#typing-chart') {
        return 'keymap';
      }
      if (window.location.hash === '#api') {
        return 'api';
      }
    }
    return 'studio';
  });

  useEffect(() => {
    const syncRoute = () => {
      if (window.location.hash === '#404' || isUnknownPath(window.location.pathname)) {
        setActivePage('404');
      } else if (window.location.hash === '#typing-chart') {
        setActivePage('keymap');
      } else if (window.location.hash === '#api') {
        setActivePage('api');
      } else {
        setActivePage('studio');
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TEXT_KEY, text);
    } catch {
      // ignore
    }
  }, [text]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(typingHistory));
    } catch {
      // ignore
    }
  }, [typingHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SNIPPETS_KEY, JSON.stringify(snippets));
    } catch {
      // ignore
    }
  }, [snippets]);

  const logWrittenHistory = useCallback((odiaText) => {
    const cleaned = (odiaText || '').trim();
    if (!cleaned) return;
    const timestamp = getNumericTimestamp();
    setTypingHistory((prev) => {
      const filtered = prev.filter((item) => item.odia !== cleaned);
      return [
        {
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          odia: cleaned,
          time: timestamp,
        },
        ...filtered,
      ].slice(0, 24);
    });
  }, []);

  // Recompute suggestions whenever text, cursorPos, typingMode, or engineMode changes
  useEffect(() => {
    if (typingMode !== 'odia') {
      setActiveMatch(null);
      setSuggestions([]);
      return;
    }

    const match = extractActiveRomanWord(text, cursorPos);
    if (!match) {
      setActiveMatch(null);
      setSuggestions([]);
      setDismissedMatchKey(null);
      return;
    }

    const matchKey = `${match.startIndex}:${match.word}`;
    if (dismissedMatchKey === matchKey) {
      setActiveMatch(null);
      setSuggestions([]);
      return;
    }

    setActiveMatch(match);

    // 1. Instant synchronous local suggestions (up to 10 maximum possibilities)
    const localRes = getLocalOdiaSuggestions(match.word, 10);
    setSuggestions(localRes.suggestions);
    setSelectedIndex(0);

    if (engineMode === 'default') {
      return;
    }

    // 2. For 'both' or 'hybrid', query remote suggestion endpoint with fallback
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const modeRes = await fetchOdiaSuggestionsByMode(
        match.word,
        engineMode,
        controller.signal,
        10
      );
      if (!controller.signal.aborted && modeRes.suggestions.length > 0) {
        setSuggestions(modeRes.suggestions);
      }
    }, 50);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, cursorPos, typingMode, engineMode, dismissedMatchKey]);

  const pushUndo = useCallback((prevText, prevCursor = prevText.length) => {
    setUndoStack((prev) => [...prev.slice(-49), { text: prevText, cursorPos: prevCursor }]);
    setRedoStack([]);
  }, []);

  const focusEditorAt = useCallback((pos) => {
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(pos, pos);
      }
    });
  }, []);

  const acceptSuggestion = useCallback(
    (index, trailingChar = ' ') => {
      if (!activeMatch || !suggestions[index]) return false;

      const chosen = suggestions[index];
      const effectiveTrailing =
        chosen === '.' && trailingChar === ' ' ? '' : trailingChar;
      pushUndo(text, cursorPos);
      const { newText, newCursorPos } = applySuggestionToText(
        text,
        activeMatch,
        chosen,
        effectiveTrailing
      );

      if (chosen === '.' && effectiveTrailing === '') {
        setDismissedMatchKey(`${activeMatch.startIndex}:.`);
      }

      setText(newText);
      setCursorPos(newCursorPos);
      setActiveMatch(null);
      setSuggestions([]);
      setSelectedIndex(0);
      if (chosen !== '.') {
        logWrittenHistory(chosen);
      }
      focusEditorAt(newCursorPos);

      return true;
    },
    [activeMatch, suggestions, text, cursorPos, pushUndo, logWrittenHistory, focusEditorAt]
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev.slice(-49), { text, cursorPos }]);
    setText(previous.text);
    setCursorPos(previous.cursorPos);
    focusEditorAt(previous.cursorPos);
  }, [undoStack, text, cursorPos, focusEditorAt]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev.slice(-49), { text, cursorPos }]);
    setText(next.text);
    setCursorPos(next.cursorPos);
    focusEditorAt(next.cursorPos);
  }, [redoStack, text, cursorPos, focusEditorAt]);

  const handleInsertAtCursor = useCallback(
    (snippetText, addSpace = false) => {
      const el = textareaRef.current;
      const start = el ? el.selectionStart ?? text.length : text.length;
      const end = el ? el.selectionEnd ?? text.length : text.length;
      pushUndo(text, start);
      const suffix = addSpace ? ' ' : '';
      const updated = `${text.slice(0, start)}${snippetText}${suffix}${text.slice(end)}`;
      const nextPos = start + snippetText.length + suffix.length;

      setText(updated);
      setCursorPos(nextPos);
      if (snippetText && snippetText.trim().length > 1) {
        logWrittenHistory(snippetText.trim());
      }
      focusEditorAt(nextPos);
    },
    [text, pushUndo, logWrittenHistory, focusEditorAt]
  );

  const navigateToPage = useCallback((page, sectionId = '') => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const basePath = isUnknownPath(window.location.pathname) ? '/' : window.location.pathname;
      const targetHash =
        page === 'keymap'
          ? '#typing-chart'
          : page === 'api'
          ? '#api'
          : page === '404'
          ? '#404'
          : sectionId
          ? `#${sectionId}`
          : '#studio-workspace';
      if (window.location.pathname !== basePath || window.location.hash !== targetHash) {
        window.history.pushState(null, '', `${basePath}${targetHash}`);
      }
    }
    requestAnimationFrame(() => {
      if (page === 'keymap' || page === 'api' || !sectionId) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  }, []);

  const handleTryFromKeymap = useCallback(
    (snippetText) => {
      setActivePage('studio');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '#studio-workspace');
      }
      requestAnimationFrame(() => {
        handleInsertAtCursor(snippetText, true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    },
    [handleInsertAtCursor]
  );

  const handleKeyDown = (e) => {
    const keyLower = e.key.toLowerCase();

    if ((e.ctrlKey || e.metaKey) && keyLower === 'm') {
      e.preventDefault();
      setTypingMode((prev) => (prev === 'odia' ? 'english' : 'odia'));
      return;
    }

    // Undo (Ctrl+Z / Cmd+Z) and Redo (Ctrl+Shift+Z / Cmd+Shift+Z / Ctrl+Y)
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

    if (typingMode !== 'odia') {
      return;
    }

    // Handle "." -> commit active Roman word followed by ".", or show ['।', '.'] choices
    if (e.key === '.') {
      if (
        activeMatch &&
        suggestions.length > 0 &&
        activeMatch.word !== '.' &&
        !/^\d+$/.test(activeMatch.word)
      ) {
        e.preventDefault();
        acceptSuggestion(selectedIndex, '.');
      }
      return;
    }

    if (!activeMatch || suggestions.length === 0) {
      return;
    }

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      acceptSuggestion(selectedIndex, ' ');
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % suggestions.length);
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
      return;
    }

    if (['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].includes(e.key)) {
      const idx = e.key === '0' ? 9 : Number(e.key) - 1;
      if (suggestions[idx]) {
        e.preventDefault();
        acceptSuggestion(idx, ' ');
        return;
      }
    }

    if ([',', '?', '!'].includes(e.key)) {
      e.preventDefault();
      acceptSuggestion(selectedIndex, `${e.key} `);
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setDismissedMatchKey(`${activeMatch.startIndex}:${activeMatch.word}`);
      setActiveMatch(null);
      setSuggestions([]);
    }
  };

  /**
   * Handles both desktop typing and mobile virtual keyboard events (Android Gboard / iOS)
   * where keydown sends 'Unidentified' and space / '.' arrives inside onChange.
   */
  const handleTextChange = (e) => {
    const newVal = e.target.value;
    const newCaret = e.target.selectionStart ?? newVal.length;
    const isSimpleDeletion =
      newVal.length < text.length &&
      text.startsWith(newVal.slice(0, newCaret)) &&
      text.endsWith(newVal.slice(newCaret));

    if (typingMode === 'odia' && newCaret > 0 && newVal !== text && !isSimpleDeletion) {
      const insertedChar = newVal[newCaret - 1];

      // 1. Handle "." on virtual keyboards -> commit preceding Roman word + ".", leaving "." active for ['।', '.'] choices
      if (insertedChar === '.') {
        const matchBeforeDot = extractActiveRomanWord(newVal, newCaret - 1);
        if (
          matchBeforeDot &&
          matchBeforeDot.endIndex === newCaret - 1 &&
          !/^\d+$/.test(matchBeforeDot.word) &&
          dismissedMatchKey !== `${matchBeforeDot.startIndex}:${matchBeforeDot.word}`
        ) {
          const chosen =
            activeMatch &&
            activeMatch.word.toLowerCase() === matchBeforeDot.word.toLowerCase() &&
            suggestions[selectedIndex]
              ? suggestions[selectedIndex]
              : getLocalOdiaSuggestions(matchBeforeDot.word, 1).suggestions[0];

          if (chosen) {
            pushUndo(text, cursorPos);
            const before = newVal.slice(0, matchBeforeDot.startIndex);
            const after = newVal.slice(newCaret);
            const replacement = `${chosen}.`;
            const updatedText = `${before}${replacement}${after}`;
            const updatedPos = before.length + replacement.length;

            setText(updatedText);
            setCursorPos(updatedPos);
            setActiveMatch(null);
            setSuggestions([]);
            setSelectedIndex(0);
            logWrittenHistory(chosen);
            focusEditorAt(updatedPos);
            return;
          }
        }

        // Plain "." falls through so text keeps "." and useEffect shows ['।', '.'] suggestions
        pushUndo(text, cursorPos);
        setText(newVal);
        setCursorPos(newCaret);
        return;
      }

      // 2. Handle Space, Enter, or Punctuation on mobile keyboards (Android / iOS)
      if ([' ', '\n', ',', '?', '!'].includes(insertedChar)) {
        const matchBeforeSpace = extractActiveRomanWord(newVal, newCaret - 1);
        if (
          matchBeforeSpace &&
          matchBeforeSpace.endIndex === newCaret - 1 &&
          dismissedMatchKey !== `${matchBeforeSpace.startIndex}:${matchBeforeSpace.word}`
        ) {
          const chosen =
            activeMatch &&
            activeMatch.word.toLowerCase() === matchBeforeSpace.word.toLowerCase() &&
            suggestions[selectedIndex]
              ? suggestions[selectedIndex]
              : getLocalOdiaSuggestions(matchBeforeSpace.word, 1).suggestions[0];

          if (chosen) {
            pushUndo(text, cursorPos);
            const before = newVal.slice(0, matchBeforeSpace.startIndex);
            const after = newVal.slice(newCaret);
            const trailing =
              insertedChar === ' '
                ? ' '
                : insertedChar === '\n'
                ? '\n'
                : `${insertedChar} `;
            const replacement = `${chosen}${trailing}`;
            const updatedText = `${before}${replacement}${after}`;
            const updatedPos = before.length + replacement.length;

            setText(updatedText);
            setCursorPos(updatedPos);
            setActiveMatch(null);
            setSuggestions([]);
            setSelectedIndex(0);
            logWrittenHistory(chosen);
            focusEditorAt(updatedPos);
            return;
          }
        }
      }
    }

    pushUndo(text, cursorPos);
    setText(newVal);
    setCursorPos(newCaret);
  };

  const handleSelectOrClick = (e) => {
    const target = e.currentTarget;
    setCursorPos(target.selectionStart ?? 0);
  };

  const handleBackspaceAtCursor = () => {
    if (!text) return;
    const el = textareaRef.current;
    const start = el ? el.selectionStart ?? text.length : text.length;
    const end = el ? el.selectionEnd ?? text.length : text.length;
    pushUndo(text, start);

    let updated = text;
    let nextPos = start;
    if (start !== end) {
      updated = `${text.slice(0, start)}${text.slice(end)}`;
    } else if (start > 0) {
      const chars = Array.from(text.slice(0, start));
      chars.pop();
      const before = chars.join('');
      updated = `${before}${text.slice(end)}`;
      nextPos = before.length;
    }

    setText(updated);
    setCursorPos(nextPos);
    focusEditorAt(nextPos);
  };

  const handleClear = () => {
    if (!text) return;
    if (text.trim()) {
      logWrittenHistory(text.trim());
    }
    pushUndo(text, cursorPos);
    setText('');
    setCursorPos(0);
    setActiveMatch(null);
    setSuggestions([]);
    textareaRef.current?.focus();
  };

  const handleCopyText = async () => {
    if (!text) return;
    if (text.trim()) {
      logWrittenHistory(text.trim());
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (textareaRef.current) {
        textareaRef.current.select();
        document.execCommand('copy');
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!text.trim()) return;
    logWrittenHistory(text.trim());
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'odia-bhasa-writing.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveCurrentDraft = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    logWrittenHistory(trimmed);
    const newSnippet = {
      id: `snippet-${Date.now()}`,
      text: trimmed,
      createdAt: getNumericTimestamp(),
    };
    setSnippets((prev) => [newSnippet, ...prev]);
  };

  const handleDeleteSnippet = (id) => {
    setSnippets((prev) => prev.filter((s) => s.id !== id));
  };

  const handleClearHistory = () => {
    setTypingHistory([]);
  };

  const handleShareWebsite = async () => {
    const shareUrl =
      typeof window !== 'undefined' &&
      window.location?.origin &&
      !window.location.origin.includes('localhost')
        ? window.location.href
        : 'https://odiabhasa.cv';
    const shareData = {
      title: t.brandName,
      text: t.odiaBhasaTagline,
      url: shareUrl,
    };

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share(shareData);
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = shareUrl;
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = Array.from(text).length;

  const fontSizeClass =
    fontSize === 'normal'
      ? 'text-base leading-relaxed'
      : fontSize === 'large'
      ? 'text-lg sm:text-xl leading-relaxed'
      : 'text-xl sm:text-2xl leading-relaxed';

  const displayedSuggestions =
    suggestions.length > 0
      ? suggestions
      : !text.trim()
      ? ['ନମସ୍କାର', 'ଓଡ଼ିଶା', 'ଆଜ୍ଞା', 'ଭାଷା', 'ଜଗନ୍ନାଥ']
      : [];

  const activeEngineLabel =
    engineMode === 'both'
      ? t.engineBoth
      : engineMode === 'hybrid'
      ? t.engineHybrid
      : t.engineDefault;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] dark:bg-[#0B0F17] text-stone-900 dark:text-slate-100 transition-colors duration-150 pb-16 sm:pb-20">
      {/* Top Bar following 3-zone contract with "ଓ" in Logo + App Download Button */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 dark:bg-[#0B0F17]/95 backdrop-blur-xs border-b border-stone-200/90 dark:border-slate-800">
        <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-2 sm:gap-6 px-3 sm:px-6 py-2.5 sm:py-3">
          {/* Zone 1: Brand Title with sculpted "ଓ" Emblem */}
          <a
            href="#studio-workspace"
            onClick={(e) => {
              e.preventDefault();
              navigateToPage('studio');
            }}
            className="inline-flex items-center gap-2 text-sm sm:text-lg font-bold tracking-tight text-stone-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-orange-700 text-white font-odia text-lg sm:text-xl font-bold shadow-xs shrink-0"
            >
              ଓ
            </span>
            <span className="font-odia sm:hidden">{t.brandShort}</span>
            <span className="font-odia hidden sm:inline">{t.brandName}</span>
          </a>

          {/* Zone 2: Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-stone-600 dark:text-slate-300 font-odia"
          >
            <a
              href="#studio-workspace"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('studio');
              }}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'studio'
                  ? 'text-orange-700 dark:text-orange-400 font-semibold'
                  : 'hover:text-orange-700 dark:hover:text-orange-400'
              }`}
            >
              {t.navEditor}
            </a>
            <a
              href="#typing-chart"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('keymap');
              }}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'keymap'
                  ? 'text-orange-700 dark:text-orange-400 font-semibold underline decoration-orange-600 underline-offset-4'
                  : 'hover:text-orange-700 dark:hover:text-orange-400'
              }`}
            >
              {t.navKeymap}
            </a>
            <a
              href="#api"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('api');
              }}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'api'
                  ? 'text-orange-700 dark:text-orange-400 font-semibold underline decoration-orange-600 underline-offset-4'
                  : 'hover:text-orange-700 dark:hover:text-orange-400'
              }`}
            >
              {t.navApi}
            </a>
            <a
              href="#barnabodha-explorer"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('studio', 'barnabodha-explorer');
              }}
              className="hover:text-orange-700 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navBarnabodha}
            </a>
            <a
              href="#typing-history"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('studio', 'typing-history');
              }}
              className="hover:text-orange-700 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navHistory}
            </a>
            <a
              href="#phrases-and-snippets"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('studio', 'phrases-and-snippets');
              }}
              className="hover:text-orange-700 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navTemplates}
            </a>
          </nav>

          {/* Zone 3: Desktop GitHub Icon + Top Download Button + Theme Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              id="desktop-github-link"
              aria-label={t.githubAriaLabel}
              title={t.githubAriaLabel}
              className="hidden lg:inline-flex items-center justify-center p-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-400 transition-colors shrink-0"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-current shrink-0"
                aria-hidden="true"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </a>

            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.topAppDownloadBtn}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold rounded-xl bg-orange-700 hover:bg-orange-800 text-white transition-colors whitespace-nowrap shrink-0 font-odia shadow-xs"
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>{t.topAppDownloadBtn}</span>
            </a>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? t.lightModeBtn : t.darkModeBtn}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:border-orange-500 transition-colors whitespace-nowrap shrink-0 font-odia"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="hidden sm:inline">{t.lightModeBtn}</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-stone-600 shrink-0" />
                  <span className="hidden sm:inline">{t.darkModeBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-2.5 sm:px-6 py-3 sm:py-6 space-y-4 sm:space-y-6">
        {/* Mobile & Tablet Page Switcher (Studio vs Typing Chart Keymap vs API) */}
        <div
          role="navigation"
          aria-label="Mobile Page Switcher"
          className="lg:hidden grid grid-cols-3 gap-1.5 p-1 bg-stone-200/80 dark:bg-slate-800 rounded-xl"
        >
          <button
            type="button"
            onClick={() => navigateToPage('studio')}
            aria-current={activePage === 'studio' ? 'page' : undefined}
            className={`px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap truncate font-odia ${
              activePage === 'studio'
                ? 'bg-orange-700 text-white shadow-xs'
                : 'text-stone-700 dark:text-slate-300'
            }`}
          >
            {t.navEditor}
          </button>
          <button
            type="button"
            onClick={() => navigateToPage('keymap')}
            aria-current={activePage === 'keymap' ? 'page' : undefined}
            className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap truncate font-odia ${
              activePage === 'keymap'
                ? 'bg-orange-700 text-white shadow-xs'
                : 'text-stone-700 dark:text-slate-300'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.navKeymap}</span>
          </button>
          <button
            type="button"
            onClick={() => navigateToPage('api')}
            aria-current={activePage === 'api' ? 'page' : undefined}
            className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap truncate font-odia ${
              activePage === 'api'
                ? 'bg-orange-700 text-white shadow-xs'
                : 'text-stone-700 dark:text-slate-300'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.navApi}</span>
          </button>
        </div>

        {activePage === '404' ? (
          <section
            id="odia-404-screen"
            aria-label="Odia 404 Error"
            className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl px-6 py-12 sm:py-16 text-center max-w-2xl mx-auto flex flex-col items-center gap-4"
          >
            <p className="font-odia text-7xl sm:text-8xl font-bold text-orange-700 dark:text-orange-400 leading-none">
              {t.error404Code}
            </p>
            <h1 className="font-serif-display font-odia text-xl sm:text-3xl font-bold text-stone-900 dark:text-slate-100">
              {t.error404Title}
            </h1>
            <p className="font-odia text-sm sm:text-base text-stone-600 dark:text-slate-300 max-w-xl leading-relaxed">
              {t.error404Desc}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
              <button
                type="button"
                id="error-404-home-btn"
                onClick={() => navigateToPage('studio')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-orange-700 hover:bg-orange-800 text-white text-sm font-semibold font-odia transition-colors w-full sm:w-auto"
              >
                <Home className="w-4 h-4 shrink-0" />
                <span>{t.error404HomeBtn}</span>
              </button>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                id="error-404-download-btn"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50 dark:bg-orange-950/30 text-orange-800 dark:text-orange-300 hover:border-orange-500 text-sm font-semibold font-odia transition-colors w-full sm:w-auto"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{t.error404DownloadBtn}</span>
              </a>
            </div>
          </section>
        ) : activePage === 'keymap' ? (
          <TypingKeymapPage
            uiLang={uiLang}
            onSetUiLang={setUiLang}
            onBackToStudio={() => navigateToPage('studio')}
            onTryInStudio={handleTryFromKeymap}
          />
        ) : activePage === 'api' ? (
          <ApiDocsPage
            uiLang={uiLang}
            onSetUiLang={setUiLang}
            onBackToStudio={() => navigateToPage('studio')}
          />
        ) : (
          <>
            {/* Compact Studio Ribbon with UI Language Switch & Engine Mode Selector */}
            <section
              aria-label="Studio Controls"
              className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4"
            >
          <div className="space-y-1 max-w-2xl">
            <div className="hidden sm:flex flex-wrap items-center gap-2 text-xs text-orange-800 dark:text-orange-400 font-medium font-odia">
              <span>{t.kicker1}</span>
              <span aria-hidden="true">·</span>
              <span>{t.kicker2}</span>
              <span aria-hidden="true">·</span>
              <span>{t.kicker3}</span>
            </div>
            <h1 className="font-serif-display font-odia text-base sm:text-2xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
              {t.heroTitle}
            </h1>
            <p className="hidden sm:block font-odia text-xs sm:text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Right Controls: Bilingual UI Switch + Transliteration Mode Selector */}
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 pt-2 sm:pt-3 xl:pt-0 border-t xl:border-t-0 border-stone-200 dark:border-slate-800">
            {/* Odia UI vs English UI Switch */}
            <div
              role="group"
              aria-label="Interface Language Switch"
              className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-xl"
            >
              <Globe className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400 ml-1 mr-0.5 shrink-0" />
              <button
                type="button"
                onClick={() => setUiLang('or')}
                className={`px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                  uiLang === 'or'
                    ? 'bg-white dark:bg-slate-900 text-orange-800 dark:text-orange-400 shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900'
                }`}
              >
                {t.langOdiaBtn}
              </button>
              <button
                type="button"
                onClick={() => setUiLang('en')}
                className={`px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                  uiLang === 'en'
                    ? 'bg-white dark:bg-slate-900 text-orange-800 dark:text-orange-400 shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900'
                }`}
              >
                {t.langEnglishBtn}
              </button>
            </div>

            {/* Engine Mode Selector: Default, Hybrid, Both */}
            <div
              role="group"
              aria-label="Transliteration Engine Mode"
              className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-xl max-w-full"
            >
              <Cpu className="hidden sm:block w-3.5 h-3.5 text-stone-500 dark:text-slate-400 ml-1.5 mr-0.5 shrink-0" />
              <button
                type="button"
                onClick={() => setEngineMode('default')}
                aria-pressed={engineMode === 'default'}
                className={`px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                  engineMode === 'default'
                    ? 'bg-orange-700 text-white shadow-xs'
                    : 'text-stone-600 dark:text-slate-300 hover:text-stone-900'
                }`}
              >
                {t.engineDefault}
              </button>
              <button
                type="button"
                onClick={() => setEngineMode('hybrid')}
                aria-pressed={engineMode === 'hybrid'}
                className={`px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                  engineMode === 'hybrid'
                    ? 'bg-orange-700 text-white shadow-xs'
                    : 'text-stone-600 dark:text-slate-300 hover:text-stone-900'
                }`}
              >
                {t.engineHybrid}
              </button>
              <button
                type="button"
                onClick={() => setEngineMode('both')}
                aria-pressed={engineMode === 'both'}
                className={`px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                  engineMode === 'both'
                    ? 'bg-orange-700 text-white shadow-xs'
                    : 'text-stone-600 dark:text-slate-300 hover:text-stone-900'
                }`}
              >
                {t.engineBoth}
              </button>
            </div>
          </div>
        </section>

        {/* Main 2-Column Split Studio: Left = Phonetic Editor, Right = Interactive Barnabodha Explorer */}
        <div
          id="studio-workspace"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch"
        >
          {/* Left Column (7 cols): Phonetic Editor */}
          <section
            aria-label="Odia Phonetic Writing Studio"
            className="lg:col-span-7 bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-3 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4"
          >
            <div className="space-y-3 sm:space-y-4">
              {/* Editor Action Toolbar */}
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Typing Language Mode"
                    className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-xl"
                  >
                    <button
                      type="button"
                      onClick={() => setTypingMode('odia')}
                      className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                        typingMode === 'odia'
                          ? 'bg-orange-700 text-white shadow-xs'
                          : 'text-stone-600 dark:text-slate-400 hover:text-stone-900'
                      }`}
                    >
                      {t.typingModeOdia}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTypingMode('english')}
                      className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                        typingMode === 'english'
                          ? 'bg-orange-700 text-white shadow-xs'
                          : 'text-stone-600 dark:text-slate-400 hover:text-stone-900'
                      }`}
                    >
                      {t.typingModeEnglish}
                    </button>
                  </div>

                  {/* Font Size Controls */}
                  <div
                    role="group"
                    aria-label="Editor Text Size"
                    className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-xl"
                  >
                    {[
                      { id: 'normal', label: t.fontNormal },
                      { id: 'large', label: t.fontLarge },
                      { id: 'xlarge', label: t.fontXLarge },
                    ].map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setFontSize(sz.id)}
                        className={`px-2 sm:px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                          fontSize === sz.id
                            ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-100 shadow-xs'
                            : 'text-stone-600 dark:text-slate-400'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Document Actions: Undo, Redo, Clear, Download, Copy */}
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleUndo}
                      disabled={undoStack.length === 0}
                      aria-label={t.undoBtn}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 font-odia"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.undoBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRedo}
                      disabled={redoStack.length === 0}
                      aria-label={t.redoBtn}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 font-odia"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.redoBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleClear}
                      disabled={!text}
                      aria-label={t.clearBtn}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 font-odia"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.clearBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadTxt}
                      disabled={!text.trim()}
                      aria-label={t.downloadBtn}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 font-odia"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.downloadBtn}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyText}
                    disabled={!text}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-orange-700 text-white hover:bg-orange-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 font-odia"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.copiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t.copyBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

            {/* Mobile-first flex column: Suggestion dock sits ABOVE textarea on mobile (never hidden behind keyboard) and below on sm+ desktop */}
            <div className="flex flex-col gap-3">
              {/* Writing Canvas Textarea (order-2 on mobile, order-1 on desktop) */}
              <div className="order-2 sm:order-1">
                <label htmlFor="odia-editor-textarea" className="sr-only">
                  {t.placeholder}
                </label>
                <textarea
                  id="odia-editor-textarea"
                  ref={textareaRef}
                  value={text}
                  onChange={handleTextChange}
                  onKeyDown={handleKeyDown}
                  onClick={handleSelectOrClick}
                  onKeyUp={handleSelectOrClick}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  rows={7}
                  placeholder={t.placeholder}
                  className={`w-full rounded-xl border border-stone-200 dark:border-slate-700 bg-[#FCFBF9] dark:bg-[#0B0F17] p-3.5 sm:p-4 font-odia text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-transparent resize-y min-h-[175px] sm:min-h-[270px] ${fontSizeClass}`}
                />
              </div>

              {/* Predictive Suggestion Dock (order-1 above textarea on mobile, order-2 below textarea on desktop) */}
              <div
                aria-live="polite"
                aria-label="Predictive Odia script suggestions"
                className="order-1 sm:order-2 rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/90 dark:bg-[#0B0F17] px-3 sm:px-4 py-2.5 sm:py-3 flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full pb-0.5 sm:flex-wrap">
                    {activeMatch && suggestions.length > 0 ? (
                      suggestions.map((suggestion, index) => {
                        const isSelected = index === selectedIndex;
                        const numLabel =
                          uiLang === 'or' ? toOdiaNumerals(index + 1) : index + 1;
                        return (
                          <button
                            key={`${suggestion}-${index}`}
                            type="button"
                            onClick={() => acceptSuggestion(index, ' ')}
                            className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-sm sm:text-base font-medium transition-all whitespace-nowrap shrink-0 min-h-[38px] ${
                              isSelected
                                ? 'bg-orange-50 dark:bg-orange-950/70 text-orange-900 dark:text-orange-300 border-2 border-orange-700 dark:border-orange-500 shadow-xs'
                                : 'bg-white dark:bg-slate-900 text-stone-800 dark:text-slate-200 border border-stone-200 dark:border-slate-700 hover:border-orange-500'
                            }`}
                          >
                            <span
                              className={`text-xs font-odia ${
                                isSelected
                                  ? 'text-orange-700 dark:text-orange-400 font-bold'
                                  : 'text-stone-400 dark:text-slate-500'
                              }`}
                            >
                              {numLabel}
                            </span>
                            <span className="font-odia">{suggestion}</span>
                          </button>
                        );
                      })
                    ) : (
                      displayedSuggestions.map((starter, index) => {
                        const numLabel =
                          uiLang === 'or' ? toOdiaNumerals(index + 1) : index + 1;
                        return (
                          <button
                            key={starter}
                            type="button"
                            onClick={() => handleInsertAtCursor(starter, true)}
                            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl text-sm font-medium bg-white dark:bg-slate-900 text-stone-800 dark:text-slate-200 border border-stone-200 dark:border-slate-700 hover:border-orange-500 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                          >
                            <span className="text-xs font-odia text-stone-400 dark:text-slate-500">
                              {numLabel}
                            </span>
                            <span className="font-odia">{starter}</span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {/* Active Mode Status */}
                  <div className="text-xs text-stone-500 dark:text-slate-400 font-odia shrink-0">
                    {uiLang === 'en' && activeMatch ? (
                      <>
                        <span>“{activeMatch.word}”</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                      </>
                    ) : null}
                    <span>
                      {t.activeModeLabel} {activeEngineLabel}
                    </span>
                  </div>
                </div>

                {/* Word Counter & Keyboard Hint */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-200/70 dark:border-slate-800/80 text-xs text-stone-500 dark:text-slate-400">
                  <div className="flex items-center gap-2 font-odia">
                    <span>
                      {uiLang === 'or' ? toOdiaNumerals(wordCount) : wordCount} {t.wordsLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {uiLang === 'or' ? toOdiaNumerals(charCount) : charCount} {t.charsLabel}
                    </span>
                    {text.trim().length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={handleSaveCurrentDraft}
                          className="inline-flex items-center gap-1 text-orange-700 dark:text-orange-400 hover:underline font-odia font-medium"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5" /> {t.saveNoteBtn}
                        </button>
                      </>
                    )}
                  </div>

                  <div className="hidden sm:block font-odia text-xs text-stone-400 dark:text-slate-500">
                    {t.suggestionHint}
                  </div>
                </div>
              </div>
            </div>
            </div>
          </section>

          {/* Right Column (5 cols): Interactive Odia Barnabodha & Alphabet Explorer */}
          <div className="lg:col-span-5 flex flex-col">
            <BarnabodhaExplorer
              uiLang={uiLang}
              onInsertText={handleInsertAtCursor}
              onBackspace={handleBackspaceAtCursor}
            />
          </div>
        </div>

        {/* User Typing History, Starter Phrases & Saved Notes Section */}
        <SavedSnippetsPanel
          uiLang={uiLang}
          snippets={snippets}
          typingHistory={typingHistory}
          currentEditorText={text}
          onSaveCurrentText={handleSaveCurrentDraft}
          onInsertText={handleInsertAtCursor}
          onDeleteSnippet={handleDeleteSnippet}
          onClearHistory={handleClearHistory}
        />

        {/* Powered by Odia Bhasa App & Sandeep Biswal G Vibe-Coded Learning Mission */}
        <section
          id="odia-bhasa-powered"
          aria-label="Powered by Odia Bhasa App and Creator Mission"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch"
        >
          {/* Powered by Odia Bhasa App Card */}
          <div className="lg:col-span-7 bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-5">
            <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
              {!appIconFailed ? (
                <img
                  src={APP_ICON_URL}
                  alt="ଓଡ଼ିଆ ଭାଷା ଆପ୍"
                  referrerPolicy="no-referrer"
                  onError={() => setAppIconFailed(true)}
                  className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl object-cover border border-stone-200 dark:border-slate-700 shrink-0 bg-stone-50"
                />
              ) : (
                <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-orange-700 text-white flex items-center justify-center font-odia text-2xl font-bold shrink-0">
                  ଓ
                </div>
              )}

              <div className="space-y-1">
                <div className="text-xs font-semibold text-orange-800 dark:text-orange-400 font-odia">
                  {t.poweredByBadge}
                </div>
                <h2 className="font-odia text-base sm:text-xl font-bold text-stone-900 dark:text-slate-100">
                  {t.odiaBhasaAppName}
                </h2>
                <p className="font-odia text-xs sm:text-base font-medium text-stone-700 dark:text-slate-200">
                  {t.odiaBhasaTagline}
                </p>
              </div>
            </div>

            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-700 hover:bg-orange-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 font-odia"
            >
              <span>{t.playStoreBtn}</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          </div>

          {/* Creator Mission Card: Sandeep Biswal G · Vibe Coded · Ad-Free & Free Forever */}
          <div className="lg:col-span-5 bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-center space-y-2">
            <div className="flex items-center gap-2 text-orange-800 dark:text-orange-400">
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <h2 className="font-odia text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
                {t.creatorMissionTitle}
              </h2>
            </div>
            <p className="font-odia text-xs sm:text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              {t.creatorMissionText}
            </p>
          </div>
        </section>

        {/* Odia Phonetic Typing Guide & Barnabodha Reference */}
        <section
          id="odia-typing-guide"
          aria-label="Odia Phonetic Typing Guide"
          className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-stone-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-4 h-4 text-orange-700 dark:text-orange-400 shrink-0" />
              <h2 className="font-odia text-base sm:text-lg font-bold text-stone-900 dark:text-slate-100">
                {t.guideSectionTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigateToPage('keymap')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50/70 dark:bg-orange-950/30 text-orange-800 dark:text-orange-400 hover:bg-orange-100/80 dark:hover:bg-orange-950/50 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 font-odia"
            >
              <Keyboard className="w-3.5 h-3.5 shrink-0" />
              <span>{t.keymapOpenGuideBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 text-sm">
            <article className="space-y-1.5">
              <h3 className="font-odia font-bold text-stone-900 dark:text-slate-100">
                {t.guide1Title}
              </h3>
              <p className="font-odia text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                {t.guide1Body}
              </p>
            </article>

            <article className="space-y-1.5">
              <h3 className="font-odia font-bold text-stone-900 dark:text-slate-100">
                {t.guide2Title}
              </h3>
              <p className="font-odia text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                {t.guide2Body}
              </p>
            </article>

            <article className="space-y-1.5">
              <h3 className="font-odia font-bold text-stone-900 dark:text-slate-100">
                {t.guide3Title}
              </h3>
              <p className="font-odia text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                {t.guide3Body}
              </p>
            </article>
          </div>
        </section>
          </>
        )}
      </main>

      {/* Quiet Footer with Share Website Button */}
      <footer className="border-t border-stone-200 dark:border-slate-800 bg-white dark:bg-[#111722] py-5 mt-6">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-stone-500 dark:text-slate-400 font-odia text-center md:text-left">
          <div className="space-y-1">
            <p>
              <span className="font-bold text-orange-800 dark:text-orange-400">ଓ</span>{' '}
              {t.footerLeft}
            </p>
            <p>{t.footerRight}</p>
          </div>

          <button
            type="button"
            onClick={handleShareWebsite}
            aria-label={t.shareBtn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-800 dark:text-slate-100 hover:border-orange-600 hover:text-orange-700 dark:hover:text-orange-400 font-semibold transition-colors whitespace-nowrap shrink-0 font-odia"
          >
            {shareCopied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{t.shareCopiedBtn}</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-orange-700 dark:text-orange-400 shrink-0" />
                <span>{t.shareBtn}</span>
              </>
            )}
          </button>
        </div>
      </footer>

      {/* Sticky Footer for ଓଡ଼ିଆ ଭାଷା ଆପ୍ Download */}
      <div
        id="sticky-app-download-footer"
        role="region"
        aria-label="ଓଡ଼ିଆ ଭାଷା ଆପ୍ ଡାଉନଲୋଡ୍"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-orange-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#0B0F17]/95 backdrop-blur-md shadow-[0_-4px_18px_rgba(0,0,0,0.08)]"
      >
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {!appIconFailed ? (
              <img
                src={APP_ICON_URL}
                alt="ଓଡ଼ିଆ ଭାଷା ଆପ୍"
                referrerPolicy="no-referrer"
                onError={() => setAppIconFailed(true)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-stone-200 dark:border-slate-700 shrink-0 bg-stone-50"
              />
            ) : (
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-orange-700 text-white flex items-center justify-center font-odia text-lg font-bold shrink-0">
                ଓ
              </div>
            )}
            <div className="min-w-0">
              <p className="font-odia text-xs sm:text-sm font-bold text-stone-900 dark:text-slate-100 truncate">
                {t.odiaBhasaAppName}
              </p>
              <p className="font-odia text-[11px] sm:text-xs text-stone-600 dark:text-slate-300 truncate">
                {t.odiaBhasaTagline}
              </p>
            </div>
          </div>

          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-orange-700 hover:bg-orange-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 font-odia shadow-xs"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{t.stickyDownloadBtn}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
