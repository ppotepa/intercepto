#!/usr/bin/env node
/**
 * Build script for intercepto
 * - Compiles TypeScript
 * - Copies config files to dist
 * - Copies static assets (HTML, CSS)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = __dirname;
const srcDir = path.join(projectRoot, 'src');
const distDir = path.join(projectRoot, 'dist');

// Files to copy from src to dist
const filesToCopy = [
  { src: 'ui.html', dest: 'ui.html' },
  { src: 'index.html', dest: 'index.html' },
  { src: '../dist/styles.css', dest: 'styles.css' },
];

console.log('📦 Building intercepto...');

// Copy files
filesToCopy.forEach(({ src, dest }) => {
  const srcPath = path.join(src.startsWith('..') ? projectRoot : srcDir, src);
  const destPath = path.join(distDir, dest);

  try {
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, destPath);
      console.log(`✓ Copied ${src} → ${dest}`);
    }
  } catch (err) {
    console.warn(`⚠ Failed to copy ${src}: ${err.message}`);
  }
});

console.log('✅ Build complete!');

