/**
 * Serve clean, synced Markdown for any public peptidelabtest.org HTML route when
 * requested with `Accept: text/markdown`. Fetches the same-origin HTML with
 * `Accept: text/html` so it stays 100% in sync with the deployed static build.
 */
const ORIGIN = 'https://www.peptidelabtest.org';

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&middot;/gi, '·')
    .replace(/&euro;/gi, '€')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

function stripTags(s) {
  return decodeEntities(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function htmlToMarkdown(html, url) {
  const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descM = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  const canonM = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i);
  const langM = html.match(/<html[^>]+lang="([^"]*)"/i);
  const mainM = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);

  const title = titleM ? stripTags(titleM[1]) : 'PeptideLabIndex';
  const desc = descM ? decodeEntities(descM[1]).trim() : '';
  const canonical = canonM ? canonM[1] : url;
  const lang = langM ? langM[1] : 'en';

  let body = mainM ? mainM[1] : html;
  body = body
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '');

  // Convert tables to simple markdown tables
  body = body.replace(/<table\b[\s\S]*?<\/table>/gi, (tbl) => {
    const rows = [];
    const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    let tr;
    while ((tr = trRe.exec(tbl)) !== null) {
      const cells = [];
      const cellRe = /<(?:th|td)\b[^>]*>([\s\S]*?)<\/(?:th|td)>/gi;
      let c;
      while ((c = cellRe.exec(tr[1])) !== null) {
        cells.push(stripTags(c[1]).replace(/\|/g, '\\|'));
      }
      if (cells.length) rows.push(cells);
    }
    if (!rows.length) return '';
    const head = '| ' + rows[0].join(' | ') + ' |';
    const sep = '| ' + rows[0].map(() => '---').join(' | ') + ' |';
    const rest = rows.slice(1).map((r) => '| ' + r.join(' | ') + ' |');
    return '\n\n' + [head, sep, ...rest].join('\n') + '\n\n';
  });

  // Links (preserve relative -> absolute)
  body = body.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, txt) => {
    const label = stripTags(txt);
    if (!label) return '';
    const abs = href.startsWith('http') || href.startsWith('mailto:') ? href : `${ORIGIN}${href.startsWith('/') ? '' : '/'}${href}`;
    return `[${label}](${abs})`;
  });

  // Headings, lists, paragraphs
  body = body
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, (_, x) => `\n\n# ${stripTags(x)}\n\n`)
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_, x) => `\n\n## ${stripTags(x)}\n\n`)
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, (_, x) => `\n\n### ${stripTags(x)}\n\n`)
    .replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, (_, x) => `\n\n#### ${stripTags(x)}\n\n`)
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, x) => `\n- ${stripTags(x)}`)
    .replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_, x) => `\n\n${stripTags(x)}\n\n`)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  body = decodeEntities(body)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const header = [
    `# ${title}`,
    '',
    desc ? `> ${desc}` : null,
    '',
    `- Source: ${canonical}`,
    `- Language: ${lang}`,
    `- MCP Server: ${ORIGIN}/.well-known/mcp.json`,
    `- OpenAPI: ${ORIGIN}/openapi.json`,
    '',
    '---',
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');

  return header + body + '\n';
}

export default async function handler(req, res) {
  res.setHeader('Vary', 'Accept');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');

  let rawPath = String(req.query?.path || '/');
  if (!rawPath.startsWith('/')) rawPath = '/' + rawPath;
  // Prevent SSRF or path traversal
  if (rawPath.includes('..') || rawPath.startsWith('//') || rawPath.startsWith('/api/')) {
    return res.status(400).send('Invalid path');
  }

  const targetUrl = `${ORIGIN}${rawPath}`;
  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'User-Agent': 'PeptideLabIndex-Markdown-Negotiator/1.0',
      },
      redirect: 'follow',
    });
    if (!upstream.ok) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      return res.status(upstream.status).send(`# HTTP ${upstream.status}\n\nResource not found: ${targetUrl}\n`);
    }
    const ct = upstream.headers.get('content-type') || '';
    const html = await upstream.text();
    if (!ct.includes('text/html')) {
      res.setHeader('Content-Type', ct || 'text/plain; charset=utf-8');
      return res.status(200).send(html);
    }
    const md = htmlToMarkdown(html, upstream.url || targetUrl);
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    return res.status(200).send(md);
  } catch (err) {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    return res.status(502).send(`# Upstream Error\n\n${String(err?.message || err)}\n`);
  }
}
