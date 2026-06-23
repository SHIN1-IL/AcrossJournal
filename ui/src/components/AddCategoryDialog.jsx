import { CATEGORY_TYPES } from '../lib/constants'

export default function AddCategoryDialog({
  open,
  onClose,
  onCreate,
  strings,
}) {
  if (!open) return null

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const type = String(formData.get('type') ?? 'general')
    if (!name) return
    onCreate({ name, type })
    event.currentTarget.reset()
  }

  const selectableTypes = Object.entries(CATEGORY_TYPES).filter(([key]) => key !== 'default')

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-category-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="add-category-title" className="dialog__title">
          {strings.addCategory}
        </h2>
        <form className="dialog__form" onSubmit={handleSubmit}>
          <label className="field">
            <span>{strings.categoryName}</span>
            <input name="name" type="text" required maxLength={30} autoFocus />
          </label>
          <label className="field">
            <span>{strings.categoryType}</span>
            <select name="type" defaultValue="general">
              {selectableTypes.map(([key, info]) => (
                <option key={key} value={key}>
                  {info.label}
                </option>
              ))}
            </select>
          </label>
          <div className="dialog__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              {strings.cancel}
            </button>
            <button type="submit" className="btn btn--primary">
              {strings.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
