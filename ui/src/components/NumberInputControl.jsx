import { adjustNumber, formatCalcNumber } from '../lib/calcFormat'

export default function NumberInputControl({ value, strings, onChange }) {
  const number = value ?? 0

  return (
    <div className="number-input field field--compact">
      <div className="number-input__row">
        <span className="number-input__label">{strings.number}</span>
        <button
          type="button"
          className="number-input__btn"
          aria-label={strings.numberIncrease}
          onClick={() => onChange(adjustNumber(number, 1))}
        >
          +
        </button>
        <span className="number-input__display" aria-live="polite">
          {formatCalcNumber(number)}
        </span>
        <button
          type="button"
          className="number-input__btn"
          aria-label={strings.numberDecrease}
          onClick={() => onChange(adjustNumber(number, -1))}
        >
          −
        </button>
      </div>
    </div>
  )
}
