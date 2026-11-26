import type { EnvironmentConfig } from './types'

/**
 * Environments used by the 3D viewer, AR and the adventure game.
 * Procedural environments are built by src/lib/engines/environment-builder.ts.
 */
export const environments: EnvironmentConfig[] = [
  {
    id: 'dinosaur-world',
    name: { en: 'Dinosaur World', ar: 'عالم الديناصورات' },
    skyColor: '#FFE0B2',
    groundColor: '#A5D6A7',
    fogColor: '#FFE0B2',
    fogDensity: 0.012,
    propSet: 'rocks',
    groundRadius: 30,
  },
  {
    id: 'sunny-garden',
    name: { en: 'Sunny Garden', ar: 'الحديقة المشمسة' },
    skyColor: '#FFF3E0',
    groundColor: '#C5E1A5',
    fogColor: '#FFF3E0',
    fogDensity: 0.01,
    propSet: 'flowers',
    groundRadius: 30,
  },
  {
    id: 'space-zone',
    name: { en: 'Space Zone', ar: 'منطقة الفضاء' },
    skyColor: '#311B92',
    groundColor: '#7E57C2',
    fogColor: '#311B92',
    fogDensity: 0.015,
    propSet: 'stars',
    groundRadius: 30,
  },
  {
    id: 'underwater-cove',
    name: { en: 'Underwater Cove', ar: 'الخليج تحت الماء' },
    skyColor: '#B2DFDB',
    groundColor: '#4DB6AC',
    fogColor: '#B2DFDB',
    fogDensity: 0.02,
    propSet: 'bubbles',
    groundRadius: 30,
  },
  {
    id: 'meadow-adventure',
    name: { en: 'Adventure Meadow', ar: 'مروج المغامرة' },
    skyColor: '#FFF8E1',
    groundColor: '#B3E5C2',
    fogColor: '#FFF8E1',
    fogDensity: 0.008,
    propSet: 'trees',
    groundRadius: 70,
  },
]

export function getEnvironment(id: string): EnvironmentConfig | undefined {
  return environments.find((e) => e.id === id)
}
