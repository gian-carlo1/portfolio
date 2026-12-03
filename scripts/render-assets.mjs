// Renders the English and Italian CV PDFs, link-preview image and touch icon into public/ from the production build: `npm run assets:render`.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const ROOT = 'dist/portfolio/browser';
/** Each prerendered CV page and the PDF it is saved as; keep in step with `cvPdfPath` in each `portfolio.ts` under `src/app/data`. */
const CV_PDFS = [
  { route: '/cv', pdf: 'public/Gian-Carlo-Guidotti-CV.pdf' },
  { route: '/it/cv', pdf: 'public/Gian-Carlo-Guidotti-CV-IT.pdf' },
];
const OG_IMAGE = 'public/og-image.png';
const TOUCH_ICON = 'public/apple-touch-icon.png';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

for (const { route } of CV_PDFS) {
  if (!existsSync(join(ROOT, route, 'index.html'))) {
    console.error(`No prerendered ${route} in ${ROOT}. Run \`npm run build\` first.`);
    process.exit(1);
  }
}

const server = createServer((req, res) => {
  let file = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) file = join(ROOT, 'index.csr.html');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}`;

// CHROMIUM_PATH points at a system Chromium when Playwright's own browser is not installed.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const page = await browser.newPage({ colorScheme: 'light' });
  await page.emulateMedia({ media: 'print' });
  for (const { route, pdf } of CV_PDFS) {
    await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    await page.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log(`Wrote ${pdf}`);
  }

  const card = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await card.setContent(ogCard());
  await card.screenshot({ path: OG_IMAGE });
  console.log(`Wrote ${OG_IMAGE}`);

  const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
  const svg = readFileSync('public/favicon.svg', 'utf8').replace('rx="14"', 'rx="0"');
  await icon.setContent(`<body style="margin:0">${svg.replace('<svg ', '<svg width="180" height="180" ')}</body>`);
  await icon.screenshot({ path: TOUCH_ICON });
  console.log(`Wrote ${TOUCH_ICON}`);
} finally {
  await browser.close();
  server.close();
}

/** Link-preview card in the site's palette; system fonts keep it reproducible offline. */
function ogCard() {
  return `<!doctype html><html><body style="margin:0">
  <div style="box-sizing:border-box;width:1200px;height:630px;padding:80px 90px;display:flex;flex-direction:column;justify-content:space-between;
    background:radial-gradient(circle at 85% 15%,#2e1f52 0,#13111c 55%);color:#f5f3ff;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif">
    <div style="display:flex;align-items:center;gap:18px">
      <div style="width:64px;height:64px;border-radius:16px;background:#c084fc;color:#13111c;display:grid;place-items:center;font-weight:800;font-size:28px">GG</div>
      <div style="font-size:24px;color:#a5a1b8;font-weight:600">Portfolio · Rome, Italy</div>
    </div>
    <div>
      <div style="font-size:84px;font-weight:800;letter-spacing:-2px;line-height:1.05">Gian Carlo Guidotti</div>
      <div style="margin-top:18px;font-size:38px;color:#c084fc;font-weight:700">Senior Frontend Developer</div>
      <div style="margin-top:14px;font-size:28px;color:#a5a1b8">Angular · TypeScript · Micro-frontends · Signals</div>
    </div>
    <div style="display:flex;gap:14px;font-size:22px;font-weight:600">
      <span style="padding:8px 18px;border:2px solid #3d3654;border-radius:999px">5+ years</span>
      <span style="padding:8px 18px;border:2px solid #3d3654;border-radius:999px">Frontend Lead</span>
      <span style="padding:8px 18px;border:2px solid #34d399;color:#34d399;border-radius:999px">Open to new roles</span>
    </div>
  </div></body></html>`;
}
