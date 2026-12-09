import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SRC_DIR = __dirname;
const DIST_DIR = path.join(__dirname, "dist");

const COPY_DIRS = ["assets", "css", "js", "pages"];
const ROOT_FILES = ["index.html"];

function stripCssComments(css) {
  let result = "";
  let inSingle = false;
  let inDouble = false;
  let inComment = false;

  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    const next = css[i + 1];

    if (inComment) {
      if (ch === "*" && next === "/") {
        inComment = false;
        i++;
      }
      continue;
    }

    if (!inSingle && !inDouble && ch === "/" && next === "*") {
      inComment = true;
      i++;
      continue;
    }

    if (ch === "'" && !inDouble && css[i - 1] !== "\\") {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle && css[i - 1] !== "\\") {
      inDouble = !inDouble;
    }

    result += ch;
  }

  return result
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

function cleanHtml(html) {
  // Remove HTML comments safely while preserving script/style/pre/textarea blocks
  const protectedBlocks = [];
  const masked = html.replace(/<(script|style|pre|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi, (match) => {
    const idx = protectedBlocks.length;
    protectedBlocks.push(match);
    return `__PROTECTED_BLOCK_${idx}__`;
  });

  const stripped = masked
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");

  return stripped.replace(/__PROTECTED_BLOCK_(\d+)__/g, (_, idx) => protectedBlocks[Number(idx)]);
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function processFile(srcPath, destPath) {
  ensureDir(path.dirname(destPath));
  const ext = path.extname(srcPath).toLowerCase();

  if (ext === ".css") {
    const content = fs.readFileSync(srcPath, "utf8");
    fs.writeFileSync(destPath, stripCssComments(content), "utf8");
    return;
  }

  if (ext === ".html") {
    const content = fs.readFileSync(srcPath, "utf8");
    fs.writeFileSync(destPath, cleanHtml(content), "utf8");
    return;
  }

  fs.copyFileSync(srcPath, destPath);
}

function copyRecursive(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      processFile(srcPath, destPath);
    }
  }
}

function getStats(dirPath) {
  let fileCount = 0;
  let totalBytes = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const sub = getStats(full);
      fileCount += sub.fileCount;
      totalBytes += sub.totalBytes;
    } else if (entry.isFile()) {
      fileCount += 1;
      totalBytes += fs.statSync(full).size;
    }
  }
  return { fileCount, totalBytes };
}

function verifyDist() {
  const htmlFiles = [
    "index.html",
    ...fs
      .readdirSync(path.join(DIST_DIR, "pages"))
      .filter((f) => f.endsWith(".html"))
      .map((f) => path.join("pages", f)),
  ];

  const missing = [];
  for (const relHtml of htmlFiles) {
    const fullHtml = path.join(DIST_DIR, relHtml);
    const content = fs.readFileSync(fullHtml, "utf8");
    const dir = path.dirname(fullHtml);
    const matches = content.matchAll(/(?:href|src)=["']([^"'#?]+)[^"']*["']/g);
    for (const match of matches) {
      const ref = match[1];
      if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) continue;
      const target = path.resolve(dir, ref);
      if (!fs.existsSync(target)) {
        missing.push(`${relHtml} -> ${ref}`);
      }
    }
  }

  if (missing.length > 0) {
    throw new Error(`Broken local references in dist:\n${missing.join("\n")}`);
  }
  return htmlFiles.length;
}

function build() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  ensureDir(DIST_DIR);

  for (const file of ROOT_FILES) {
    const srcFile = path.join(SRC_DIR, file);
    if (fs.existsSync(srcFile)) {
      processFile(srcFile, path.join(DIST_DIR, file));
    }
  }

  for (const dir of COPY_DIRS) {
    copyRecursive(path.join(SRC_DIR, dir), path.join(DIST_DIR, dir));
  }

  const verifiedPages = verifyDist();
  const { fileCount, totalBytes } = getStats(DIST_DIR);
  const sizeMB = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(
    `Build complete: ${fileCount} files (${sizeMB} MB), ${verifiedPages} HTML pages verified -> ${DIST_DIR}`
  );
}

build();
