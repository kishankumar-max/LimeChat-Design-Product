import { describe, expect, it } from 'vitest';
import { storageKey } from './storageKey';

describe('storageKey', () => {
  it('prefixes the name with the deployment base path', () => {
    expect(storageKey('thing')).toBe(`${import.meta.env.BASE_URL}thing`);
  });

  it('keeps the name recoverable at the end of the key', () => {
    const key = storageKey('lc-picked-account');
    expect(key.startsWith(import.meta.env.BASE_URL)).toBe(true);
    expect(key.endsWith('lc-picked-account')).toBe(true);
  });
});
