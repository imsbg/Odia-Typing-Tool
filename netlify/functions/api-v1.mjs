import { getLocalOdiaSuggestions } from '../../src/utils/odiaTransliterator.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
  'Content-Type': 'application/json; charset=utf-8',
};

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: CORS_HEADERS,
      body: '',
    };
  }

  const rawPath = event.path || '';
  const match = rawPath.match(/\/api\/v1\/(.+)$/) || rawPath.match(/\/\.netlify\/functions\/api-v1\/(.+)$/);
  const pathWord = match && match[1] ? decodeURIComponent(match[1]) : '';
  const queryWord = event.queryStringParameters?.word || '';
  const word = String(pathWord || queryWord).trim();

  const limitParam = Number(event.queryStringParameters?.limit);
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(Math.trunc(limitParam), 1), 15)
    : 10;

  if (!word) {
    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        name: 'Odia Typing Tool Instant Transliteration API',
        version: 'v1',
        endpoint: '/api/v1/{word}',
        example: '/api/v1/namaskara',
        dataset: '/data.json',
        poweredBy: 'Odia Bhasa App',
        appUrl: 'https://imsbg.github.io/odiabhasa/',
      }),
    };
  }

  const result = getLocalOdiaSuggestions(word, limit);
  return {
    statusCode: 200,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      input: word,
      output: result.suggestions[0] || '',
      suggestions: result.suggestions,
      source: result.source,
      poweredBy: 'Odia Bhasa App',
      appUrl: 'https://imsbg.github.io/odiabhasa/',
    }),
  };
}
