import { spawn } from 'node:child_process';
import path from 'node:path';

const viteBin = path.resolve(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');

const serverProc = spawn(
  process.execPath,
  ['--watch-path=server', '--watch-path=shared', 'server/index.ts'],
  {
    stdio: 'inherit',
    env: { ...process.env, PORT: process.env.PORT || '3001' },
  }
);

const clientProc = spawn(process.execPath, [viteBin], {
  stdio: 'inherit',
});

function shutdown(signal) {
  serverProc.kill(signal);
  clientProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

serverProc.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    clientProc.kill();
    process.exit(code);
  }
});

clientProc.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    serverProc.kill();
    process.exit(code);
  }
});
