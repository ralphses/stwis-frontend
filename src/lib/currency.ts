export function formatNaira(
  value: number | string | null | undefined,
  options: { decimals?: 0 | 2 } = {},
): string {
  const amount = Number(value ?? 0);
  const decimals = options.decimals ?? 0;

  if (!Number.isFinite(amount)) return '₦0';

  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    currencyDisplay: 'symbol',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}
