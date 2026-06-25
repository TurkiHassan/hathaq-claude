import type { Scenario, ScenarioTarget, TargetType, Environment, Difficulty, SkillTarget } from '@/types'

const TARGET_POOLS: Record<SkillTarget, TargetType[]> = {
  detection:    ['moving_vehicle', 'static_vehicle', 'observer'],
  recognition:  ['moving_vehicle', 'camouflaged', 'decoy_friendly', 'observer'],
  engagement:   ['moving_vehicle', 'static_vehicle', 'moving_vehicle'],
  decision:     ['moving_vehicle', 'decoy_friendly', 'camouflaged', 'decoy_friendly'],
  coordination: ['moving_vehicle', 'moving_vehicle', 'camouflaged', 'observer'],
  all:          ['moving_vehicle', 'static_vehicle', 'camouflaged', 'observer', 'decoy_friendly'],
}

const DIRECTIONS = [
  'أمام يمين', 'أمام', 'أمام يسار',
  'جانب يمين', 'جانب يسار',
]

const BEHAVIORS: Record<TargetType, string[]> = {
  moving_vehicle:  ['حركة بطيئة', 'حركة سريعة', 'متوقف ثم يتحرك', 'حركة غير منتظمة'],
  static_vehicle:  ['ثابت', 'ثابت مع محرك يعمل'],
  camouflaged:     ['تمويه جزئي', 'تمويه كامل', 'ظهور مفاجئ'],
  observer:        ['ثابت', 'مراقبة دورية'],
  decoy_friendly:  ['حركة طبيعية', 'يتوقف ويتحرك'],
}

const DURATIONS: Record<Difficulty, number> = {
  easy: 5, medium: 8, hard: 10, challenge: 12,
}

const TARGET_COUNTS: Record<Difficulty, [number, number]> = {
  easy: [3, 4], medium: [5, 6], hard: [7, 8], challenge: [9, 11],
}

const SITUATIONS: Record<Environment, string> = {
  desert:  'القوة الزرقاء في وضع دفاعي على تضاريس صحراوية مفتوحة مع تموجات أرضية خفية',
  urban:   'القوة الزرقاء تتحرك في بيئة حضرية كثيفة مع عوائق وأبنية',
  mountain:'القوة الزرقاء تمسك مرتفعًا استراتيجيًا في تضاريس جبلية وعرة',
  forest:  'القوة الزرقاء تعمل في منطقة غابات كثيفة مع رؤية محدودة',
  mixed:   'القوة الزرقاء تتحرك عبر تضاريس متنوعة تجمع بين الصحراء والمناطق الحضرية',
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function getPosition(direction: string, index: number, total: number): { x: number; y: number } {
  const margin = 15
  const spread = (100 - margin * 2) / (total + 1)
  const x = margin + spread * (index + 1) + rand(-10, 10)
  let y: number
  if (direction.includes('أمام')) y = rand(20, 38)
  else if (direction.includes('جانب')) y = rand(38, 58)
  else y = rand(55, 68)
  return { x: Math.min(85, Math.max(15, x)), y: Math.min(68, Math.max(18, y)) }
}

export function generateScenario(opts: {
  crewLevel:    number
  targetSkill:  SkillTarget
  environment:  Environment
  difficulty:   Difficulty
  weaknesses:   string[]
  lastScenarioId?: string
}): Scenario {
  const { crewLevel, targetSkill, environment, difficulty, weaknesses } = opts
  const duration = DURATIONS[difficulty]
  const [minT, maxT] = TARGET_COUNTS[difficulty]
  const targetCount = rand(minT, maxT)

  const pool = [...TARGET_POOLS[targetSkill]]
  // ensure at least one decoy if skill is recognition/decision
  if ((targetSkill === 'recognition' || targetSkill === 'decision') &&
      !pool.includes('decoy_friendly')) {
    pool.push('decoy_friendly')
  }

  const targets: ScenarioTarget[] = []
  const usedDirections: string[] = []
  let currentTime = rand(20, 40)

  for (let i = 0; i < targetCount; i++) {
    const type: TargetType = pick(pool)
    let direction = pick(DIRECTIONS)
    // avoid 3+ same direction
    if (usedDirections.filter(d => d === direction).length >= 2) {
      direction = DIRECTIONS.find(d => !usedDirections.includes(d)) ?? direction
    }
    usedDirections.push(direction)

    targets.push({
      id: i + 1,
      type,
      appearanceTime: currentTime,
      direction,
      behavior: pick(BEHAVIORS[type]),
      position: getPosition(direction, i, targetCount),
    })
    currentTime += rand(25, 70)
  }

  const redBehaviors = [
    'تكيفي - القوة الحمراء تعدل سلوكها بناءً على أداء القوة الزرقاء',
    'دفاعي - القوة الحمراء تزيد التمويه عند الاكتشاف المبكر',
    'هجومي - القوة الحمراء تتقدم عند تأخر الطاقم في الرصد',
    'مراوغ - القوة الحمراء تغير المواقع باستمرار لمنع التوقع',
  ]
  const focusMap: Record<SkillTarget, string> = {
    detection:    'التركيز على الرصد السريع للأهداف في مختلف الاتجاهات',
    recognition:  'التركيز على التعرف الدقيق في ظروف التمويه والأهداف الخداعية',
    engagement:   'التركيز على سرعة ودقة الاشتباك مع الأهداف المتحركة',
    decision:     'التركيز على دقة قرار الاشتباك مع وجود أهداف خداعية',
    coordination: 'التركيز على التنسيق الفوري بين أفراد الطاقم',
    all:          'تقييم شامل لجميع المهارات في سيناريو متكامل',
  }

  const weaknessNotes = weaknesses.length > 0
    ? `مع التركيز على معالجة ضعف ${weaknesses[0]}`
    : ''

  const id = `SCN-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`

  return {
    id,
    environment,
    difficulty,
    duration,
    situation: SITUATIONS[environment],
    targetSkill,
    targets,
    redForceBehavior: pick(redBehaviors),
    trainingFocus: focusMap[targetSkill] + (weaknessNotes ? ` — ${weaknessNotes}` : ''),
    successCriteria: buildSuccessCriteria(targetSkill, crewLevel),
    safetyRules: [
      'لا أهداف على مسافة أقل من 200 متر افتراضي',
      'حد أقصى هدفين ظاهرين في نفس اللحظة للمستويات 1-2',
      'لا يُبدأ التمرين إلا بعد اعتماد المدرب',
    ],
    generatedAt: new Date().toISOString(),
  }
}

function buildSuccessCriteria(skill: SkillTarget, level: number): string[] {
  const detRate = level >= 4 ? '90%' : level >= 3 ? '80%' : '70%'
  const recTime = level >= 4 ? '6' : level >= 3 ? '8' : '10'
  return {
    detection:    [`اكتشاف ${detRate} من الأهداف`, 'لا يتجاوز زمن الاكتشاف المعيار'],
    recognition:  [`تعرف صحيح على ${detRate} من الأهداف`, `متوسط زمن التعرف أقل من ${recTime} ثوانٍ`, 'لا اشتباك مع الأهداف الخداعية'],
    engagement:   [`دقة إصابة ${detRate}+`, 'زمن اشتباك ضمن المعيار'],
    decision:     ['دقة قرار 85%+', 'لا أخطاء مع الأهداف الصديقة'],
    coordination: ['تنسيق ≥ 3.5', 'انسجام واضح بين القائد والرامي'],
    all:          [`اكتشاف ${detRate} من الأهداف`, 'دقة قرار 80%+', 'أداء عام فوق المعيار'],
  }[skill]
}
