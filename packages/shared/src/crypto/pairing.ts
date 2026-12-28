// Pairing code crypto utilities
import { randomInt } from 'crypto';
import bcrypt from 'bcrypt';

export function generatePairingCode(): string {
  // randomInt usa un CSPRNG; Math.random no es seguro para secretos.
  return randomInt(100000, 1000000).toString();
}

export function hashPairingCode(code: string): { hash: string; salt: string } {
  const salt = bcrypt.genSaltSync(12);
  const hash = bcrypt.hashSync(code, salt);
  return { hash, salt };
}

export function verifyPairingCode(code: string, hash: string): boolean {
  return bcrypt.compareSync(code, hash);
}