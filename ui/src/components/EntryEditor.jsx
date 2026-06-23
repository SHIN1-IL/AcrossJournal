import NumberInputControl from './NumberInputControl'
import ShareMembersControl from './ShareMembersControl'
import TimeInputControl from './TimeInputControl'

function EntryFields({
  entry,
  category,
  categoryType,
  sharedMembers,
  strings,
  onChange,
  onAddSharedMember,
  onUpdateSharedMember,
  onRemoveSharedMember,
}) {
  return (
    <div className="entry-item">
      <div className="field field--compact field--inline entry-title-row">
        <span className="field__label">{strings.title}</span>
        <input
          type="text"
          className={entry.completed ? 'entry-title-row__input--completed' : ''}
          value={entry.title}
          onChange={(event) => onChange({ title: event.target.value })}
          maxLength={80}
        />
        <input
          type="checkbox"
          className="entry-title-row__check"
          checked={Boolean(entry.completed)}
          aria-label={strings.titleComplete}
          onChange={(event) => onChange({ completed: event.target.checked })}
        />
      </div>
      {categoryType === 'shared' && (
        <ShareMembersControl
          category={category}
          members={sharedMembers}
          strings={strings}
          onAddMember={onAddSharedMember}
          onUpdateMember={onUpdateSharedMember}
          onRemoveMember={onRemoveSharedMember}
        />
      )}
      {categoryType === 'time' && (
        <TimeInputControl
          value={entry.timeMinutes ?? 0}
          strings={strings}
          onChange={(timeMinutes) => onChange({ timeMinutes })}
        />
      )}
      {categoryType === 'calc' && (
        <NumberInputControl
          value={entry.number ?? 0}
          strings={strings}
          onChange={(nextNumber) => onChange({ number: nextNumber })}
        />
      )}
      <label className="field field--compact field--inline field--inline-top">
        <span className="field__label">{strings.body}</span>
        <textarea
          rows={2}
          value={entry.body ?? ''}
          onChange={(event) => onChange({ body: event.target.value })}
        />
      </label>
    </div>
  )
}

export default function EntryEditor({
  variant,
  dateLabel,
  category,
  categoryName,
  categoryType,
  entries,
  sharedMembers,
  holidayName,
  readOnly,
  strings,
  onChangeEntry,
  onAddSharedMember,
  onUpdateSharedMember,
  onRemoveSharedMember,
  onClose,
}) {
  const entry = entries[0]

  const content = (
    <>
      {readOnly ? (
        <p className="entry-editor__notice">{strings.defaultReadOnly}</p>
      ) : (
        <>
          {holidayName && (
            <div className="entry-editor__holiday" aria-label="Holiday">
              {holidayName}
            </div>
          )}
          {entry && (
            <div className="entry-editor__list">
              <EntryFields
                entry={entry}
                category={category}
                categoryType={categoryType}
                sharedMembers={sharedMembers}
                strings={strings}
                onChange={(patch) => onChangeEntry(entry.id, patch)}
                onAddSharedMember={onAddSharedMember}
                onUpdateSharedMember={onUpdateSharedMember}
                onRemoveSharedMember={onRemoveSharedMember}
              />
            </div>
          )}
        </>
      )}
    </>
  )

  if (variant === 'mobile') {
    return (
      <div className="mobile-editor">
        <header className="mobile-editor__header">
          <div>
            <p className="mobile-editor__date">{dateLabel}</p>
            <p className="mobile-editor__category">{categoryName}</p>
          </div>
          <button type="button" className="mobile-editor__close" onClick={onClose} aria-label={strings.close}>
            ×
          </button>
        </header>
        <div className="mobile-editor__body">{content}</div>
      </div>
    )
  }

  return <div className="cell-editor">{content}</div>
}
