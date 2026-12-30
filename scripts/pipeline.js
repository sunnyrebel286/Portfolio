const fs = require('fs');
const http = require('http');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const INDEX_HTML_PATH = path.join(ROOT_DIR, 'index.html');
const RESUME_HTML_PATH = path.join(ROOT_DIR, 'resume.html');
const NOT_FOUND_HTML_PATH = path.join(ROOT_DIR, '404.html');
const CASE_STUDIES_DIR = path.join(ROOT_DIR, 'case-studies');
const SW_JS_PATH = path.join(ROOT_DIR, 'sw.js');
const CSS_DIR = path.join(ROOT_DIR, 'css');
const JS_DIR = path.join(ROOT_DIR, 'js');
const SCRIPTS_DIR = path.join(ROOT_DIR, 'scripts');
const IMAGES_DIR = path.join(ROOT_DIR, 'assets', 'images');
const IMAGE_BUDGET_BYTES = 200 * 1024;

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  gray: '\x1b[90m',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function header(title) {
  log(`\n${'='.repeat(64)}`, colors.cyan);
  log(`  ${title}`, `${colors.bold}${colors.cyan}`);
  log(`${'='.repeat(64)}\n`, colors.cyan);
}

function collectFiles(dir, extension) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath, extension));
    } else if (!extension || entry.name.endsWith(extension)) {
      files.push(fullPath);
    }
  }
  return files;
}

function stripStringsFromJs(source) {
  let result = '';
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      result += ' ';
      i += 1;
      while (i < source.length) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i += 1;
          break;
        }
        if (source[i] === '\n') result += '\n';
        i += 1;
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      return { hasComment: true, index: i };
    }
    if (ch === '/' && next === '*') {
      return { hasComment: true, index: i };
    }
    result += ch;
    i += 1;
  }
  return { hasComment: false, stripped: result };
}

function lineNumberAt(text, index) {
  return text.slice(0, index).split('\n').length;
}

function testNoComments() {
  log('[1/7] Checking source files contain no comments...', colors.bold);
  const violations = [];

  const htmlFiles = [
    INDEX_HTML_PATH,
    RESUME_HTML_PATH,
    NOT_FOUND_HTML_PATH,
    ...collectFiles(CASE_STUDIES_DIR, '.html'),
  ].filter((p) => fs.existsSync(p));
  for (const filePath of htmlFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const matchIndex = content.indexOf('<!--');
    if (matchIndex !== -1) {
      violations.push(`${path.relative(ROOT_DIR, filePath)}:${lineNumberAt(content, matchIndex)} (HTML comment)`);
    }
  }

  const cssFiles = collectFiles(CSS_DIR, '.css');
  for (const filePath of cssFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const matchIndex = content.indexOf('/*');
    if (matchIndex !== -1) {
      violations.push(`${path.relative(ROOT_DIR, filePath)}:${lineNumberAt(content, matchIndex)} (CSS comment)`);
    }
  }

  const jsFiles = [
    ...collectFiles(JS_DIR, '.js'),
    ...collectFiles(SCRIPTS_DIR, '.js'),
    ...(fs.existsSync(SW_JS_PATH) ? [SW_JS_PATH] : []),
  ];
  for (const filePath of jsFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const scan = stripStringsFromJs(content);
    if (scan.hasComment) {
      violations.push(`${path.relative(ROOT_DIR, filePath)}:${lineNumberAt(content, scan.index)} (JS comment)`);
    }
  }

  if (violations.length > 0) {
    throw new Error(`Comments detected in source files:\n  - ${violations.join('\n  - ')}`);
  }

  log(`  PASS: 0 comments found across ${htmlFiles.length} HTML, ${cssFiles.length} CSS, and ${jsFiles.length} JS files.`, colors.green);
}

function validateTagBalance(filePath, requiredTokens = []) {
  const html = fs.readFileSync(filePath, 'utf8');
  const lowerHtml = html.toLowerCase();
  for (const token of requiredTokens) {
    if (!lowerHtml.includes(token.toLowerCase())) {
      throw new Error(`${path.basename(filePath)} missing required token: ${token}`);
    }
  }

  const voidTags = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr', '!doctype',
  ]);
  const stack = [];
  const tagRegex = /<\/?([a-zA-Z0-9-]+)([^>]*?)>/g;
  let match;

  while ((match = tagRegex.exec(html)) !== null) {
    const [fullTag, tagName] = match;
    const lowerTag = tagName.toLowerCase();
    if (fullTag.endsWith('/>') || voidTags.has(lowerTag)) continue;

    if (fullTag.startsWith('</')) {
      const last = stack.pop();
      if (last !== lowerTag) {
        const line = lineNumberAt(html, match.index);
        throw new Error(`${path.basename(filePath)} line ${line}: expected </${last || 'none'}>, found </${lowerTag}>`);
      }
    } else {
      stack.push(lowerTag);
    }
  }

  if (stack.length > 0) {
    throw new Error(`${path.basename(filePath)} has unclosed tags: ${stack.join(', ')}`);
  }
}

function testHtmlStructure() {
  log('[2/7] Validating HTML structure and tag balance...', colors.bold);
  validateTagBalance(INDEX_HTML_PATH, [
    '<!doctype html>',
    '<html',
    '<head',
    '<body',
    'id="projects"',
    'id="experience"',
    'id="contact"',
    'application/ld+json',
    'og:image',
    'twitter:card',
  ]);
  if (fs.existsSync(RESUME_HTML_PATH)) {
    validateTagBalance(RESUME_HTML_PATH, ['<!doctype html>', '<main', 'BreadcrumbList', 'manifest.webmanifest']);
  }
  if (fs.existsSync(NOT_FOUND_HTML_PATH)) {
    validateTagBalance(NOT_FOUND_HTML_PATH, ['<!doctype html>', '<main', '404']);
  }
  const caseStudyFiles = collectFiles(CASE_STUDIES_DIR, '.html');
  for (const csPath of caseStudyFiles) {
    validateTagBalance(csPath, ['<!doctype html>', '<main', 'application/ld+json', 'CreativeWork', 'og:image']);
  }
  log(`  PASS: index.html, 404.html, and ${caseStudyFiles.length} case study pages are balanced with SEO markup.`, colors.green);
}

function testInternalAnchors() {
  log('[3/7] Validating internal anchor links...', colors.bold);
  const html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
  const existingIds = new Set();
  for (const match of html.matchAll(/\sid=["']([^"']+)["']/g)) {
    existingIds.add(match[1]);
  }

  const verified = [];
  for (const match of html.matchAll(/href=["']#([^"']+)["']/g)) {
    const targetId = match[1];
    if (!existingIds.has(targetId)) {
      throw new Error(`Broken anchor link href="#${targetId}"`);
    }
    verified.push(targetId);
  }
  log(`  PASS: All ${verified.length} internal anchors target valid element IDs.`, colors.green);
}

function testAssetsAndImageBudget() {
  log('[4/7] Validating referenced assets and 200 KB image budget...', colors.bold);
  const html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
  const refs = new Set();
  for (const match of html.matchAll(/(?:src|href|srcset)=["'](assets\/[^"'\s]+|css\/[^"']+|js\/[^"']+)["']/g)) {
    refs.add(match[1]);
  }

  for (const relPath of refs) {
    const fullPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Missing referenced file: ${relPath}`);
    }
    if (fs.statSync(fullPath).size === 0) {
      throw new Error(`Empty referenced file: ${relPath}`);
    }
  }

  const images = collectFiles(IMAGES_DIR).filter((p) => /\.(png|jpe?g|webp|avif|gif)$/i.test(p));
  const oversized = [];
  for (const imagePath of images) {
    const size = fs.statSync(imagePath).size;
    const rel = path.relative(ROOT_DIR, imagePath);
    log(`    - ${rel} (${(size / 1024).toFixed(1)} KB)`, colors.gray);
    if (size > IMAGE_BUDGET_BYTES) {
      oversized.push(`${rel} (${(size / 1024).toFixed(1)} KB > 200 KB)`);
    }
  }

  if (oversized.length > 0) {
    throw new Error(`Image budget exceeded:\n  - ${oversized.join('\n  - ')}`);
  }

  log(`  PASS: All ${refs.size} referenced assets exist and all ${images.length} images are <= 200 KB.`, colors.green);
}

function testJavaScriptSyntax() {
  log('[5/7] Checking JavaScript syntax and 80 KB JS budget...', colors.bold);
  const appJsFiles = collectFiles(JS_DIR, '.js');
  const allJsFiles = [
    ...appJsFiles,
    ...collectFiles(SCRIPTS_DIR, '.js'),
    ...(fs.existsSync(SW_JS_PATH) ? [SW_JS_PATH] : []),
  ];
  for (const filePath of allJsFiles) {
    execSync(`node --check "${filePath}"`, { stdio: 'pipe' });
  }
  const totalAppJsBytes = appJsFiles.reduce((sum, p) => sum + fs.statSync(p).size, 0);
  const totalAppJsKb = totalAppJsBytes / 1024;
  if (totalAppJsBytes > 80 * 1024) {
    throw new Error(`Total JS budget exceeded: ${totalAppJsKb.toFixed(1)} KB > 80 KB`);
  }
  log(`  PASS: ${allJsFiles.length} JS files valid; app JS total is ${totalAppJsKb.toFixed(1)} KB (<= 80 KB).`, colors.green);
}

async function testExternalLinks(required) {
  log('[6/7] Checking external links return HTTP 200...', colors.bold);
  const html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
  const urls = new Set();
  for (const match of html.matchAll(/<[^>]+href=["'](https?:\/\/[^"']+)["'][^>]*>/gi)) {
    const [fullTag, url] = match;
    if (/rel=["']preconnect["']/i.test(fullTag)) continue;
    urls.add(url);
  }

  const failures = [];
  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const botGuardedHosts = /(linkedin|instagram|twitter|leetcode)\.com|(^|\.|\/\/)x\.com(\/|$)/i;
      const botGuardStatuses = new Set([401, 403, 429, 999]);
      if (botGuardStatuses.has(response.status) && botGuardedHosts.test(url)) {
        log(`    WARN ${response.status} ${url} (automated request blocked by host)`, colors.yellow);
      } else if (response.status !== 200) {
        failures.push(`${response.status} ${url}`);
      } else {
        log(`    200 ${url}`, colors.gray);
      }
    } catch (err) {
      failures.push(`ERR ${url} (${err.message})`);
    }
  }

  if (failures.length > 0) {
    if (!required) {
      log(`  SKIP: External link check could not verify all URLs (offline or blocked): ${failures.length} failed.`, colors.yellow);
      return;
    }
    throw new Error(`External links failed:\n  - ${failures.join('\n  - ')}`);
  }

  log(`  PASS: All ${urls.size} external links returned HTTP 200.`, colors.green);
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let filePath = path.join(ROOT_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (!filePath.startsWith(ROOT_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(ROOT_DIR, '404.html');
        res.statusCode = 404;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, url: `http://127.0.0.1:${address.port}/` });
    });
  });
}

async function runPlaywrightSmokeTest() {
  log('[7/7] Running Playwright smoke test (375, 768, 1366 px)...', colors.bold);
  let playwright;
  try {
    playwright = require('playwright');
  } catch {
    log('  SKIP: playwright package not installed locally; install in CI or dev environment to run browser smoke checks.', colors.yellow);
    return;
  }

  const { server, url } = await startStaticServer();
  const browser = await playwright.chromium.launch({ headless: true });

  try {
    const viewports = [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1366, height: 768 },
    ];

    for (const vp of viewports) {
      const context = await browser.newContext({ viewport: vp });
      const page = await context.newPage();
      const consoleErrors = [];
      const failedRequests = [];

      page.on('console', (msg) => {
        if (msg.type() !== 'error') return;
        const locationUrl = msg.location()?.url || '';
        if (locationUrl.startsWith(url)) {
          consoleErrors.push(msg.text());
        }
      });
      page.on('requestfailed', (req) => {
        if (req.url().startsWith(url)) failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
      });

      await page.goto(url, { waitUntil: 'networkidle' });

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overflow) {
        throw new Error(`Horizontal overflow detected at ${vp.width}px`);
      }
      if (consoleErrors.length > 0) {
        throw new Error(`Console errors at ${vp.width}px: ${consoleErrors.join('; ')}`);
      }
      if (failedRequests.length > 0) {
        throw new Error(`Failed local requests at ${vp.width}px: ${failedRequests.join('; ')}`);
      }

      if (vp.width === 375) {
        const smallTargets = await page.evaluate(() => {
          const items = Array.from(document.querySelectorAll('a, button'));
          const issues = [];
          for (const el of items) {
            const style = window.getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden' || el.closest('[hidden]')) continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.height < 43.5 || rect.width < 43.5) {
              issues.push(`${el.tagName} "${(el.textContent || '').trim().slice(0, 24)}" (${Math.round(rect.width)}x${Math.round(rect.height)})`);
            }
          }
          return issues;
        });
        if (smallTargets.length > 0) {
          throw new Error(`Tap targets below 44px at 375px: ${smallTargets.join(', ')}`);
        }
      }

      if (vp.width === 1366) {
        const checkContrast = async (themeName) => {
          const lowContrast = await page.evaluate(() => {
            const parseRgb = (str) => {
              const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
              if (!m) return null;
              return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
            };
            const relLum = ({ r, g, b }) => {
              const f = (c) => {
                const v = c / 255;
                return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
              };
              return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
            };
            const ratio = (c1, c2) => {
              const l1 = relLum(c1);
              const l2 = relLum(c2);
              return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
            };
            const effectiveBg = (el) => {
              let node = el;
              while (node && node.nodeType === 1) {
                const bg = parseRgb(window.getComputedStyle(node).backgroundColor);
                if (bg && bg.a >= 0.85) return bg;
                node = node.parentElement;
              }
              return { r: 11, g: 16, b: 32, a: 1 };
            };
            const fails = [];
            for (const el of document.querySelectorAll('.code-panel button, .code-panel a, .button--gold, .button--primary')) {
              const style = window.getComputedStyle(el);
              if (style.display === 'none' || style.visibility === 'hidden' || el.closest('[hidden]')) continue;
              const fg = parseRgb(style.color);
              const bg = effectiveBg(el);
              if (fg && bg) {
                const cr = ratio(fg, bg);
                if (cr < 4.5) {
                  fails.push(`${el.id || el.textContent.trim().slice(0, 20)} (${cr.toFixed(2)}:1)`);
                }
              }
            }
            return fails;
          });
          if (lowContrast.length > 0) {
            throw new Error(`Low contrast controls in ${themeName} theme: ${lowContrast.join(', ')}`);
          }
        };

        await checkContrast('initial');

        const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme);
        await page.click('#theme-toggle');
        const toggledTheme = await page.evaluate(() => document.documentElement.dataset.theme);
        if (initialTheme === toggledTheme) {
          throw new Error('Theme toggle did not update data-theme');
        }
        await checkContrast('toggled');

        await page.click('.filter-tab[data-filter="databases"]');
        const hiddenBackend = await page.evaluate(() => document.querySelector('.skill-card[data-category="backend"]')?.hasAttribute('hidden'));
        if (!hiddenBackend) {
          throw new Error('Skills filter tab did not hide non-matching categories');
        }
        await page.click('.filter-tab[data-filter="all"]');

        await page.click('.code-tab[data-tab="service"]');
        await page.waitForSelector('.code-pane[data-pane="service"]:not([hidden])', { timeout: 5000 });
        await page.click('#copy-code-btn');
        await page.waitForSelector('#toast:not([hidden])', { timeout: 5000 });

        await page.click('#run-sim-btn');
        await page.waitForSelector('#sim-output:not([hidden])', { timeout: 5000 });

        await page.locator('#playground').scrollIntoViewIfNeeded();
        await page.waitForSelector('#pg-canvas-particles', { timeout: 5000 });
        await page.click('#pg-tab-object');
        await page.waitForSelector('#pg-pane-object:not([hidden])', { timeout: 5000 });
        await page.click('#pg-tab-gen');
        await page.waitForSelector('#pg-pane-gen:not([hidden])', { timeout: 5000 });

        await page.click('button[data-lightbox="typesider"]');
        await page.waitForSelector('#lightbox:not([hidden])', { timeout: 5000 });
        const lbLoaded = await page.evaluate(() => {
          const img = document.querySelector('#lightbox-image');
          return Boolean(img && img.complete && img.naturalWidth > 0);
        });
        if (!lbLoaded) {
          throw new Error('Lightbox image did not finish loading when opened');
        }
        await page.keyboard.press('Escape');
        await page.waitForSelector('#lightbox[hidden]', { state: 'attached', timeout: 5000 });

        await page.click('#contact-form button[type="submit"]');
        await page.waitForSelector('#name-error:not([hidden])', { timeout: 5000 });

        await page.click('#copy-email-btn');
        await page.waitForSelector('#toast:not([hidden])', { timeout: 5000 });

        await page.keyboard.press('Tab');

        await page.locator('#rewards-lab').scrollIntoViewIfNeeded();
        await page.waitForFunction(() => Boolean(document.querySelector('#elig-result')?.textContent?.trim()), { timeout: 5000 });
        const beforeElig = await page.evaluate(() => document.querySelector('#elig-result')?.textContent || '');
        await page.locator('#elig-required').fill('6');
        await page.locator('#elig-required').dispatchEvent('input');
        const afterElig = await page.evaluate(() => document.querySelector('#elig-result')?.textContent || '');
        if (beforeElig === afterElig) {
          throw new Error('Eligibility demo output did not change when controls changed');
        }

        const serverBefore = await page.evaluate(() => document.querySelector('#tamper-server-time')?.textContent || '');
        const deviceBefore = await page.evaluate(() => document.querySelector('#tamper-device-time')?.textContent || '');
        await page.click('#tamper-forward');
        const serverAfter = await page.evaluate(() => document.querySelector('#tamper-server-time')?.textContent || '');
        const deviceAfter = await page.evaluate(() => document.querySelector('#tamper-device-time')?.textContent || '');
        if (deviceBefore === deviceAfter || serverBefore.slice(0, 11) !== serverAfter.slice(0, 11)) {
          throw new Error('Time-tamper demo did not isolate device clock from server time');
        }

        await page.click('#api-send-btn');
        const s200 = await page.evaluate(() => document.querySelector('#api-response-status')?.textContent || '');
        if (!s200.includes('200')) throw new Error(`Expected 200 mock, got: ${s200}`);
        await page.click('#api-preset-400');
        const s400 = await page.evaluate(() => document.querySelector('#api-response-status')?.textContent || '');
        if (!s400.includes('400')) throw new Error(`Expected 400 mock, got: ${s400}`);
        await page.click('#api-preset-404');
        const s404 = await page.evaluate(() => document.querySelector('#api-response-status')?.textContent || '');
        if (!s404.includes('404')) throw new Error(`Expected 404 mock, got: ${s404}`);

        await page.keyboard.press('Control+k');
        await page.waitForSelector('#command-palette:not([hidden])', { timeout: 5000 });
        await page.fill('#palette-input', 'typesider');
        const optCount = await page.locator('#palette-listbox [role="option"]').count();
        if (optCount === 0) throw new Error('Command palette filter returned no matches');
        await page.keyboard.press('Escape');
        await page.waitForSelector('#command-palette[hidden]', { state: 'attached', timeout: 5000 });

        await page.click('#terminal-trigger');
        await page.waitForSelector('#terminal-modal:not([hidden])', { timeout: 5000 });
        await page.fill('#terminal-input', 'help');
        await page.press('#terminal-input', 'Enter');
        await page.fill('#terminal-input', 'unknowncmd');
        await page.press('#terminal-input', 'Enter');
        const termText = await page.evaluate(() => document.querySelector('#terminal-output')?.textContent || '');
        if (!termText.includes('Available commands') || !termText.includes('Unknown command')) {
          throw new Error('Terminal did not respond to help and unknown commands');
        }
        await page.keyboard.press('Escape');
        await page.waitForSelector('#terminal-modal[hidden]', { state: 'attached', timeout: 5000 });

        const swSupported = await page.evaluate(async () => {
          if (!('serviceWorker' in navigator)) return false;
          const reg = await navigator.serviceWorker.getRegistration();
          return Boolean(reg);
        });
        if (!swSupported) {
          throw new Error('Service worker was not registered');
        }

        const [download] = await Promise.all([
          page.waitForEvent('download'),
          page.click('#save-contact-btn'),
        ]);
        const vcfPath = await download.path();
        if (vcfPath) {
          const vcf = fs.readFileSync(vcfPath, 'utf8');
          if (!vcf.includes('BEGIN:VCARD') || !vcf.includes('END:VCARD')) {
            throw new Error('Generated vCard is missing BEGIN:VCARD or END:VCARD');
          }
        }

        const resumeRes = await page.goto(`${url}resume.html`, { waitUntil: 'networkidle' });
        if (!resumeRes || resumeRes.status() !== 200) {
          throw new Error('resume.html failed to load');
        }
        await page.emulateMedia({ media: 'print' });
        const navHiddenInPrint = await page.evaluate(() => {
          const hdr = document.querySelector('.site-header');
          return !hdr || window.getComputedStyle(hdr).display === 'none';
        });
        await page.emulateMedia({ media: 'screen' });
        if (!navHiddenInPrint) {
          throw new Error('Print CSS did not hide .site-header on resume.html');
        }

        for (const csRoute of ['case-studies/typesider.html', 'case-studies/hoossh.html']) {
          const res = await page.goto(`${url}${csRoute}`, { waitUntil: 'networkidle' });
          if (!res || res.status() !== 200) {
            throw new Error(`Case study route failed to load: ${csRoute}`);
          }
          const csOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          if (csOverflow) {
            throw new Error(`Horizontal overflow on ${csRoute} at 1366px`);
          }
        }
      }

      await context.close();
    }

    log('  PASS: Playwright smoke test passed across 375, 768, and 1366 px viewports.', colors.green);
  } finally {
    await browser.close();
    server.close();
  }
}

async function run() {
  header('SANI KUMAR PORTFOLIO - QUALITY GATE PIPELINE');
  const args = new Set(process.argv.slice(2));
  const requireLinks = args.has('--check-links') || Boolean(process.env.CI);

  try {
    testNoComments();
    testHtmlStructure();
    testInternalAnchors();
    testAssetsAndImageBudget();
    testJavaScriptSyntax();
    await testExternalLinks(requireLinks);
    await runPlaywrightSmokeTest();

    log('\nALL QUALITY CHECKS COMPLETED.', `${colors.bold}${colors.green}`);
  } catch (err) {
    log(`\nPIPELINE FAILED: ${err.message}\n`, `${colors.bold}${colors.red}`);
    process.exit(1);
  }
}

run();
