import { useState } from 'react'
import AddShareDialog from './AddShareDialog'

export default function ShareMembersControl({
  category,
  members,
  strings,
  onAddMember,
  onUpdateMember,
  onRemoveMember,
}) {
  const [addOpen, setAddOpen] = useState(false)
  const [selectedMemberId, setSelectedMemberId] = useState(null)

  const selectedMember = members.find((member) => member.id === selectedMemberId)

  function handleAddMember(member) {
    onAddMember(member)
    setAddOpen(false)
  }

  function openAddDialog() {
    setAddOpen(true)
  }

  return (
    <div className="share-members">
      <div className="share-members__summary field field--compact field--inline">
        <span className="field__label">{strings.sharedLabel}</span>
        <input
          type="text"
          readOnly
          tabIndex={-1}
          className="share-members__count-input"
          value={strings.sharedCountDisplay.replace('{count}', String(members.length))}
          aria-label={strings.sharedTotal.replace('{count}', String(members.length))}
        />
        <button
          type="button"
          className="share-members__add"
          aria-label={strings.sharedAdd}
          onClick={openAddDialog}
        >
          +
        </button>
      </div>

      {members.map((member) => (
        <label key={member.id} className="field field--compact share-members__member-row">
          <input
            type="text"
            className={`share-members__member-input${
              selectedMemberId === member.id ? ' share-members__member-input--selected' : ''
            }`}
            value={member.name}
            placeholder={strings.sharedMemberPlaceholder}
            maxLength={40}
            onChange={(event) => onUpdateMember(member.id, { name: event.target.value })}
            onFocus={() => setSelectedMemberId(member.id)}
          />
        </label>
      ))}

      {selectedMember && (
        <div className="share-members__confirm">
          <p>{strings.sharedRemoveConfirm.replace('{name}', selectedMember.name || strings.sharedMemberPlaceholder)}</p>
          <div className="share-members__confirm-actions">
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                onRemoveMember(selectedMember.id)
                setSelectedMemberId(null)
              }}
            >
              {strings.sharedRemove}
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setSelectedMemberId(null)}>
              {strings.cancel}
            </button>
          </div>
        </div>
      )}

      <AddShareDialog
        open={addOpen}
        category={category}
        memberCount={members.length}
        strings={strings}
        onClose={() => setAddOpen(false)}
        onAddMember={handleAddMember}
      />
    </div>
  )
}
