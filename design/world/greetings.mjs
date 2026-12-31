// Sets each greeting in a proper typeface for its script (open licences, from Google Fonts) and saves it as a
// black and white picture. greetings.py turns those into 3D letters.   node greetings.mjs <folder with playwright-core>
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)(join(process.argv[2], 'playwright-core'));
const words = [
  ['hello', 'Hello', 'Notch'],
  ['hindi', 'नमस्ते', 'Anek Devanagari'],
  ['odia', 'ନମସ୍କାର', 'Anek Odia'],
  ['spanish', 'Hola', 'Notch'],
  ['japanese', 'こんにちは', 'M PLUS 1'],
  ['french', 'Bonjour', 'Notch'],
  ['tamil', 'வணக்கம்', 'Anek Tamil'],
  ['italian', 'Ciao', 'Notch'],
  ['arabic', 'سلام', 'Noto Kufi Arabic'],
  ['korean', '안녕하세요', 'Noto Sans KR'],
  ['bengali', 'নমস্কার', 'Anek Bangla'],
  ['chinese', '你好', 'Noto Sans SC'],
  ['russian', 'Привет', 'Golos Text'],
  ['portuguese', 'Olá', 'Notch'],
];
const families = [...new Set(words.map((w) => w[2]))].filter((f) => f !== 'Notch');
const css = families.map((f) => `family=${f.replace(/ /g, '+')}:wght@800`).join('&');
const notch = pathToFileURL(join(here, 'tex/notch.ttf')).href;
mkdirSync(join(here, 'out/words'), { recursive: true });
const page_ = join(here, 'out/words/page.html');
writeFileSync(page_, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${css}"><style>
@font-face{font-family:Notch;src:url(${notch})} body{margin:0;background:#000;color:#fff} div{display:inline-block;padding:90px 70px;font-size:400px;line-height:1.35;font-weight:800;white-space:nowrap;letter-spacing:-.01em}</style>
${words.map(([id, text, family]) => `<div id="${id}" style="font-family:'${family}'${family === 'Notch' ? ';letter-spacing:-.035em;font-weight:400' : ''}">${text}</div><br>`).join('')}`);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 3000, height: 1000 } });
await page.goto(pathToFileURL(page_).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
console.log(await page.evaluate((all) => all.map(([id, , f]) => `${id}:${document.fonts.check(`800 40px "${f}"`)}`).join(' '), words));
for (const [id] of words) await page.locator(`#${id}`).screenshot({ path: join(here, 'out/words', `${id}.png`) });
writeFileSync(join(here, 'out/words/list.json'), JSON.stringify(words.map((w) => w[0])));
await browser.close();
