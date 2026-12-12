import React, { useState, useMemo } from 'react';
import { BARNABODHA_DATA } from '../data/barnabodhaData.js';
import { UI_STRINGS } from '../data/odiaScriptData.js';
import {
  Delete,
  CornerDownLeft,
  Space,
  Plus,
  BookOpen,
  Sparkles,
} from 'lucide-react';

const CATEGORY_KEYS = [
  'swarabarna',
  'byanjanabarna',
  'matra',
  'juktakhyara',
  'phala',
  'sankhya',
];

export function BarnabodhaExplorer({
  uiLang = 'or',
  onInsertText,
  onBackspace,
}) {
  const t = UI_STRINGS[uiLang] || UI_STRINGS.or;
  const [activeCategory, setActiveCategory] = useState('swarabarna');
  const [showDeprecated, setShowDeprecated] = useState(false);
  const [selectedCharObj, setSelectedCharObj] = useState(
    BARNABODHA_DATA.swarabarna[0]
  );

  const categoryLabels = {
    swarabarna: t.tabSwara,
    byanjanabarna: t.tabByanjana,
    matra: t.tabMatra,
    juktakhyara: t.tabJukta,
    phala: t.tabPhala,
    sankhya: t.tabSankhya,
  };

  const items = useMemo(() => {
    const raw = BARNABODHA_DATA[activeCategory] || [];
    if (showDeprecated) return raw;
    return raw.filter((item) => !item.deprecated);
  }, [activeCategory, showDeprecated]);

  const handleCategoryChange = (catKey) => {
    setActiveCategory(catKey);
    const list = BARNABODHA_DATA[catKey] || [];
    const firstActive =
      list.find((item) => showDeprecated || !item.deprecated) || list[0];
    if (firstActive) {
      setSelectedCharObj(firstActive);
    }
  };

  const handleCharClick = (item) => {
    setSelectedCharObj(item);
    onInsertText(item.char, false);
  };

  const cleanWordForInsert = (wordStr) => {
    if (wordStr.startsWith('ନାମ:')) {
      return selectedCharObj?.char || wordStr;
    }
    return wordStr;
  };

  const getTileSubLabel = (item) => {
    if (uiLang === 'or') {
      const firstWord = item.data?.words?.[0] || '';
      return firstWord.replace(/^ନାମ:\s*/, '');
    }
    return item.roman || item.data?.words?.[0] || '';
  };

  return (
    <aside
      id="barnabodha-explorer"
      aria-label="Odia Barnabodha Alphabet and Script Explorer"
      className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
    >
      <div className="space-y-4">
        {/* Header & Classical Toggle */}
        <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-stone-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-orange-700 dark:text-orange-400 shrink-0" />
              <h2 className="font-odia text-base font-bold text-stone-900 dark:text-slate-100">
                {t.barnabodhaTitle}
              </h2>
            </div>
            <p className="font-odia text-xs text-stone-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              {t.barnabodhaSubtitle}
            </p>
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-400 cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={showDeprecated}
              onChange={(e) => setShowDeprecated(e.target.checked)}
              className="rounded border-stone-300 dark:border-slate-700 text-orange-700 focus:ring-orange-600"
            />
            <span className="font-odia">{t.showDeprecated}</span>
          </label>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Barnabodha Script Categories"
          className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800/90 rounded-xl overflow-x-auto sm:flex-wrap"
        >
          {CATEGORY_KEYS.map((catKey) => {
            const isActive = activeCategory === catKey;
            return (
              <button
                key={catKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(catKey)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 font-odia ${
                  isActive
                    ? 'bg-orange-700 text-white shadow-xs'
                    : 'text-stone-700 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-700/60'
                }`}
              >
                {categoryLabels[catKey]}
              </button>
            );
          })}
        </div>

        {/* Selected Character Inspector Card */}
        {selectedCharObj && (
          <div className="rounded-xl border border-orange-200/80 dark:border-orange-900/50 bg-orange-50/50 dark:bg-orange-950/20 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-900/60 flex items-center justify-center font-odia text-2xl font-bold text-orange-800 dark:text-orange-400 shrink-0">
                  {selectedCharObj.char}
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400 font-odia">
                    <span className="font-semibold text-stone-800 dark:text-slate-200">
                      {t.charPronunciationLabel}{' '}
                      {uiLang === 'or'
                        ? selectedCharObj.char
                        : selectedCharObj.roman || selectedCharObj.char}
                    </span>
                    {selectedCharObj.deprecated && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-odia text-amber-700 dark:text-amber-400">
                          {t.classicalLabel}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onInsertText(selectedCharObj.char, false)}
                aria-label={`Insert ${selectedCharObj.char}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-orange-700 text-white hover:bg-orange-800 transition-colors whitespace-nowrap shrink-0 font-odia"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.insertCharBtn}</span>
              </button>
            </div>

            {/* Clickable Example Words */}
            {selectedCharObj.data?.words?.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-odia text-[11px] font-medium text-stone-500 dark:text-slate-400">
                  {t.exampleWordsHeading}:
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedCharObj.data.words.map((word, wIdx) => (
                    <button
                      key={`${word}-${wIdx}`}
                      type="button"
                      onClick={() => onInsertText(cleanWordForInsert(word), true)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium font-odia bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-200 hover:border-orange-500 dark:hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-300 transition-colors whitespace-nowrap shrink-0"
                    >
                      + {word}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Clickable Example Sentences */}
            {selectedCharObj.data?.sentences?.filter(
              (s) => s && s !== 'ଉଦାହରଣ ନାହିଁ'
            ).length > 0 && (
              <div className="space-y-1">
                <p className="font-odia text-[11px] font-medium text-stone-500 dark:text-slate-400">
                  {t.exampleSentencesHeading}:
                </p>
                <div className="space-y-1">
                  {selectedCharObj.data.sentences
                    .filter((s) => s && s !== 'ଉଦାହରଣ ନାହିଁ')
                    .map((sentence, sIdx) => (
                      <button
                        key={`${sIdx}`}
                        type="button"
                        onClick={() => onInsertText(sentence, true)}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-odia bg-white/80 dark:bg-slate-900/80 border border-stone-200/70 dark:border-slate-800 text-stone-700 dark:text-slate-300 hover:border-orange-400 dark:hover:border-orange-500 transition-colors flex items-center justify-between gap-2"
                      >
                        <span>{sentence}</span>
                        <Sparkles className="w-3 h-3 text-orange-600 dark:text-orange-400 shrink-0" />
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Character Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-8 lg:grid-cols-6 xl:grid-cols-7 gap-1.5 max-h-[290px] overflow-y-auto pr-1">
          {items.map((item, idx) => {
            const isSelected = selectedCharObj?.char === item.char;
            return (
              <button
                key={`${item.char}-${idx}`}
                type="button"
                onClick={() => handleCharClick(item)}
                aria-label={`Odia character ${item.char}`}
                className={`group flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border transition-colors ${
                  isSelected
                    ? 'border-orange-600 dark:border-orange-500 bg-orange-50 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300'
                    : 'border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-800/50 hover:border-orange-400 dark:hover:border-orange-500 text-stone-900 dark:text-slate-100'
                }`}
              >
                <span className="font-odia text-lg font-semibold leading-tight">
                  {item.char}
                </span>
                {uiLang === 'en' && (
                  <span className="font-odia text-[10px] text-stone-500 dark:text-slate-400 truncate max-w-full mt-0.5">
                    {getTileSubLabel(item)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Utility Keys */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onInsertText('୍', false)}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:border-orange-500 transition-colors whitespace-nowrap shrink-0 font-odia"
          >
            {t.halantBtn}
          </button>
          <button
            type="button"
            onClick={() => onInsertText(' । ', false)}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:border-orange-500 transition-colors whitespace-nowrap shrink-0 font-odia"
          >
            {t.purnaachedaBtn}
          </button>
          <button
            type="button"
            onClick={() => onInsertText(' ', false)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 font-odia"
          >
            <Space className="w-3.5 h-3.5" /> {t.spaceBtn}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onInsertText('\n', false)}
            aria-label="Insert new line"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onBackspace}
            aria-label="Backspace character"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 transition-colors whitespace-nowrap shrink-0"
          >
            <Delete className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
