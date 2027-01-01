export function formatInrFromPaise(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2
  }).format(rupees);
}

export function formatInrCompactFromPaise(paise: number): string {
  const rupees = paise / 100;
  if (rupees >= 10000000) {
    return `₹${(rupees / 10000000).toFixed(2)} Cr`;
  }
  if (rupees >= 100000) {
    return `₹${(rupees / 100000).toFixed(2)} L`;
  }
  return formatInrFromPaise(paise);
}

export function formatIstDateTime(utcIso: string): string {
  const date = new Date(utcIso);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date) + ' IST';
}

export function formatPropertyArea(value: number, basis: string, unit: string): string {
  return `${value.toLocaleString('en-IN')} ${unit} (${basis})`;
}

export * from './lib/locale-messages';
export * from './lib/locale.service';

export * from './lib/language-sync';
