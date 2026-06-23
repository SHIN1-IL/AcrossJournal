export function ensureCategoryInviteToken(category) {
  if (category.inviteToken) return category.inviteToken
  return crypto.randomUUID()
}

export function buildInvitePayload(category) {
  return {
    app: 'across-journal',
    v: 1,
    categoryId: category.id,
    categoryName: category.name,
    token: ensureCategoryInviteToken(category),
  }
}

export function encodeInvite(category) {
  return encodeURIComponent(JSON.stringify(buildInvitePayload(category)))
}

export function decodeInvite(raw) {
  try {
    const parsed = JSON.parse(decodeURIComponent(raw.trim()))
    if (parsed?.app !== 'across-journal' || parsed?.v !== 1 || !parsed.categoryId) return null
    return parsed
  } catch {
    return null
  }
}

export function createSharedMember(name) {
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    addedAt: Date.now(),
  }
}

export function memberFromInvite(invite, fallbackName) {
  return createSharedMember(fallbackName || invite.categoryName || 'Member')
}
