export function splitMobileTabLabel(text) {
  const chars = [...text].slice(0, 4)

  if (chars.length <= 2) {
    return [chars.join('')]
  }

  return [chars.slice(0, 2).join(''), chars.slice(2, 4).join('')]
}
