export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatGold(value: number, showDecimals = false): string {
  const rounded = showDecimals ? roundCurrency(value) : Math.round(value);
  const absFormatted = Math.abs(rounded).toLocaleString('tr-TR', {
    minimumFractionDigits: showDecimals && rounded % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  const sign = rounded < 0 ? '-' : '';
  return `${sign}${absFormatted} Gold`;
}

export function formatPercent(rate: number): string {
  return `%${(rate * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}`;
}
