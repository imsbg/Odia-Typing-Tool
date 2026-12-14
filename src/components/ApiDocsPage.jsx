import React, { useState, useEffect, useCallback } from 'react';
import { UI_STRINGS } from '../data/odiaScriptData.js';
import { getLocalOdiaSuggestions } from '../utils/odiaTransliterator.js';
import {
  ArrowLeft,
  Globe,
  Code2,
  Play,
  Copy,
  Check,
  Database,
  ExternalLink,
  Terminal,
} from 'lucide-react';

const APP_ICON_URL = 'https://imsbg.github.io/odiabhasa/images/app.png';
const ODIA_BHASA_SITE_URL = 'https://imsbg.github.io/odiabhasa/';
const API_BASE_URL = 'https://odiabhasa.cv';

const SAMPLE_WORDS = ['namaskara', 'sadharana', 'sanskarana', 'karichhi', 'khya', 'sampurna', '.'];

const CODE_EXAMPLES = [
  {
    id: 'js',
    label: 'JavaScript (fetch)',
    code: `const word = 'namaskara';
const res = await fetch(\`https://odiabhasa.cv/api/v1/\${encodeURIComponent(word)}\`);
const data = await res.json();

console.log(data.output);      // "ନମସ୍କାର"
console.log(data.suggestions); // ["ନମସ୍କାର", "ନାମସ୍କାର", "ନାମସଙ୍କର", "ନମସ୍କାରରେ"]`,
  },
  {
    id: 'html',
    label: 'HTML + JS Box',
    code: `<input id="odia-input" placeholder="Type sadharana..." />
<div id="odia-output"></div>
<script>
  const input = document.getElementById('odia-input');
  const out = document.getElementById('odia-output');
  input.addEventListener('input', async () => {
    const word = input.value.trim();
    if (!word) { out.textContent = ''; return; }
    const url = word === '.'
      ? 'https://odiabhasa.cv/api/v1?word=.'
      : 'https://odiabhasa.cv/api/v1/' + encodeURIComponent(word);
    const res = await fetch(url);
    const data = await res.json();
    out.textContent = (data.suggestions || []).join(' · ');
  });
</script>`,
  },
  {
    id: 'curl',
    label: 'cURL',
    code: `curl -s "https://odiabhasa.cv/api/v1/namaskara"
curl -s "https://odiabhasa.cv/api/v1/sadharana?limit=5"
curl -s "https://odiabhasa.cv/data.json"`,
  },
  {
    id: 'python',
    label: 'Python',
    code: `import requests

res = requests.get("https://odiabhasa.cv/api/v1/namaskara", timeout=5)
data = res.json()
print(data["output"])       # ନମସ୍କାର
print(data["suggestions"])  # ['ନମସ୍କାର', 'ନାମସ୍କାର', ...]`,
  },
];

function buildEndpointPath(word) {
  const clean = String(word || '').trim();
  if (!clean) return '/api/v1/namaskara';
  if (clean === '.' || clean.includes('/')) {
    return `/api/v1?word=${encodeURIComponent(clean)}`;
  }
  return `/api/v1/${encodeURIComponent(clean)}`;
}

export function ApiDocsPage({ uiLang = 'or', onSetUiLang, onBackToStudio }) {
  const t = UI_STRINGS[uiLang] || UI_STRINGS.or;
  const [testWord, setTestWord] = useState('namaskara');
  const [selectedLangTab, setSelectedLangTab] = useState('js');
  const [copiedId, setCopiedId] = useState(null);
  const [appIconFailed, setAppIconFailed] = useState(false);
  const [apiResponse, setApiResponse] = useState(() => {
    const local = getLocalOdiaSuggestions('namaskara', 10);
    return {
      input: 'namaskara',
      output: local.suggestions[0] || '',
      suggestions: local.suggestions,
      source: local.source,
      poweredBy: 'Odia Bhasa App',
      appUrl: ODIA_BHASA_SITE_URL,
    };
  });
  const [isTesting, setIsTesting] = useState(false);

  const runApiTest = useCallback(async (rawWord) => {
    const clean = String(rawWord || '').trim() || 'namaskara';
    const local = getLocalOdiaSuggestions(clean, 10);
    const localPayload = {
      input: clean,
      output: local.suggestions[0] || '',
      suggestions: local.suggestions,
      source: local.source,
      poweredBy: 'Odia Bhasa App',
      appUrl: ODIA_BHASA_SITE_URL,
    };

    setIsTesting(true);
    try {
      const res = await fetch(buildEndpointPath(clean));
      const ctype = res.headers.get('content-type') || '';
      if (res.ok && ctype.includes('application/json')) {
        const json = await res.json();
        if (json && Array.isArray(json.suggestions)) {
          setApiResponse(json);
          setIsTesting(false);
          return;
        }
      }
    } catch {
      // Static fallback when hosted on GitHub Pages without Node/Netlify Functions
    }
    setApiResponse(localPayload);
    setIsTesting(false);
  }, []);

  useEffect(() => {
    runApiTest('namaskara');
  }, [runApiTest]);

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
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const activeExample =
    CODE_EXAMPLES.find((ex) => ex.id === selectedLangTab) || CODE_EXAMPLES[0];
  const endpointPath = buildEndpointPath(testWord);
  const formattedJson = JSON.stringify(apiResponse, null, 2);

  return (
    <div id="api-docs-page" className="space-y-5 sm:space-y-6">
      {/* Header Section */}
      <section
        aria-label="Odia Typing API Header"
        className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            id="api-back-btn"
            onClick={onBackToStudio}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-stone-800 dark:text-slate-100 hover:border-orange-600 hover:text-orange-700 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0 font-odia"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{t.backToStudioBtn}</span>
          </button>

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

        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-orange-800 dark:text-orange-400">
            <Code2 className="w-4 h-4 shrink-0" />
            <h1 className="font-serif-display font-odia text-lg sm:text-2xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
              {t.apiPageTitle}
            </h1>
          </div>
          <p className="font-odia text-xs sm:text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            {t.apiPageSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-stone-200 dark:border-slate-800 text-xs">
          <span className="font-semibold text-stone-500 dark:text-slate-400">Endpoint:</span>
          <code className="font-mono-tabular px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-[#0B0F17] border border-stone-200 dark:border-slate-700 text-orange-800 dark:text-orange-400 font-semibold break-all">
            GET {API_BASE_URL}/api/v1/{'{word}'}
          </code>
          <span className="text-stone-500 dark:text-slate-400">CORS: * · Instant JSON · Free Forever</span>
        </div>
      </section>

      {/* Live API Tester & Dataset Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        {/* Live Tester (7 cols) */}
        <section
          aria-label="Live API Tester"
          className="lg:col-span-7 bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-orange-700 dark:text-orange-400 shrink-0" />
              <h2 className="font-odia text-base sm:text-lg font-bold text-stone-900 dark:text-slate-100">
                {t.apiTesterTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('json-out', formattedJson)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-slate-700 text-xs font-medium text-stone-700 dark:text-slate-200 hover:border-orange-500 transition-colors font-odia"
            >
              {copiedId === 'json-out' ? (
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

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runApiTest(testWord);
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              id="api-test-input"
              value={testWord}
              onChange={(e) => setTestWord(e.target.value)}
              placeholder="namaskara"
              aria-label="Word to transliterate"
              className="flex-1 px-3.5 py-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0B0F17] font-mono-tabular text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
            <button
              type="submit"
              id="api-test-submit"
              disabled={isTesting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-orange-700 hover:bg-orange-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 font-odia"
            >
              <Play className="w-3.5 h-3.5 shrink-0" />
              <span>{t.apiTesterBtn}</span>
            </button>
          </form>

          {/* Sample Word Quick Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {SAMPLE_WORDS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setTestWord(sample);
                  runApiTest(sample);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono-tabular border transition-colors ${
                  testWord === sample
                    ? 'bg-orange-50 dark:bg-orange-950/60 border-orange-600 text-orange-800 dark:text-orange-300 font-semibold'
                    : 'bg-stone-50 dark:bg-[#0B0F17] border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300 hover:border-orange-500'
                }`}
              >
                {sample}
              </button>
            ))}
          </div>

          {/* Request URL & Output Preview */}
          <div className="space-y-2">
            <div className="text-xs font-mono-tabular text-stone-500 dark:text-slate-400 break-all">
              GET {API_BASE_URL}
              {endpointPath}
            </div>
            <pre
              id="api-json-preview"
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-[#0F172A] text-slate-100 p-3.5 sm:p-4 text-xs sm:text-sm font-mono-tabular overflow-x-auto leading-relaxed"
            >
              {formattedJson}
            </pre>
          </div>
        </section>

        {/* Endpoints & data.json Info (5 cols) */}
        <section
          aria-label="API Endpoints and Default Dataset"
          className="lg:col-span-5 bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-stone-200 dark:border-slate-800">
              <Database className="w-4 h-4 text-orange-700 dark:text-orange-400 shrink-0" />
              <h2 className="font-odia text-base sm:text-lg font-bold text-stone-900 dark:text-slate-100">
                {t.apiEndpointsTitle}
              </h2>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-[#0B0F17] p-3 space-y-1">
                <div className="font-mono-tabular font-semibold text-orange-800 dark:text-orange-400">
                  GET /api/v1/:word
                </div>
                <p className="text-stone-600 dark:text-slate-300 text-xs">
                  Instant transliteration JSON for any word (e.g.{' '}
                  <code className="font-mono-tabular">/api/v1/namaskara</code>,{' '}
                  <code className="font-mono-tabular">/api/v1/sadharana</code>).
                </p>
              </div>

              <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-[#0B0F17] p-3 space-y-1">
                <div className="font-mono-tabular font-semibold text-orange-800 dark:text-orange-400">
                  GET /api/v1?word=.&amp;limit=5
                </div>
                <p className="text-stone-600 dark:text-slate-300 text-xs">
                  Query parameter mode with optional <code className="font-mono-tabular">limit</code> (1–10). Works for punctuation like <code className="font-mono-tabular">.</code> returning <code className="font-odia">[&quot;।&quot;, &quot;.&quot;]</code>.
                </p>
              </div>

              <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-[#0B0F17] p-3 space-y-1.5">
                <div className="font-odia font-bold text-stone-900 dark:text-slate-100">
                  {t.apiDatasetTitle}
                </div>
                <p className="font-odia text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                  {t.apiDatasetDesc}
                </p>
                <a
                  href="./data.json"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700 dark:text-orange-400 hover:underline font-odia pt-1"
                >
                  <span>{t.apiDatasetDownloadBtn}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>

          <div className="text-xs text-stone-500 dark:text-slate-400 border-t border-stone-200 dark:border-slate-800 pt-3 font-mono-tabular">
            Response fields: input, output, suggestions[], source, poweredBy, appUrl
          </div>
        </section>
      </div>

      {/* Example Code Section */}
      <section
        aria-label="API Usage Code Examples"
        className="bg-white dark:bg-[#111722] border border-stone-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-slate-800">
          <h2 className="font-odia text-base sm:text-lg font-bold text-stone-900 dark:text-slate-100">
            {t.apiExamplesTitle}
          </h2>

          <div
            role="tablist"
            aria-label="Code Example Languages"
            className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-xl overflow-x-auto max-w-full"
          >
            {CODE_EXAMPLES.map((ex) => {
              const isAct = ex.id === selectedLangTab;
              return (
                <button
                  key={ex.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  onClick={() => setSelectedLangTab(ex.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isAct
                      ? 'bg-orange-700 text-white shadow-xs'
                      : 'text-stone-700 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-700/60'
                  }`}
                >
                  {ex.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => handleCopy(`code-${activeExample.id}`, activeExample.code)}
            className="absolute right-3 top-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 hover:border-orange-500 transition-colors"
          >
            {copiedId === `code-${activeExample.id}` ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.copiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{t.shortCopyBtn}</span>
              </>
            )}
          </button>

          <pre className="rounded-xl border border-stone-200 dark:border-slate-800 bg-[#0F172A] text-slate-100 p-4 pr-24 text-xs sm:text-sm font-mono-tabular overflow-x-auto leading-relaxed">
            {activeExample.code}
          </pre>
        </div>
      </section>

      {/* Powered by Odia Bhasa App Footer Card with Link */}
      <section
        id="api-powered-by-banner"
        aria-label="Powered by Odia Bhasa App"
        className="rounded-2xl border border-orange-300/90 dark:border-orange-800/70 bg-gradient-to-br from-orange-50 via-amber-50/70 to-orange-100/60 dark:from-[#1A130E] dark:via-[#151822] dark:to-[#1B120C] p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          {!appIconFailed ? (
            <img
              src={APP_ICON_URL}
              alt="Odia Bhasa App"
              referrerPolicy="no-referrer"
              onError={() => setAppIconFailed(true)}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-orange-200 dark:border-slate-700 shrink-0 bg-white shadow-xs"
            />
          ) : (
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-orange-700 text-white flex items-center justify-center font-odia text-2xl font-bold shrink-0 shadow-xs">
              ଓ
            </div>
          )}

          <div className="space-y-1">
            <h2 className="text-base sm:text-xl font-bold text-stone-900 dark:text-slate-50">
              Powered by Odia Bhasa App
            </h2>
            <p className="font-odia text-xs sm:text-sm text-stone-700 dark:text-slate-300">
              {t.odiaBhasaTagline}
            </p>
            <a
              href={ODIA_BHASA_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-mono-tabular text-orange-800 dark:text-orange-400 hover:underline break-all"
            >
              {ODIA_BHASA_SITE_URL}
            </a>
          </div>
        </div>

        <a
          href={ODIA_BHASA_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-orange-700 hover:bg-orange-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 font-odia shadow-xs"
        >
          <span>{t.apiVisitWebsiteBtn}</span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </a>
      </section>
    </div>
  );
}
