import { describe, expect, it } from 'vitest';
import {
  createRefreshToken,
  generateKeyPair,
  hashRefreshToken,
  signToken,
  verifyToken,
} from '../crypto/tokens';
import { generatePairingCode, hashPairingCode, verifyPairingCode } from '../crypto/pairing';

const keys = generateKeyPair();

describe('tokens', () => {
  it('firma y verifica un JWT RS256', () => {
    const token = signToken({ sub: 'device-1' }, keys.privateKey, '15m');
    expect(token.split('.')).toHaveLength(3);
    const payload = verifyToken(token, keys.publicKey) as Record<string, unknown>;
    expect(payload.sub).toBe('device-1');
    expect(typeof payload.exp).toBe('number');
  });

  it('rechaza tokens expirados', () => {
    const token = signToken({ sub: 'x' }, keys.privateKey, '-1s');
    expect(() => verifyToken(token, keys.publicKey)).toThrow('jwt expired');
  });

  it('rechaza firmas de otra clave', () => {
    const other = generateKeyPair();
    const token = signToken({ sub: 'x' }, other.privateKey, '1h');
    expect(() => verifyToken(token, keys.publicKey)).toThrow('Invalid signature');
  });

  it('rechaza formatos inválidos y duraciones inválidas', () => {
    expect(() => verifyToken('a.b', keys.publicKey)).toThrow('Invalid token format');
    expect(() => signToken({}, keys.privateKey, '10x')).toThrow('Invalid duration');
  });

  it('genera refresh tokens únicos y hashes estables', () => {
    const a = createRefreshToken();
    const b = createRefreshToken();
    expect(a).not.toBe(b);
    expect(hashRefreshToken(a)).toBe(hashRefreshToken(a));
    expect(hashRefreshToken(a)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('pairing', () => {
  it('genera códigos de 6 dígitos', () => {
    for (let i = 0; i < 200; i++) {
      expect(generatePairingCode()).toMatch(/^[1-9]\d{5}$/);
    }
  });

  it('hashea y verifica códigos', () => {
    const { hash } = hashPairingCode('123456');
    expect(verifyPairingCode('123456', hash)).toBe(true);
    expect(verifyPairingCode('654321', hash)).toBe(false);
  });
});
