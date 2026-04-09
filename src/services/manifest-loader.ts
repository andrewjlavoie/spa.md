import type { VaultManifest } from '../types';

let cachedManifest: VaultManifest | null = null;

export async function loadManifest(): Promise<VaultManifest> {
  if (cachedManifest) return cachedManifest;

  const response = await fetch('./vault-manifest.json');
  if (!response.ok) {
    throw new Error(`Failed to load manifest: ${response.status}`);
  }

  cachedManifest = await response.json() as VaultManifest;
  return cachedManifest;
}

export function getManifest(): VaultManifest | null {
  return cachedManifest;
}
