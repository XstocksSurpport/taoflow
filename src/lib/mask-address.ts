export function maskAddress(address: string | undefined | null): string | null {
  if (!address || address.length < 10) return address ?? null;
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
