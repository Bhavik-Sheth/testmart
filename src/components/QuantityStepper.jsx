// <QuantityStepper value={2} onChange={setQty} min={1} max={20} label="Quantity for Alphonso Mango" testId="qty-LL-PRO-001" />
// testid pattern: `${testId}-dec`, `${testId}-input`, `${testId}-inc`
export default function QuantityStepper({ value, onChange, min = 1, max = 20, label = 'Quantity', testId = 'qty', size = 'md', disabled = false }) {
  const set = (n) => onChange(Math.max(min, Math.min(max, Number.isFinite(n) ? n : min)));
  return (
    <div className={`qty qty--${size}`} role="group" aria-label={label}>
      <button type="button" className="qty__btn" aria-label="Decrease quantity" data-testid={`${testId}-dec`} disabled={disabled || value <= min} onClick={() => set(value - 1)}>−</button>
      <input className="qty__input" type="number" inputMode="numeric" aria-label={label} data-testid={`${testId}-input`} value={value} min={min} max={max} disabled={disabled}
        onChange={(e) => set(parseInt(e.target.value, 10))} />
      <button type="button" className="qty__btn" aria-label="Increase quantity" data-testid={`${testId}-inc`} disabled={disabled || value >= max} onClick={() => set(value + 1)}>+</button>
    </div>
  );
}
