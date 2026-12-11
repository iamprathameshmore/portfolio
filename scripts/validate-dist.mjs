import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist");
const errors = [];
const htmlFiles = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(fullPath);
    else if (entry.isFile()) {
      if (entry.name.endsWith(".html")) htmlFiles.push(fullPath);
    }
  }
}

function decodePath(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

function resolveLocalReference(reference, sourceFile) {
  const clean = decodePath(reference.split(/[?#]/, 1)[0]);
  if (!clean || clean.startsWith("#") || clean.startsWith("data:") || clean.startsWith("blob:")) return null;
  if (/^(mailto:|tel:|sms:|javascript:)/i.test(clean) || /^[a-z][a-z\d+.-]*:/i.test(clean) || clean.startsWith("//")) return null;
  const relative = clean.startsWith("/") ? clean.slice(1) : path.relative(root, path.dirname(sourceFile)) + "/" + clean;
  const normalized = path.resolve(root, relative);
  if (!normalized.startsWith(root + path.sep) && normalized !== root) return null;
  return normalized;
}

await walk(root);
for (const requiredFile of ["robots.txt", "sitemap-index.xml", "manifest.webmanifest"]) {
  try {
    if (!(await stat(path.join(root, requiredFile))).isFile()) errors.push(`dist/${requiredFile}: required SEO/PWA file is not a file`);
  } catch {
    errors.push(`dist/${requiredFile}: required SEO/PWA file is missing`);
  }
}
if (htmlFiles.length === 0) {
  console.error("No HTML pages found in dist/. Run the Astro build first.");
  process.exit(1);
}

for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  const relative = path.relative(root, file);
  // Astro emits redirect stubs for legacy aliases; these are not content pages.
  if (/name=["']?robots["']?[^>]*noindex/i.test(html) || /http-equiv=["']refresh["']/i.test(html)) continue;
  if (/^google[^/]*\.html$/i.test(relative) || relative === "offline.html") continue;
  if (!/<html\b[^>]*\blang=["'][^"']+["']/i.test(html)) errors.push(`${relative}: missing document language`);
  if (!/<title>[^<]+<\/title>/i.test(html)) errors.push(`${relative}: missing or empty title`);
  if (!/<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(html)) errors.push(`${relative}: missing meta description`);

  const refs = [
    ...Array.from(html.matchAll(/\b(?:href|src|poster)=["']([^"']+)["']/gi), match => match[1]),
  ];
  for (const reference of refs) {
    const target = resolveLocalReference(reference, file);
    if (!target) continue;
    const candidates = [target, path.join(target, "index.html"), target + ".html"];
    let exists = false;
    for (const candidate of candidates) {
      try { if ((await stat(candidate)).isFile()) { exists = true; break; } } catch {}
    }
    if (!exists) errors.push(`${relative}: unresolved local reference "${reference}"`);
  }

  for (const match of html.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt\s*=/.test(match[1])) errors.push(`${relative}: image missing alt attribute`);
  }
}

if (errors.length) {
  console.error(`Static site validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Static site validation passed: ${htmlFiles.length} HTML pages, document metadata, image alt attributes, and local references checked.`);
