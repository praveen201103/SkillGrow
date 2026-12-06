import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { saveStore, store } from './store.ts';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function generateInviteCode(name: string): string {
  const prefix =
    name
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 4) || 'SKGR';
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${rand}`;
}

export function createAuthSession(studentId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  store.authSessions.push({
    token,
    student_id: studentId,
    created_at: now.toISOString(),
    expires_at: expires.toISOString(),
  });
  saveStore();
  return token;
}

export function getStudentIdFromToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const idx = store.authSessions.findIndex((s) => s.token === token);
  if (idx === -1) return null;
  const session = store.authSessions[idx];
  if (new Date(session.expires_at).getTime() < Date.now()) {
    store.authSessions.splice(idx, 1);
    saveStore();
    return null;
  }
  return session.student_id;
}

export function deleteAuthSession(token: string): void {
  const before = store.authSessions.length;
  store.authSessions = store.authSessions.filter((s) => s.token !== token);
  if (store.authSessions.length !== before) {
    saveStore();
  }
}

export function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

export interface AuthedRequest extends Request {
  authedStudentId?: string;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const studentId = getStudentIdFromToken(token);
  if (!studentId) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  req.authedStudentId = studentId;
  next();
}
