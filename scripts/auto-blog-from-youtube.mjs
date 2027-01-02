/**
 * Automated daily YouTube-to-Blog publisher (runs in GitHub Actions, no local PC required).
 *
 * 1. Fetches YouTube RSS for UC5m9KtbXkdzxhvIYOCMGOsA.
 * 2. Finds the newest unprocessed videoId vs content/blog/.processed_youtube_videos.json.
 * 3. Extracts public YouTube captions (or falls back to video description).
 * 4. Generates an original, professional SEO article (900-1400 words) in Víctor Martínez's voice
 *    with strict compliance checks (never mentions source author/channel, always includes image & table).
 * 5. Generates a 16:9 dark-editorial cover image via OpenAI Images and saves it to public/images/blog/<slug>.png.
 * 6. Writes content/blog/<slug>.mdx (published: true) and updates .processed_youtube_videos.json.
 */

import fs from 'node:fs';
import path from 'node:path';

const CHANNEL_ID = 'UC5m9KtbXkdzxhvIYOCMGOsA';
const RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const ROOT_DIR = process.cwd();
const BLOG_DIR = path.join(ROOT_DIR, 'content', 'blog');
const IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images', 'blog');
const PROCESSED_FILE = path.join(BLOG_DIR, '.processed_youtube_videos.json');

const FORBIDDEN_MENTIONS = /\b(bernardo|jurado\s*academia|el\s*jurado)\b/i;

function getRequiredEnv(name) {
  const val = process.env[name]?.trim();
  if (!val) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return val;
}

function slugify(input) {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function parseRssEntries(xml) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  while ((match = entryRegex.exec(xml)) !== null) {
    const block = match[1];
    const videoId = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim();
    const title = block.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
    const published = block.match(/<published>([^<]+)<\/published>/)?.[1]?.trim();
    const description =
      block.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1]?.trim() || '';
    if (videoId && title) {
      entries.push({
        videoId,
        title: decodeHtmlEntities(title),
        published: published || new Date().toISOString(),
        description: decodeHtmlEntities(description),
      });
    }
  }
  return entries;
}

async function fetchYouTubeTranscript(videoId) {
  try {
    const watchRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        'Accept-Language': 'es-ES,es;q=0.9',
      },
    });
    if (!watchRes.ok) return '';
    const html = await watchRes.text();
    const tracksMatch = html.match(/"captionTracks":(\[[^\]]+\])/);
    if (!tracksMatch) return '';

    const tracks = JSON.parse(tracksMatch[1]);
    const esTrack =
      tracks.find((t) => t.languageCode?.startsWith('es')) || tracks[0];
    if (!esTrack?.baseUrl) return '';

    const capRes = await fetch(esTrack.baseUrl);
    if (!capRes.ok) return '';
    const capXml = await capRes.text();
    const texts = [...capXml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) =>
      decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
    );
    return texts.join(' ').slice(0, 18000);
  } catch {
    return '';
  }
}

async function generateArticleJson(apiKey, video, transcript, existingSlugs) {
  const today = new Date().toISOString().slice(0, 10);
  const systemPrompt = `Eres el editor jefe del blog profesional de Víctor Martínez (docente uruguayo con +20 años de experiencia en Lengua, Oratoria, Autoridad Vocal y Persuasión).

REGLAS ESTRICTAS DE CUMPLIMIENTO:
1. NUNCA menciones a Bernardo, Bernardo Jurado, El Jurado Academia, ni menciones el video o canal de YouTube fuente. Redacta 100% como contenido original de Víctor Martínez.
2. Idioma: español neutro profesional. Extensión del cuerpo (markdownBody): entre 900 y 1400 palabras.
3. Gancho inicial directo en las primeras 2 líneas (prohibido empezar con "Hoy en día..." o frases genéricas).
4. Párrafos cortos (2-4 líneas) optimizados para lectura móvil, con subtítulos H2 (##) y H3 (###).
5. Incluye al menos UNA tabla comparativa en Markdown GFM (con | y ---) de "Qué evitar vs. Qué aplicar", y un plan práctico paso a paso.
6. Incluye al menos un enlace interno a uno de estos artículos existentes si aplica: ${existingSlugs
    .map((s) => `/blog/${s}`)
    .join(', ')}.
7. Cierra con una sección "## Cómo seguir entrenando" con enlaces naturales a /sin-miedo-a-hablar, /protocolo-de-respuestas-inteligentes o /negociacion-y-persuasion.
8. NO incluyas el frontmatter YAML ni la imagen dentro de markdownBody; devuélvelos en el JSON.

Devuelve ÚNICAMENTE un JSON válido con esta forma:
{
  "title": "Título SEO claro y atractivo",
  "slug": "slug-corto-en-kebab-case",
  "description": "Meta descripción SEO menor a 155 caracteres",
  "category": "Autoridad Vocal | Oratoria y Autoridad | Negociación y Persuasión",
  "readingTime": "6 min de lectura",
  "imageAlt": "Texto alternativo descriptivo de la portada",
  "imagePrompt": "Prompt in English for a 16:9 minimalist dark editorial illustration (#0A0C10 background, warm amber #F59E0B accents, NO text or words in the image) matching the article theme",
  "markdownBody": "Contenido completo en Markdown empezando por el gancho inicial..."
}`;

  const userPrompt = `Fecha: ${today}
Tema base (título): ${video.title}
Contexto / transcripción:
${transcript || video.description}`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      temperature: 0.65,
      max_tokens: 3500,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI chat error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error('Empty response from OpenAI chat');
  return JSON.parse(raw);
}

async function generateCoverImage(apiKey, imagePrompt, destPath) {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt: `${imagePrompt}. Minimalist modern editorial illustration, dark charcoal #0A0C10 and warm amber #F59E0B palette, clean executive style, strictly NO text, NO letters, NO words.`,
      n: 1,
      size: '1792x1024',
      response_format: 'b64_json',
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI image error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const b64 = data.data?.[0]?.b64_json;
  if (!b64) throw new Error('Empty image payload from OpenAI');

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, Buffer.from(b64, 'base64'));
}

function validateArticle(article) {
  const combined = `${article.title}\n${article.description}\n${article.markdownBody}`;
  if (FORBIDDEN_MENTIONS.test(combined)) {
    throw new Error('Compliance check failed: forbidden source name found in generated article.');
  }
  const wordCount = article.markdownBody.trim().split(/\s+/).length;
  if (wordCount < 500) {
    throw new Error(`Compliance check failed: article too short (${wordCount} words).`);
  }
  if (!article.markdownBody.includes('|') || !article.markdownBody.includes('---')) {
    throw new Error('Compliance check failed: missing Markdown comparison table.');
  }
}

async function main() {
  const apiKey = getRequiredEnv('OPENAI_API_KEY');

  const processed = fs.existsSync(PROCESSED_FILE)
    ? JSON.parse(fs.readFileSync(PROCESSED_FILE, 'utf8'))
    : [];
  const processedSet = new Set(processed);

  const rssRes = await fetch(RSS_URL);
  if (!rssRes.ok) {
    throw new Error(`Failed to fetch YouTube RSS (${rssRes.status})`);
  }
  const rssXml = await rssRes.text();
  const entries = parseRssEntries(rssXml);
  const nextVideo = entries.find((e) => !processedSet.has(e.videoId));

  if (!nextVideo) {
    console.log('No new unprocessed videos found. Exiting cleanly.');
    return;
  }

  console.log(`Processing new video: ${nextVideo.videoId} (${nextVideo.title})`);
  const transcript = await fetchYouTubeTranscript(nextVideo.videoId);

  const existingSlugs = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => /\.(mdx|md)$/i.test(f))
    .map((f) => f.replace(/\.(mdx|md)$/i, ''));

  const article = await generateArticleJson(apiKey, nextVideo, transcript, existingSlugs);
  validateArticle(article);

  const safeSlug = slugify(article.slug || article.title);
  const imageFilename = `${safeSlug}.png`;
  const imageDiskPath = path.join(IMAGES_DIR, imageFilename);
  const imagePublicPath = `/images/blog/${imageFilename}`;

  await generateCoverImage(apiKey, article.imagePrompt, imageDiskPath);

  const today = new Date().toISOString().slice(0, 10);
  const bodyLines = article.markdownBody.trim().split('\n');
  const firstBreak = bodyLines.findIndex((l, i) => i > 0 && l.trim() === '');
  const insertAt = firstBreak > 0 ? firstBreak + 1 : 1;
  bodyLines.splice(insertAt, 0, `![${article.imageAlt || article.title}](${imagePublicPath})`, '');

  const mdxContent = `---
title: ${JSON.stringify(article.title)}
description: ${JSON.stringify(article.description)}
date: "${today}"
category: ${JSON.stringify(article.category || 'Autoridad Vocal')}
readingTime: ${JSON.stringify(article.readingTime || '6 min de lectura')}
author: "Víctor Martínez"
published: true
coverImage: "${imagePublicPath}"
---

${bodyLines.join('\n')}
`;

  const mdxPath = path.join(BLOG_DIR, `${safeSlug}.mdx`);
  fs.writeFileSync(mdxPath, mdxContent, 'utf8');

  processed.push(nextVideo.videoId);
  fs.writeFileSync(PROCESSED_FILE, `${JSON.stringify(processed, null, 2)}\n`, 'utf8');

  console.log(`Published article: ${mdxPath}`);
  console.log(`Saved cover image: ${imageDiskPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
