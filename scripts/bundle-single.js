import fs from 'fs';
import path from 'path';

const distDir = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf-8');

// Inline CSS files
html = html.replace(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g, (match, href) => {
  const cssPath = path.join(distDir, href);
  if (fs.existsSync(cssPath)) {
    const cssContent = fs.readFileSync(cssPath, 'utf-8');
    return `<style>\n${cssContent}\n</style>`;
  }
  return match;
});

// Inline JS files
html = html.replace(/<script[^>]+src="([^"]+)"[^>]*><\/script>/g, (match, src) => {
  const jsPath = path.join(distDir, src);
  if (fs.existsSync(jsPath)) {
    const jsContent = fs.readFileSync(jsPath, 'utf-8');
    return `<script>\n${jsContent}\n</script>`;
  }
  return match;
});

const standalonePath = path.join(distDir, 'apice-standalone.html');
fs.writeFileSync(standalonePath, html, 'utf-8');
fs.writeFileSync(path.resolve(process.cwd(), 'apice-standalone.html'), html, 'utf-8');

console.log('Standalone singlefile HTML successfully generated at dist/apice-standalone.html and apice-standalone.html!');
