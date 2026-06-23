import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { MAX_SHARED_MEMBERS } from '../lib/constants'
import { decodeInvite, encodeInvite, memberFromInvite } from '../lib/shareInvite'

export default function AddShareDialog({ open, category, memberCount, strings, onClose, onAddMember }) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [scanValue, setScanValue] = useState('')
  const [error, setError] = useState('')

  const inviteCode = useMemo(() => {
    if (!category) return ''
    return encodeInvite(category)
  }, [category])

  useEffect(() => {
    if (!open || !inviteCode) return
    let cancelled = false
    QRCode.toDataURL(inviteCode, {
      margin: 1,
      width: 168,
      color: { dark: '#115e59', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url)
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('')
      })
    return () => {
      cancelled = true
    }
  }, [open, inviteCode])

  if (!open || !category) return null

  async function handleScanImage(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if ('BarcodeDetector' in window) {
      try {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
        const bitmap = await createImageBitmap(file)
        const codes = await detector.detect(bitmap)
        const value = codes[0]?.rawValue
        if (value) {
          setScanValue(value)
          setError('')
          return
        }
      } catch {
        // fall through to manual paste flow
      }
    }

    setError(strings.sharedScanUnsupported)
  }

  function handleApplyScan() {
    if (memberCount >= MAX_SHARED_MEMBERS) {
      setError(strings.sharedMaxMembers)
      return
    }
    const invite = decodeInvite(scanValue)
    if (!invite) {
      setError(strings.sharedInvalidInvite)
      return
    }
    onAddMember(memberFromInvite(invite, invite.categoryName))
    setScanValue('')
    setError('')
    onClose()
  }

  async function handleSocialShare() {
    const inviteText = `${strings.sharedInviteMessage.replace('{name}', category.name)}\n${inviteCode}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: strings.sharedAddTitle,
          text: inviteText,
        })
        return
      } catch {
        // user cancelled or share failed
      }
    }

    try {
      await navigator.clipboard.writeText(inviteText)
      window.alert(strings.sharedCopied)
    } catch {
      window.prompt(strings.sharedCopyInvite, inviteText)
    }
  }

  return (
    <div className="share-dialog-backdrop" onClick={onClose}>
      <div
        className="share-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={strings.sharedAddTitle}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="share-dialog__header">
          <h2>{strings.sharedAddTitle}</h2>
          <button type="button" className="share-dialog__close" onClick={onClose} aria-label={strings.close}>
            ×
          </button>
        </header>

        <section className="share-dialog__section">
          <h3>{strings.sharedInviteQr}</h3>
          <p className="share-dialog__hint">{strings.sharedInviteHint}</p>
          {qrDataUrl ? (
            <img className="share-dialog__qr" src={qrDataUrl} alt={strings.sharedInviteQr} />
          ) : (
            <div className="share-dialog__qr share-dialog__qr--placeholder" />
          )}
        </section>

        <section className="share-dialog__section">
          <h3>{strings.sharedScan}</h3>
          <p className="share-dialog__hint">{strings.sharedScanHint}</p>
          <label className="share-dialog__file-btn">
            {strings.sharedScanImage}
            <input type="file" accept="image/*" capture="environment" onChange={handleScanImage} hidden />
          </label>
          <textarea
            rows={3}
            value={scanValue}
            placeholder={strings.sharedScanPlaceholder}
            onChange={(event) => {
              setScanValue(event.target.value)
              setError('')
            }}
          />
          {error && <p className="share-dialog__error">{error}</p>}
          <button type="button" className="btn btn--primary share-dialog__action" onClick={handleApplyScan}>
            {strings.sharedScanApply}
          </button>
        </section>

        <section className="share-dialog__section">
          <h3>{strings.sharedSocial}</h3>
          <button type="button" className="btn btn--ghost share-dialog__action" onClick={handleSocialShare}>
            {strings.sharedSocialSend}
          </button>
        </section>
      </div>
    </div>
  )
}
