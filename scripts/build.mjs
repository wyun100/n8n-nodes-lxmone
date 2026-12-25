import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

rmSync(distDir, { recursive: true, force: true });

const tscScript = path.join(rootDir, 'node_modules', 'typescript', 'bin', 'tsc');

execFileSync(process.execPath, [tscScript, '-p', path.join(rootDir, 'tsconfig.json')], {
  cwd: rootDir,
  stdio: 'inherit',
});

const svgSrc = path.join(rootDir, 'nodes', 'Lxmone', 'lxmone.svg');
const svgDarkSrc = path.join(rootDir, 'nodes', 'Lxmone', 'lxmone.dark.svg');
const svgDestDir = path.join(distDir, 'nodes', 'Lxmone');
const svgDest = path.join(svgDestDir, 'lxmone.svg');
const svgDarkDest = path.join(svgDestDir, 'lxmone.dark.svg');

if (!existsSync(svgSrc)) {
  throw new Error(`Missing node icon at ${svgSrc}`);
}
if (!existsSync(svgDarkSrc)) {
  throw new Error(`Missing dark node icon at ${svgDarkSrc}`);
}
mkdirSync(svgDestDir, { recursive: true });
copyFileSync(svgSrc, svgDest);
copyFileSync(svgDarkSrc, svgDarkDest);

const requiredOutputs = [
  path.join(distDir, 'index.js'),
  path.join(distDir, 'credentials', 'LxmoneApi.credentials.js'),
  path.join(distDir, 'nodes', 'Lxmone', 'Lxmone.node.js'),
  path.join(distDir, 'nodes', 'Lxmone', 'lxmoneHelpers.js'),
  svgDest,
  svgDarkDest,
];

for (const file of requiredOutputs) {
  if (!existsSync(file)) {
    throw new Error(`Expected build artifact missing: ${file}`);
  }
}

console.log('Build succeeded: compiled TypeScript and copied light/dark lxmone SVG icons to dist/');
