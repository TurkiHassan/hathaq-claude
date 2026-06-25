export type CrewMember = {
  id: string
  name: string
  rank: string
  role: 'commander' | 'gunner' | 'loader' | 'driver'
}

export type WeaknessLevel = 'high' | 'medium' | 'low'

export type Weakness = {
  skill: string
  severity: WeaknessLevel
  description: string
}

export type PerformancePoint = {
  sessionNum: number
  date: string
  overall: number
  detection: number
  recognition: number
  engagement: number
  decision: number
  hit: number
}

export type Crew = {
  id: string
  name: string
  unit: string
  level: 1 | 2 | 3 | 4 | 5
  members: CrewMember[]
  totalSessions: number
  avgPerformance: number
  weaknesses: Weakness[]
  trend: 'up' | 'down' | 'stable'
  history: PerformancePoint[]
  lastSession: string
}

export type TargetType =
  | 'moving_vehicle'
  | 'static_vehicle'
  | 'camouflaged'
  | 'observer'
  | 'decoy_friendly'

export type TargetState =
  | 'hidden'
  | 'visible'
  | 'detected'
  | 'recognized'
  | 'engaged'
  | 'dead'
  | 'missed'
  | 'wrongly_engaged'

export type ScenarioTarget = {
  id: number
  type: TargetType
  appearanceTime: number
  direction: string
  behavior: string
  position: { x: number; y: number }
}

export type Environment = 'desert' | 'urban' | 'mountain' | 'forest' | 'mixed'
export type Difficulty  = 'easy' | 'medium' | 'hard' | 'challenge'
export type SkillTarget = 'detection' | 'recognition' | 'engagement' | 'decision' | 'coordination' | 'all'

export type Scenario = {
  id: string
  environment: Environment
  difficulty: Difficulty
  duration: number
  situation: string
  targetSkill: SkillTarget
  targets: ScenarioTarget[]
  redForceBehavior: string
  trainingFocus: string
  successCriteria: string[]
  safetyRules: string[]
  generatedAt: string
}

export type SimEvent = {
  timestamp: number
  type: 'appear' | 'detected' | 'recognized' | 'engaged' | 'hit' | 'miss' | 'error' | 'red_adapt'
  targetId?: number
  description: string
  result?: string
}

export type SessionPerf = {
  detectionTimeAvg: number
  recognitionTimeAvg: number
  engagementTimeAvg: number
  decisionAccuracy: number
  hitAccuracy: number
  coordinationScore: number
  procedureCompliance: number
  errors: { type: string; desc: string; severity: 'critical'|'major'|'minor' }[]
  strengths: string[]
  improvements: string[]
  overallScore: number
}

export type Recommendation = {
  targetSkill: SkillTarget
  environment: Environment
  difficulty: Difficulty
  specialFocus: string
  note: string
}

export type TrainingSession = {
  id: string
  crewId: string
  crewName: string
  scenario: Scenario
  date: string
  performance: SessionPerf
  recommendation: Recommendation
  trainerNotes: string
  trainerRating: 'excellent' | 'good' | 'acceptable' | 'poor'
  events: SimEvent[]
}

export type RedForceRule = {
  id: string
  condition: string
  reaction: string
  priority: 'high' | 'medium' | 'low'
  enabled: boolean
  triggerCount: number
}

export type Benchmark = {
  detectionTime: number
  recognitionTime: number
  engagementTime: number
  hitAccuracy: number
  decisionAccuracy: number
  coordinationScore: number
}

export type Benchmarks = Record<number, Benchmark>
