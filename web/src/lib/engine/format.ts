import Decimal from 'decimal.js';

const SUFFIXES = [
  '', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No',
  'Dc', 'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc', 'SxDc', 'SpDc', 'OcDc', 'NoDc',
  'Vg', 'UVg', 'DVg', 'TVg', 'QaVg', 'QiVg', 'SxVg', 'SpVg', 'OcVg', 'NoVg',
  'Tg', 'UTg', 'DTg', 'TTg', 'QaTg', 'QiTg', 'SxTg', 'SpTg', 'OcTg', 'NoTg',
];

export type NumberStyle = 'short' | 'scientific';
let style: NumberStyle = 'short';
export function setNumberStyle(s: NumberStyle) {
  style = s;
}

/** Formats any count for display: 1,234 / 12.3K / 4.56Qa / 1.23e456. */
export function fmt(n: Decimal | number | string | undefined | null, places = 3): string {
  if (n == null) return '—';
  const d = new Decimal(n);
  if (!d.isFinite()) return '∞';
  if (d.isNegative()) return '-' + fmt(d.negated(), places);
  if (d.lessThan(1000)) {
    if (d.isInteger()) return d.toNumber().toLocaleString('en-US');
    return d.toNumber().toLocaleString('en-US', { maximumFractionDigits: d.lessThan(10) ? 2 : 1 });
  }
  if (d.lessThan(1e6)) return Math.floor(d.toNumber()).toLocaleString('en-US');
  const exp = d.e; // base-10 exponent
  const group = Math.floor(exp / 3);
  if (style === 'short' && group < SUFFIXES.length) {
    return trim(d.dividedBy(Decimal.pow(10, group * 3)), places) + SUFFIXES[group];
  }
  return `${trim(d.dividedBy(Decimal.pow(10, exp)), places)}e${exp.toLocaleString('en-US')}`;
}

/** 3 significant digits, rounded down: 1.23, 12.3, 123 */
function trim(mant: Decimal, places: number): string {
  const digits = mant.greaterThanOrEqualTo(100) ? 0 : mant.greaterThanOrEqualTo(10) ? 1 : 2;
  return mant.toFixed(Math.min(places - 1, digits), Decimal.ROUND_DOWN);
}

/** Whole numbers only, for unit counts. */
export function fmtInt(n: Decimal | undefined | null): string {
  if (n == null) return '—';
  return fmt(new Decimal(n).floor());
}

export function fmtPercent(n: Decimal | number, places = 0): string {
  return (new Decimal(n).toNumber() * 100).toFixed(places) + '%';
}

/** "3h 12m", "45s", "2y 30d", for countdowns. */
export function fmtDuration(secs: number | Decimal | undefined | null): string {
  if (secs == null) return '—';
  let s = typeof secs === 'number' ? secs : secs.toNumber();
  if (!isFinite(s)) return 'never';
  if (s < 1) return 'now';
  const units: [string, number][] = [
    ['y', 31536000],
    ['d', 86400],
    ['h', 3600],
    ['m', 60],
    ['s', 1],
  ];
  if (s > 31536000 * 1e6) return `${fmt(s / 31536000)} years`;
  const parts: string[] = [];
  for (const [label, size] of units) {
    if (s >= size) {
      const v = Math.floor(s / size);
      parts.push(`${v.toLocaleString('en-US')}${label}`);
      s -= v * size;
    }
    if (parts.length === 2) break;
  }
  return parts.join(' ');
}
