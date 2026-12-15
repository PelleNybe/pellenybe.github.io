const fs = require('fs');
const path = require('path');
const { minify } = require('html-minifier-terser');
const CleanCSS = require('clean-css');
const { minify: terserMinify } = require('terser');

function copyDirSync(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function copyFileIfExists(fileName) {
  if (fs.existsSync(fileName)) {
    fs.copyFileSync(fileName, path.join('dist', fileName));
    console.log(`${fileName} copied.`);
  }
}

function copyDirIfExists(dirName) {
  if (fs.existsSync(dirName)) {
    copyDirSync(dirName, path.join('dist', dirName));
    console.log(`${dirName} copied.`);
  }
}

async function minifyFiles() {
  try {
    fs.rmSync('dist', { recursive: true, force: true });
    fs.mkdirSync('dist', { recursive: true });

    // 1. Minify HTML
    const html = fs.readFileSync('index.html', 'utf8');
    const minifiedHtml = await minify(html, {
      collapseWhitespace: true,
      removeComments: true,
      minifyJS: true,
      minifyCSS: true
    });
    fs.writeFileSync('dist/index.html', minifiedHtml);
    console.log('HTML minified.');

    // 2. Minify CSS
    const css = fs.readFileSync('styles.css', 'utf8');
    const cssResult = new CleanCSS().minify(css);
    if (cssResult.errors && cssResult.errors.length > 0) {
      throw new Error(`CSS minification failed: ${cssResult.errors.join('; ')}`);
    }
    fs.writeFileSync('dist/styles.css', cssResult.styles);
    console.log('CSS minified.');

    // 3. Minify JS
    const js = fs.readFileSync('app.js', 'utf8');
    const minifiedJs = await terserMinify(js);
    fs.writeFileSync('dist/app.js', minifiedJs.code);
    console.log('JS minified.');

    // 4. Copy static directories and files
    copyDirIfExists('images');
    copyDirIfExists('blogs_out');
    copyDirIfExists('agent-commit-tracker');

    for (const file of ['blogs.json', 'manifest.json', 'robots.txt', 'sitemap.xml', 'sw.js']) {
      copyFileIfExists(file);
    }
  } catch (error) {
    console.error('Error during minification:', error);
    process.exitCode = 1;
  }
}

minifyFiles();
