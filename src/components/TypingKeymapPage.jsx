import React, { useState, useMemo } from 'react';
import { BARNABODHA_DATA } from '../data/barnabodhaData.js';
import { UI_STRINGS, toOdiaNumerals } from '../data/odiaScriptData.js';
import {
  ArrowLeft,
  Search,
  Copy,
  Check,
  Sparkles,
  ExternalLink,
  Keyboard,
  ArrowUpRight,
  Globe,
} from 'lucide-react';

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=in.sandeep.odiabhasa';
const APP_ICON_URL = 'https://imsbg.github.io/odiabhasa/images/app.png';

const QUICK_COMBINATION_EXAMPLES = [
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

const KEYMAP_CATEGORIES = [
  { id: 'swarabarna', labelKey: 'tabSwara' },
  { id: 'matra', labelKey: 'tabMatra' },
  { id: 'byanjanabarna', labelKey: 'tabByanjana' },
  { id: 'juktakhyara', labelKey: 'tabJukta' },
  { id: 'phala', labelKey: 'tabPhala' },
  { id: 'sankhya', labelKey: 'tabSankhya' },
];

export function TypingKeymapPage({
  uiLang = 'or',
  onSetUiLang,
  onBackToStudio,
  onTryInStudio,
}) {
  const t = UI_STRINGS[uiLang] || UI_STRINGS.or;
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);
  const [appIconFailed, setAppIconFailed] = useState(false);

  const handleCopy = async (id, textToCopy) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = textToCopy;
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
    }
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const sections = useMemo(() => {
    const activeCats =
      selectedCategory === 'all'
        ? KEYMAP_CATEGORIES
        : KEYMAP_CATEGORIES.filter((c) => c.id === selectedCategory);

    return activeCats
      .map((cat) => {
        const rawItems = (BARNABODHA_DATA[cat.id] || []).filter(
          (item) => !item.deprecated
        );
        const filtered = rawItems.filter((item) => {
          if (!normalizedQuery) return true;
          const matchChar = item.char.includes(searchQuery.trim());
          const matchRoman = (item.roman || '')
            .toLowerCase()
            .includes(normalizedQuery);
          const matchWord = (item.data?.words || []).some((w) =>
            w.toLowerCase().includes(normalizedQuery)
          );
          return matchChar || matchRoman || matchWord;
        });
        return {
          ...cat,
          title: t[cat.labelKey],
          items: filtered,
        };
      })
      .filter((sec) => sec.items.length > 0);
  }, [selectedCategory, normalizedQuery, searchQuery, t]);

  const totalVisibleCount = sections.reduce(
    (sum, sec) => sum + sec.items.length,
    0
  );

  return (
    <div id="typing-keymap-page" className="space-y-5 sm:space-y-6">
      {/* Top Page Header & Back Navigation */}
      <section
        aria-label="Odia Typing Chart Header"
        className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToStudio}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-stone-800 dark:text-slate-100 hover:border-orange-600 hover:text-orange-700 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0 font-odia"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{t.backToStudioBtn}</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-xs text-stone-500 dark:text-slate-400 font-odia">
              <span>{t.kicker1}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                {uiLang === 'or'
                  ? toOdiaNumerals(totalVisibleCount)
                  : totalVisibleCount}{' '}
                {t.charsLabel}
              </span>
            </div>

            {onSetUiLang && (
              <div
                role="group"
                aria-label="Interface Language Switch"
                className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-xl"
              >
                <Globe className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400 ml-1 mr-0.5 shrink-0" />
                <button
                  type="button"
                  onClick={() => onSetUiLang('or')}
                  className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                    uiLang === 'or'
                      ? 'bg-white dark:bg-slate-900 text-orange-800 dark:text-orange-400 shadow-xs'
                      : 'text-stone-600 dark:text-slate-400 hover:text-stone-900'
                  }`}
                >
                  {t.langOdiaBtn}
                </button>
                <button
                  type="button"
                  onClick={() => onSetUiLang('en')}
                  className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                    uiLang === 'en'
                      ? 'bg-white dark:bg-slate-900 text-orange-800 dark:text-orange-400 shadow-xs'
                      : 'text-stone-600 dark:text-slate-400 hover:text-stone-900'
                  }`}
                >
                  {t.langEnglishBtn}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-orange-800 dark:text-orange-400">
            <Keyboard className="w-4 h-4 shrink-0" />
            <h1 className="font-serif-display font-odia text-lg sm:text-2xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
              {t.keymapPageTitle}
            </h1>
          </div>
          <p className="font-odia text-xs sm:text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            {t.keymapPageSubtitle}
          </p>
        </div>

        {/* Search & Category Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-stone-200 dark:border-slate-800">
          <div
            role="tablist"
            aria-label="Keymap Categories"
            className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-xl overflow-x-auto max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                selectedCategory === 'all'
                  ? 'bg-orange-700 text-white shadow-xs'
                  : 'text-stone-700 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-700/60'
              }`}
            >
              {t.keymapAllTab}
            </button>
            {KEYMAP_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                    isActive
                      ? 'bg-orange-700 text-white shadow-xs'
                      : 'text-stone-700 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-700/60'
                  }`}
                >
                  {t[cat.labelKey]}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-stone-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.keymapSearchPlaceholder}
              aria-label={t.keymapSearchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0B0F17] text-stone-900 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-600 font-odia"
            />
          </div>
        </div>
      </section>

      {/* Quick Smart Typing Examples Strip */}
      {!normalizedQuery && (
        <section
          aria-label="Quick Phonetic Typing Examples"
          className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-slate-800">
            <h2 className="font-odia text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
              {t.keymapShortcutsTitle}
            </h2>
            <p className="font-odia text-xs text-stone-500 dark:text-slate-400">
              {t.keymapJuktaNote}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
            {QUICK_COMBINATION_EXAMPLES.map((ex) => {
              const primaryOdia = ex.odia.split('·')[0].trim();
              return (
                <div
                  key={ex.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-[#0B0F17] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-odia text-lg font-bold text-orange-800 dark:text-orange-400">
                        {ex.odia}
                      </span>
                      <span className="text-stone-400 dark:text-slate-500" aria-hidden="true">
                        —
                      </span>
                      <code className="font-mono-tabular text-xs sm:text-sm font-semibold text-stone-800 dark:text-slate-200">
                        {ex.key}
                      </code>
                    </div>
                    <p className="font-odia text-[11px] text-stone-500 dark:text-slate-400 truncate mt-0.5">
                      {ex.word}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTryInStudio(primaryOdia)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-stone-700 dark:text-slate-200 hover:border-orange-600 hover:text-orange-700 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0 font-odia"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>{t.insertBtn}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Character & Juktakhyara Keymap Sections */}
      {sections.length === 0 ? (
        <div className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-10 text-center">
          <p className="font-odia text-sm text-stone-600 dark:text-slate-300">
            {t.keymapNoResults}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {sections.map((section) => (
            <section
              key={section.id}
              id={`keymap-${section.id}`}
              aria-label={section.title}
              className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-slate-800">
                <h2 className="font-odia text-base sm:text-lg font-bold text-stone-900 dark:text-slate-100">
                  {section.title}
                </h2>
                <span className="font-odia text-xs text-stone-500 dark:text-slate-400 tabular-nums">
                  {uiLang === 'or'
                    ? toOdiaNumerals(section.items.length)
                    : section.items.length}{' '}
                  {t.charsLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3">
                {section.items.map((item, idx) => {
                  const cardId = `${section.id}-${item.char}-${idx}`;
                  const firstWord = (item.data?.words?.[0] || '').replace(
                    /^ନାମ:\s*/,
                    ''
                  );
                  const isCopied = copiedKey === cardId;

                  return (
                    <div
                      key={cardId}
                      className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/75 dark:bg-[#0B0F17] p-3 flex flex-col justify-between gap-2 hover:border-orange-500/80 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-odia text-2xl sm:text-[26px] font-bold text-stone-900 dark:text-slate-100 leading-none">
                              {item.char}
                            </span>
                            <span className="text-stone-400 dark:text-slate-500 text-xs" aria-hidden="true">
                              —
                            </span>
                            <code className="font-mono-tabular text-xs sm:text-sm font-semibold text-orange-800 dark:text-orange-400 break-words">
                              {item.roman}
                            </code>
                          </div>
                          {firstWord && (
                            <p className="font-odia text-xs text-stone-500 dark:text-slate-400 truncate mt-1.5">
                              {firstWord}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-stone-200/70 dark:border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => handleCopy(cardId, item.char)}
                          aria-label={`Copy ${item.char}`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-stone-600 dark:text-slate-300 hover:bg-stone-200/60 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 font-odia"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-emerald-700 dark:text-emerald-400">
                                {t.copiedBtn}
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>{t.shortCopyBtn}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onTryInStudio(item.char)}
                          aria-label={`Try ${item.char} in studio`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-orange-800 dark:text-orange-400 hover:bg-orange-100/70 dark:hover:bg-orange-950/50 transition-colors whitespace-nowrap shrink-0 font-odia"
                        >
                          <span>{t.insertBtn}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Eye-Catching Kids Recommendation Banner at Bottom of Keymap Page */}
      <section
        id="keymap-kids-app-banner"
        aria-label="Odia Bhasa App for Kids"
        className="rounded-2xl border border-orange-300/90 dark:border-orange-800/70 bg-gradient-to-br from-orange-50 via-amber-50/70 to-orange-100/60 dark:from-[#1A130E] dark:via-[#151822] dark:to-[#1B120C] p-5 sm:p-7 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
      >
        <div className="flex items-start sm:items-center gap-4">
          {!appIconFailed ? (
            <img
              src={APP_ICON_URL}
              alt="ଓଡ଼ିଆ ଭାଷା ଆପ୍"
              referrerPolicy="no-referrer"
              onError={() => setAppIconFailed(true)}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-orange-200 dark:border-slate-700 shrink-0 bg-white shadow-xs"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-orange-700 text-white flex items-center justify-center font-odia text-3xl font-bold shrink-0 shadow-xs">
              ଓ
            </div>
          )}

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-800 dark:text-orange-400 font-odia">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{t.keymapKidsBadge}</span>
            </div>
            <h2 className="font-serif-display font-odia text-lg sm:text-2xl font-bold text-stone-900 dark:text-slate-50 leading-snug">
              {t.keymapKidsHeadline}
            </h2>
            <p className="font-odia text-xs sm:text-sm text-stone-700 dark:text-slate-300 leading-relaxed max-w-3xl">
              {t.keymapKidsSubtext}
            </p>
          </div>
        </div>

        <a
          href={PLAY_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-orange-700 hover:bg-orange-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 font-odia shadow-xs"
        >
          <span>{t.playStoreBtn}</span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </a>
      </section>
    </div>
  );
}
