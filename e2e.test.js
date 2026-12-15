const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = __dirname;

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function isLocalRef(ref) {
  if (!ref) return false;
  if (ref.startsWith('#')) return false;
  if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) return false;
  return true;
}

async function runTests() {
  console.log('Starting repository verification tests...');

  const html = readRepoFile('index.html');
  const appJs = readRepoFile('app.js');

  const runtimeErrors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (err) => runtimeErrors.push(err));

  const dom = new JSDOM(html, {
    url: 'https://pellenybe.github.io/',
    runScripts: 'dangerously',
    virtualConsole
  });

  const { window } = dom;
  const { document } = window;

  window.addEventListener('error', (event) => {
    runtimeErrors.push(event.error || new Error(event.message));
  });

  if (document.readyState === 'loading') {
    await new Promise((resolve) => {
      document.addEventListener('DOMContentLoaded', resolve, { once: true });
    });
  }

  // Evaluate app.js in the JSDOM window
  window.eval(appJs);

  assert.equal(runtimeErrors.length, 0, `Unexpected runtime errors: ${runtimeErrors.map((e) => e.message).join('; ')}`);
  console.log('✓ app.js executed with zero runtime errors');

  // 1. Core structure and profile alignment
  assert.ok(document.title.includes('Pelle Nyberg'), 'Title must include Pelle Nyberg');
  assert.ok(document.querySelector('.hero'), 'Hero section missing');
  assert.ok(document.getElementById('gapbot-3d-container'), 'GAPbot showcase container missing');
  assert.ok(document.getElementById('web3-demo'), 'Web3/PQC sandbox missing');
  assert.ok(document.getElementById('connect-wallet-btn'), 'Connect wallet button missing');
  assert.ok(document.getElementById('projects'), 'Projects section missing');
  assert.ok(document.getElementById('insights'), 'Insights section missing');

  const blogCards = document.querySelectorAll('#blog-grid .feature-card');
  assert.ok(blogCards.length >= 3, `Expected at least 3 blog cards, found ${blogCards.length}`);
  assert.ok(!html.includes('lh3.googleusercontent.com'), 'External placeholder image URL should not be present');
  console.log(`✓ Core HTML sections and ${blogCards.length} blog cards verified`);

  // 2. Local assets & links verification
  const localRefs = [];
  document.querySelectorAll('img[src], script[src]').forEach((el) => {
    const val = el.getAttribute('src');
    if (isLocalRef(val)) localRefs.push(val);
  });
  document.querySelectorAll('link[href], a[href]').forEach((el) => {
    const val = el.getAttribute('href');
    assert.notEqual(val, '#', `Placeholder href="#" found on element: ${el.outerHTML}`);
    if (isLocalRef(val)) localRefs.push(val);
  });

  for (const ref of localRefs) {
    const cleanPath = ref.split('#')[0].split('?')[0];
    const fullPath = path.join(ROOT, cleanPath);
    assert.ok(fs.existsSync(fullPath), `Referenced local asset missing on disk: ${cleanPath}`);
  }
  console.log(`✓ Verified ${localRefs.length} local asset/link references exist on disk`);

  // 3. Interactive DOM behaviors
  // 3a. Mobile menu toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  assert.equal(menuBtn.getAttribute('aria-expanded'), 'false');
  assert.ok(drawer.classList.contains('hidden'));
  menuBtn.click();
  assert.equal(menuBtn.getAttribute('aria-expanded'), 'true');
  assert.ok(!drawer.classList.contains('hidden'));
  menuBtn.click();
  assert.equal(menuBtn.getAttribute('aria-expanded'), 'false');

  // 3b. GAPbot showcase view switcher
  const bridgeBtn = document.querySelector('[data-gap-mode="bridge"]');
  const gapImg = document.getElementById('gapbot-showcase-img');
  const gapStatus = document.getElementById('gapbot-status-label');
  bridgeBtn.click();
  assert.equal(bridgeBtn.getAttribute('aria-pressed'), 'true');
  assert.ok(gapImg.getAttribute('src').includes('gap_digital_bridge'), 'GAP image did not update on click');
  assert.ok(gapStatus.textContent.includes('IOT BRIDGE'), 'GAP status HUD did not update on click');

  // 3c. PQC / Web3 protocol switcher & wallet toggle
  const ethBtn = document.querySelector('[data-protocol-mode="ethereum"]');
  const protoTarget = document.getElementById('proto-target');
  ethBtn.click();
  assert.equal(ethBtn.getAttribute('aria-pressed'), 'true');
  assert.ok(protoTarget.textContent.includes('Ethereum Mainnet'), 'Protocol target did not update');

  const connectBtn = document.getElementById('connect-wallet-btn');
  assert.equal(connectBtn.getAttribute('aria-pressed'), 'false');
  connectBtn.click();
  assert.equal(connectBtn.getAttribute('aria-pressed'), 'true');
  assert.ok(connectBtn.textContent.includes('0x7a2C...5F10'), 'Wallet button label did not update');

  // 3d. Project category filtering
  const quantumBtn = document.querySelector('[data-project-filter="quantum"]');
  const allBtn = document.querySelector('[data-project-filter="all"]');
  const projectCards = Array.from(document.querySelectorAll('#projects-grid [data-category]'));
  const projectsCount = document.getElementById('projects-count');

  quantumBtn.click();
  const visibleQuantum = projectCards.filter((card) => !card.classList.contains('hidden'));
  assert.equal(visibleQuantum.length, 3, `Expected 3 quantum projects, found ${visibleQuantum.length}`);
  assert.ok(projectsCount.textContent.includes('3 of 8'));

  allBtn.click();
  const visibleAll = projectCards.filter((card) => !card.classList.contains('hidden'));
  assert.equal(visibleAll.length, projectCards.length);
  console.log('✓ Interactive DOM controls verified');

  // 4. Blogs JSON & rendered HTML output
  const blogs = JSON.parse(readRepoFile('blogs.json'));
  assert.ok(Array.isArray(blogs) && blogs.length >= 3, 'blogs.json must contain at least 3 entries');
  for (const post of blogs) {
    assert.ok(post.title && post.link, 'Blog entry must have title and link');
    const postPath = path.join(ROOT, post.link);
    assert.ok(fs.existsSync(postPath), `Generated blog page missing: ${post.link}`);
    const postHtml = fs.readFileSync(postPath, 'utf8');
    assert.ok(postHtml.includes(post.title), `Generated blog page missing title: ${post.link}`);
    assert.ok(!postHtml.includes('var(--text-primary)'), `Legacy CSS variable found in ${post.link}`);
  }
  console.log(`✓ Verified ${blogs.length} generated blog posts`);

  // 5. Build artifacts in dist/
  for (const distPath of [
    'dist/index.html',
    'dist/styles.css',
    'dist/app.js',
    'dist/blogs.json',
    'dist/blogs_out',
    'dist/manifest.json',
    'dist/sw.js',
    'dist/sitemap.xml',
    'dist/robots.txt'
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, distPath)), `Expected build output missing: ${distPath}`);
  }
  console.log('✓ Build output in dist/ verified');

  // 6. GitHub Dependabot & CI workflow configs
  for (const cfg of [
    '.github/dependabot.yml',
    '.github/workflows/ci.yml',
    '.github/workflows/lighthouse.yml'
  ]) {
    const fullCfg = path.join(ROOT, cfg);
    assert.ok(fs.existsSync(fullCfg), `Missing config file: ${cfg}`);
    assert.ok(fs.statSync(fullCfg).size > 0, `Empty config file: ${cfg}`);
  }
  console.log('✓ GitHub Dependabot and CI workflow configurations verified');
  console.log('All verification tests passed successfully!');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
