import type { CategoryConfig } from './types'

/**
 * Activity categories. To add one: append an entry here, then register
 * activities with category: '<id>'. See docs/content-management/adding-category.md
 */
export const categories: CategoryConfig[] = [
  { id: 'animals', title: { en: 'Animals', ar: 'الحيوانات' }, icon: 'Cat' },
  { id: 'dinosaurs', title: { en: 'Dinosaurs', ar: 'الديناصورات' }, icon: 'Bone' },
  { id: 'vehicles', title: { en: 'Vehicles', ar: 'المركبات' }, icon: 'Car' },
  { id: 'space', title: { en: 'Space', ar: 'الفضاء' }, icon: 'Rocket' },
  { id: 'nature', title: { en: 'Nature', ar: 'الطبيعة' }, icon: 'Leaf' },
  { id: 'marine-life', title: { en: 'Marine Life', ar: 'الحياة البحرية' }, icon: 'Fish' },
  { id: 'professions', title: { en: 'Professions', ar: 'المهن' }, icon: 'Stethoscope' },
  { id: 'fantasy', title: { en: 'Fantasy Characters', ar: 'شخصيات الخيال' }, icon: 'Wand2' },
  { id: 'alphabet', title: { en: 'Alphabet', ar: 'الحروف' }, icon: 'Type' },
  { id: 'numbers', title: { en: 'Numbers', ar: 'الأرقام' }, icon: 'Hash' },
  { id: 'shapes', title: { en: 'Shapes', ar: 'الأشكال' }, icon: 'Shapes' },
  { id: 'education', title: { en: 'Educational Activities', ar: 'أنشطة تعليمية' }, icon: 'GraduationCap' },
]

export function getCategory(id: string): CategoryConfig | undefined {
  return categories.find((c) => c.id === id)
}
