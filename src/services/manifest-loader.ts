import type { VaultManifest } from '../types';

let cachedManifest: VaultManifest | null = null;
let inflightPromise: Promise<VaultManifest> | null = null;

export async function loadManifest(): Promise<VaultManifest> {
  if (cachedManifest) return cachedManifest;
  if (inflightPromise) return inflightPromise;

  inflightPromise = (async () => {
    const response = await fetch('./vault-manifest.json');
    if (!response.ok) {
      throw new Error(`Failed to load manifest: ${response.status}`);
    }
    cachedManifest = await response.json() as VaultManifest;
    return cachedManifest;
  })();

  try {
    return await inflightPromise;
  } finally {
    inflightPromise = null;
  }
}

export function getManifest(): VaultManifest | null {
  return cachedManifest;
}
