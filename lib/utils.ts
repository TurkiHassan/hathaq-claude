import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Difficulty, Environment, SkillTarget, TargetType } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const ENV_LABELS: Record<Environment, string> = {
  desert:  'صحراوية مفتوحة',
  urban:   'حضرية',
  mountain:'جبلية',
  forest:  'غابات',
  mixed:   'مختلطة',
}

export const DIFF_LABELS: Record<Difficulty, string> = {
  easy:      'سهل',
  medium:    'متوسط',
  hard:      'صعب',
  challenge: 'تحدي',
}

export const SKILL_LABELS: Record<SkillTarget, string> = {
  detection:    'الرصد',
  recognition:  'التعرف',
  engagement:   'الاشتباك',
  decision:     'القرار',
  coordination: 'التنسيق',
  all:          'شامل',
}

export const TARGET_LABELS: Record<TargetType, string> = {
  moving_vehicle:  'مركبة متحركة',
  static_vehicle:  'مركبة ثابتة',
  camouflaged:     'مركبة مموهة',
  observer:        'موقع راصد',
  decoy_friendly:  'هدف خداعي (صديق)',
}

export const ROLE_LABELS = {
  commander: 'قائد',
  gunner:    'رامٍ',
  loader:    'محمّل',
  driver:    'سائق',
}

export function scoreColor(score: number): string {
  if (score >= 80) return 'text-green'
  if (score >= 60) return 'text-amber'
  return 'text-threat'
}

export function scoreBg(score: number): string {
  if (score >= 80) return 'bg-green/10 border-green/30 text-green'
  if (score >= 60) return 'bg-amber/10 border-amber/30 text-amber'
  return 'bg-threat/10 border-threat/30 text-threat'
}

export function levelLabel(level: number): string {
  return ['', 'مبتدئ', 'متوسط', 'متقدم', 'خبير', 'نخبة'][level] ?? ''
}

export function levelColor(level: number): string {
  return [
    '',
    'text-threat/80',
    'text-amber/80',
    'text-cyan/80',
    'text-green/80',
    'text-green',
  ][level] ?? 'text-txt-secondary'
}

export function formatDate(d: string): string {
  return new Date(d).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function ratingLabel(r: string): string {
  return { excellent: 'ممتاز', good: 'جيد', acceptable: 'مقبول', poor: 'ضعيف' }[r] ?? r
}

export function ratingColor(r: string): string {
  return {
    excellent: 'text-green border-green/30 bg-green/10',
    good:      'text-blue  border-blue/30  bg-blue/10',
    acceptable:'text-amber border-amber/30 bg-amber/10',
    poor:      'text-threat border-threat/30 bg-threat/10',
  }[r] ?? ''
}

export function weaknessColor(s: string): string {
  return {
    high:   'text-threat bg-threat/10 border-threat/20',
    medium: 'text-amber  bg-amber/10  border-amber/20',
    low:    'text-cyan   bg-cyan/10   border-cyan/20',
  }[s] ?? ''
}
