import React, { useState } from 'react';
import { STARTER_PHRASES, UI_STRINGS, toOdiaNumerals } from '../data/odiaScriptData.js';
import {
  Copy,
  Check,
  Trash2,
  ArrowUpRight,
  BookmarkPlus,
  History,
} from 'lucide-react';

export function SavedSnippetsPanel({
  uiLang = 'or',
  snippets,
  typingHistory = [],
  currentEditorText,
  onSaveCurrentText,
  onInsertText,
  onDeleteSnippet,
  onClearHistory,
}) {
  const t = UI_STRINGS[uiLang] || UI_STRINGS.or;
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* User Typing History Section */}
      <section
        id="typing-history"
        aria-label="User Typing History"
        className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-stone-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-orange-700 dark:text-orange-400 shrink-0" />
              <h2 className="font-odia text-base font-bold text-stone-900 dark:text-slate-100">
                {t.historyTitle}
              </h2>
            </div>
            <p className="font-odia text-xs text-stone-500 dark:text-slate-400 mt-0.5">
              {t.historySubtitle}
            </p>
          </div>

          {typingHistory.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors whitespace-nowrap shrink-0 font-odia"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.clearHistoryBtn}</span>
            </button>
          )}
        </div>

        {typingHistory.length === 0 ? (
          <p className="font-odia text-xs sm:text-sm text-stone-500 dark:text-slate-400 py-4 text-center">
            {t.emptyHistoryText}
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {typingHistory.map((entry) => (
              <div
                key={entry.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-800/60"
              >
                <button
                  type="button"
                  onClick={() => onInsertText(entry.odia, true)}
                  className="font-odia text-sm font-semibold text-stone-900 dark:text-slate-100 hover:text-orange-700 dark:hover:text-orange-400 transition-colors"
                >
                  {entry.odia}
                </button>
                <span className="text-[11px] text-stone-400 dark:text-slate-500 font-odia">
                  {uiLang === 'or' ? toOdiaNumerals(entry.time) : entry.time}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(entry.id, entry.odia)}
                  aria-label={`Copy ${entry.odia}`}
                  className="text-stone-400 hover:text-orange-700 dark:hover:text-orange-400 transition-colors"
                >
                  {copiedId === entry.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Example Odia Sentences & Saved Notes Grid */}
      <section
        id="phrases-and-snippets"
        aria-label="Odia Phrases and Saved Notes"
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Example Odia Sentence Templates */}
        <div className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="pb-3.5 mb-4 border-b border-stone-200 dark:border-slate-800">
              <h2 className="font-odia text-base font-bold text-stone-900 dark:text-slate-100">
                {t.templatesTitle}
              </h2>
              <p className="font-odia text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                {t.templatesSubtitle}
              </p>
            </div>

            <div className="divide-y divide-stone-200 dark:divide-slate-800">
              {STARTER_PHRASES.map((phrase) => (
                <div
                  key={phrase.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    {uiLang === 'en' && (
                      <div className="text-xs font-mono-tabular text-stone-500 dark:text-slate-400">
                        {phrase.roman}
                      </div>
                    )}
                    <p className="font-odia text-base font-medium text-stone-900 dark:text-slate-100">
                      {phrase.odia}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInsertText(phrase.odia, true)}
                      aria-label={`Insert ${phrase.odia}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-300 transition-colors whitespace-nowrap shrink-0 font-odia"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" /> {t.insertBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(phrase.id, phrase.odia)}
                      aria-label={`Copy ${phrase.odia}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 font-odia"
                    >
                      {copiedId === phrase.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>{t.copiedBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{t.shortCopyBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Saved Snippets Notebook */}
        <div className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 pb-3.5 mb-4 border-b border-stone-200 dark:border-slate-800">
              <div>
                <h2 className="font-odia text-base font-bold text-stone-900 dark:text-slate-100">
                  {t.savedNotesTitle}
                </h2>
                <p className="font-odia text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                  {t.savedNotesSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onSaveCurrentText}
                disabled={!currentEditorText.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-orange-700 text-white hover:bg-orange-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 font-odia"
              >
                <BookmarkPlus className="w-3.5 h-3.5" /> {t.saveDraftBtn}
              </button>
            </div>

            {snippets.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-odia text-sm text-stone-600 dark:text-slate-300 font-medium">
                  {t.emptyNotesText}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-200 dark:divide-slate-800 max-h-72 overflow-y-auto pr-1">
                {snippets.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="font-odia text-base text-stone-900 dark:text-slate-100 break-words">
                        {item.text}
                      </p>
                      <p className="text-xs text-stone-400 dark:text-slate-500 font-odia">
                        {uiLang === 'or' ? toOdiaNumerals(item.createdAt) : item.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onInsertText(item.text, true)}
                        aria-label={`Insert ${item.text.slice(0, 18)}`}
                        className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 font-odia"
                      >
                        {t.insertBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.text)}
                        aria-label={`Copy ${item.text.slice(0, 18)}`}
                        className="p-1.5 rounded-lg border border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSnippet(item.id)}
                        aria-label={`Delete ${item.text.slice(0, 18)}`}
                        className="p-1.5 rounded-lg border border-stone-200 dark:border-slate-700 text-stone-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
