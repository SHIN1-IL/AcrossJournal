import { LANGUAGES, REGIONS } from '../lib/constants'

export default function SettingsPanel({
  open,
  settings,
  categories,
  strings,
  isTablet,
  onClose,
  onChangeSettings,
  onDeleteCategory,
  onExport,
  onImport,
}) {
  if (!open) return null

  const deletableCategories = categories.filter((category) => category.type !== 'default')

  function handleImport(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        onImport(JSON.parse(String(reader.result)))
      } catch {
        // ignore invalid files
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  return (
    <>
      <div className="settings-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="settings-panel" aria-label={strings.settings}>
        <header className="settings-panel__header">
          <div className="settings-panel__brand">
            <span className="settings-panel__logo" aria-hidden="true">
              AJ
            </span>
            <h2>AcrossJournal</h2>
          </div>
          <button type="button" className="settings-panel__close" onClick={onClose} aria-label={strings.close}>
            ×
          </button>
        </header>

        <div className="settings-panel__content">
          <section className="settings-section">
            <h3>{strings.language}</h3>
            <select
              value={settings.language}
              onChange={(event) => onChangeSettings({ language: event.target.value })}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </section>

          <section className="settings-section">
            <h3>{strings.region}</h3>
            <select
              value={settings.region}
              onChange={(event) => onChangeSettings({ region: event.target.value })}
            >
              {REGIONS.map((region) => (
                <option key={region.code} value={region.code}>
                  {region.label}
                </option>
              ))}
            </select>
          </section>

          {isTablet && (
            <section className="settings-section">
              <h3>{strings.inputMode}</h3>
              <label className="radio-row">
                <input
                  type="radio"
                  name="inputMode"
                  checked={settings.inputMode === 'pc'}
                  onChange={() => onChangeSettings({ inputMode: 'pc' })}
                />
                {strings.inputModePc}
              </label>
              <label className="radio-row">
                <input
                  type="radio"
                  name="inputMode"
                  checked={settings.inputMode === 'mobile'}
                  onChange={() => onChangeSettings({ inputMode: 'mobile' })}
                />
                {strings.inputModeMobile}
              </label>
            </section>
          )}

          <section className="settings-section">
            <h3>{strings.uiAdjust}</h3>
            <label className="field field--compact">
              <span>{strings.textSize}</span>
              <input
                type="range"
                min="11"
                max="18"
                value={settings.textSize}
                onChange={(event) => onChangeSettings({ textSize: Number(event.target.value) })}
              />
            </label>
            <label className="field field--compact">
              <span>{strings.cellOpacity}</span>
              <input
                type="range"
                min="0.6"
                max="1"
                step="0.05"
                value={settings.cellOpacity}
                onChange={(event) => onChangeSettings({ cellOpacity: Number(event.target.value) })}
              />
            </label>
          </section>

          <section className="settings-section">
            <h3>{strings.deleteCategory}</h3>
            {deletableCategories.length === 0 ? (
              <p className="settings-panel__empty">—</p>
            ) : (
              deletableCategories.map((category) => (
                <div key={category.id} className="settings-delete-row">
                  <span>{category.name}</span>
                  <button type="button" className="btn btn--danger" onClick={() => onDeleteCategory(category.id)}>
                    {strings.deleteCategory}
                  </button>
                </div>
              ))
            )}
          </section>

          <section className="settings-section">
            <h3>{strings.importExport}</h3>
            <div className="settings-panel__actions">
              <button type="button" className="btn btn--ghost" onClick={onExport}>
                {strings.export}
              </button>
              <label className="btn btn--ghost file-btn">
                {strings.import}
                <input type="file" accept="application/json" onChange={handleImport} hidden />
              </label>
            </div>
          </section>
        </div>
      </aside>
    </>
  )
}
