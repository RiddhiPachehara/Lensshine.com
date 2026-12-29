// Indian Rupee (INR) formatter preserving stored numeric values (no currency conversion)

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value: number | string | null | undefined): string {
  const num = typeof value === 'string' ? parseFloat(value) : Number(value);
  if (!Number.isFinite(num)) return inrWholeFormatter.format(0);
  // Keep decimals when the stored value actually has paise (e.g., 399.99 -> ₹399.99, 699 -> ₹699)
  return Number.isInteger(num) ? inrWholeFormatter.format(num) : inrDecimalFormatter.format(num);
}
