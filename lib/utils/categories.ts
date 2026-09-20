export const ACTIVE_CATEGORY_SLUGS = [
  'elektronika',
  'telefonlar-va-planshetlar',
  'kiyimlar',
  'electronics',
  'phones-tablets',
  'clothing'
]

export const isActiveCategory = (slug: string) => {
  return ACTIVE_CATEGORY_SLUGS.includes(slug)
}
