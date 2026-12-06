import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const apiDir = path.resolve(process.cwd(), 'api');
if (!fs.existsSync(apiDir)) {
  fs.mkdirSync(apiDir, { recursive: true });
}

await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  outfile: 'api/index.js',
  external: ['express', 'cors'],
  banner: {
    js: '// Auto-generated Vercel Serverless Function bundle from server/index.ts',
  },
});

console.log('Built Vercel serverless API bundle: api/index.js');
