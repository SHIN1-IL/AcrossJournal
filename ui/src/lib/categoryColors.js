import { CATEGORY_TYPES } from './constants'

export function getCategoryTabColor(category, categories) {
  const typeInfo = CATEGORY_TYPES[category.type] ?? CATEGORY_TYPES.general

  if (category.type === 'default' || category.type === 'emergency') {
    return typeInfo.color
  }

  const palette = typeInfo.palette ?? [typeInfo.color ?? '#6b7280']
  const sameTypeCategories = categories.filter((item) => item.type === category.type)
  const shadeIndex = sameTypeCategories.findIndex((item) => item.id === category.id)

  return palette[Math.max(0, shadeIndex) % palette.length]
}
