'use strict';

const http = require('node:http');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { runAi, RequestError } = require('./ai.cjs');

const host = '127.0.0.1';
const port = 48735;
const origin = `http://${host}:${port}`;

async function readPublicPage(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Public source unavailable');
  return response.text();
}

function plainText(value) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, key) => {
      if (key[0] !== '#') return named[key.toLowerCase()] ?? entity;
      const number = key[1].toLowerCase() === 'x' ? Number.parseInt(key.slice(2), 16) : Number(key.slice(1));
      return number <= 0x10ffff ? String.fromCodePoint(number) : entity;
    }).replace(/\s+/g, ' ').trim();
}

function parseGitHub(html) {
  const articles = [...html.matchAll(/<article\b[^>]*class="[^"\n]*\bBox-row\b[^"\n]*"[^>]*>([\s\S]*?)<\/article>/gi)];
  const rows = articles.flatMap(([, article], index) => {
    const repository = article.match(/<h2\b[^>]*>[\s\S]*?<a\b[^>]*href="\/(\w[\w.-]*\/[\w.-]+)"/i)?.[1];
    const description = plainText(article.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '');
    if (!repository || /bug[-_ ]?hunter|external red.team|offensive security|penetration testing|exploit development/i.test(`${repository} ${description}`)) return [];
    const stars = article.match(/([\d,]+)\s+stars? today/i)?.[1];
    const name = repository.replace('/', ' / ');
    const title = description ? `${name}：${description}` : `开源项目：${name}`;
    return [[index + 1, title, `https://github.com/${repository}`, stars ? `当日新增 ${stars} 星` : '']];
  });
  return { rows: rows.slice(0, 8), label: '开源项目热榜 · 选读' };
}

function parseV2ex(xml) {
  const items = [...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)];
  const rows = items.flatMap(([, , item], index) => {
    const title = plainText(item.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '');
    const link = item.match(/<link\b[^>]*href=["']([^"']+)["']/i)?.[1]
      ?? item.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i)?.[1] ?? '';
    const topic = link.match(/(?:https:\/\/(?:www\.|global\.)?v2ex\.com)?\/t\/(\d+)/i)?.[1];
    if (!topic || !title) return [];
    return [[index + 1, title, `https://www.v2ex.com/t/${topic}`, '']];
  });
  return { rows: rows.slice(0, 10), label: '前一日最热话题 · UTC 日榜' };
}

function parsePapers(json) {
  const items = JSON.parse(json);
  if (!Array.isArray(items)) return { rows: [] };
  const rows = items.slice(0, 6).flatMap(({ paper }, index) => {
    if (!paper?.title || !/^\d{4}\.\d{4,5}$/.test(paper.id)) return [];
    const meta = Number.isInteger(paper.upvotes) ? `${paper.upvotes} 赞` : '';
    return [[index + 1, paper.title, `https://huggingface.co/papers/${paper.id}`, meta]];
  });
  return { rows, label: '每日论文 · 官方列表顺序', sourceUrl: 'https://huggingface.co/papers' };
}

const providers = {
  github: { url: 'https://github.com/trending?since=daily', parse: parseGitHub },
  v2ex: { url: 'https://www.v2ex.com/feed/tab/hot.xml', parse: parseV2ex },
  papers: { url: 'https://huggingface.co/api/daily_papers', parse: parsePapers },
};
const pages = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/rankings.js', { file: 'rankings.js', type: 'text/javascript; charset=utf-8' }],
  ['/workbench.js', { file: 'workbench.js', type: 'text/javascript; charset=utf-8' }],
]);

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(value));
}

async function receiveAi(req, res) {
  if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();
  if (req.headers.origin !== origin) return json(res, 403, { error: '请从本机应用页面提交。' });
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
    return json(res, 415, { error: '需要 JSON 请求。' });
  }
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 65536) {
        json(res, 413, { error: '请求过长，请缩短材料。' });
        return;
      }
      chunks.push(chunk);
    }
    const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    json(res, 200, await runAi(input));
  } catch (error) {
    if (error instanceof RequestError) return json(res, error.status, { error: error.message });
    if (error instanceof SyntaxError) return json(res, 400, { error: '请求不是有效 JSON。' });
    json(res, 500, { error: '本地服务处理失败。' });
  }
}

async function serve(req, res) {
  const requestUrl = new URL(req.url, origin);
  const { pathname } = requestUrl;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://hacker-news.firebaseio.com; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
  if (req.headers.host !== `${host}:${port}` || requestUrl.origin !== origin) {
    res.writeHead(421).end();
    return;
  }
  if (pathname === '/api/ai') {
    await receiveAi(req, res);
    return;
  }
  if (req.method !== 'GET') {
    res.writeHead(405).end();
    return;
  }
  const page = pages.get(pathname);
  if (page) {
    const contents = await readFile(join(__dirname, 'public', page.file));
    res.writeHead(200, { 'Content-Type': page.type }).end(contents);
    return;
  }
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' }).end('voices-hotlists');
    return;
  }
  const id = pathname.match(/^\/api\/rankings\/(github|v2ex|papers)$/)?.[1];
  if (!id) {
    res.writeHead(404).end();
    return;
  }
  try {
    const provider = providers[id];
    const data = provider.parse(await readPublicPage(provider.url));
    if (data.rows.length === 0) throw new Error('Empty ranking');
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(data));
  } catch {
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' }).end('{"error":"ranking unavailable"}');
  }
}

if (require.main === module) {
  const server = http.createServer((req, res) => {
    serve(req, res).catch(() => res.writeHead(500).end());
  });
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? `Local port already in use. Check ${origin}/` : error.message);
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    console.log(`Firsthand Feed: ${origin}/`);
  });
}

module.exports = { parseGitHub, parseV2ex, parsePapers };
