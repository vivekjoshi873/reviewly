export function CountUp({ value, digits = 0 }: { value: number; digits?: number }) {
  return <span className="tabular">{value.toFixed(digits)}</span>;
}
