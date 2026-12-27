export const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
})
export const peso = (value: number | string) =>
  pesoFormatter.format(Number(value))

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value))

export const formatAction = (action: string) =>
  action
    .split('_')
    .map((p) => p.charAt(0) + p.slice(1).toLowerCase())
    .join(' ')

const paymentLabels: Record<string, string> = {
  CASH: 'Cash',
  GCASH: 'GCash',
  MAYA: 'Maya',
}
export const paymentLabel = (method: string) => paymentLabels[method] ?? method

export const count = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString('en-PH')} ${n === 1 ? one : many}`
