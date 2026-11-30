import { describe, it, expect } from 'vitest';
import { compileAllStarterManifests } from '../index';

describe('Curriculum Pack Compiler', () => {
  it('produces valid SHA-256 manifests for all 10 starter curriculum packs', () => {
    const manifests = compileAllStarterManifests();
    expect(manifests).toHaveLength(10);
    for (const m of manifests) {
      expect(m.checksumSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(m.itemCount).toBeGreaterThan(0);
      expect(m.bundleSizeBytes).toBeGreaterThan(0);
    }
  });
});

