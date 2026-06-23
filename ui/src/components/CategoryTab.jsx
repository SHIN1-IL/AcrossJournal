import { getCategoryTabColor } from '../lib/categoryColors'
import { splitMobileTabLabel } from '../lib/tabLabel'

function TabLabel({ text }) {
  const mobileLines = splitMobileTabLabel(text)

  return (
    <>
      <span className="category-tab__label category-tab__label--desktop">{text}</span>
      <span className="category-tab__label category-tab__label--mobile" aria-hidden="true">
        {mobileLines.map((line) => (
          <span key={line} className="category-tab__label-line">
            {line}
          </span>
        ))}
      </span>
    </>
  )
}

export default function CategoryTab({ category, categories, isActive, onSelect }) {
  const color = getCategoryTabColor(category, categories)

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      className={`category-tab${isActive ? ' category-tab--active' : ''}`}
      onClick={() => onSelect(category.id)}
      title={category.name}
    >
      <span className="category-tab__face">
        <span className="category-tab__stripe" style={{ backgroundColor: color }} aria-hidden="true" />
        <TabLabel text={category.name} />
      </span>
    </button>
  )
}

export function CategoryAddButton({ onClick, label, shortLabel }) {
  const mobileText = `+ ${shortLabel}`

  return (
    <button type="button" className="category-tab category-tab--add" onClick={onClick} aria-label={label}>
      <span className="category-tab__face category-tab__face--add">
        <span className="category-tab__stripe category-tab__stripe--empty" aria-hidden="true" />
        <TabLabel text={mobileText} />
      </span>
    </button>
  )
}
