import { adjustTimeMinutes, formatDurationHMM } from '../lib/timeFormat'

export default function TimeInputControl({ value, strings, onChange }) {
  const minutes = value ?? 0

  return (
    <div className="time-input field field--compact">
      <div className="time-input__row">
        <span className="time-input__label">{strings.time}</span>
        <button
          type="button"
          className="time-input__btn"
          aria-label={strings.timeIncrease}
          onClick={() => onChange(adjustTimeMinutes(minutes, 15))}
        >
          +
        </button>
        <span className="time-input__display" aria-live="polite">
          {formatDurationHMM(minutes)}
        </span>
        <button
          type="button"
          className="time-input__btn"
          aria-label={strings.timeDecrease}
          onClick={() => onChange(adjustTimeMinutes(minutes, -15))}
        >
          −
        </button>
      </div>
    </div>
  )
}
