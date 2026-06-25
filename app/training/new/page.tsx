'use client'

import { Suspense, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Users, Target, Crosshair, ChartLineUp, CheckCircle,
  ArrowRight, ArrowLeft, Gear,
} from '@phosphor-icons/react'
import { crews } from '@/data/mock'
import { generateScenario } from '@/lib/scenario-generator'
import { SKILL_LABELS, ENV_LABELS, DIFF_LABELS, scoreColor, levelLabel } from '@/lib/utils'
import type { Icon as PhIcon } from '@phosphor-icons/react'
import type { Crew, Scenario, SkillTarget, Environment, Difficulty, SimEvent } from '@/types'
import SimulationCanvas from '@/components/simulation-canvas'

type Step = 'crew' | 'params' | 'scenario' | 'simulate' | 'report'
const STEPS: { id: Step; label: string; icon: PhIcon }[] = [
  { id: 'crew',     label: 'اختيار الطاقم',   icon: Users },
  { id: 'params',  label: 'المعاملات',          icon: Gear },
  { id: 'scenario',label: 'السيناريو',           icon: Target },
  { id: 'simulate',label: 'المحاكاة',            icon: Crosshair },
  { id: 'report',  label: 'التقرير',             icon: ChartLineUp },
]

function NewTrainingInner() {
  const searchParams = useSearchParams()
  const defaultCrew  = searchParams.get('crew') ?? ''

  const [step,      setStep]      = useState<Step>('crew')
  const [crew,      setCrew]      = useState<Crew | null>(crews.find(c => c.id === defaultCrew) ?? null)
  const [skill,     setSkill]     = useState<SkillTarget>('all')
  const [env,       setEnv]       = useState<Environment>('desert')
  const [diff,      setDiff]      = useState<Difficulty>('medium')
  const [scenario,  setScenario]  = useState<Scenario | null>(null)
  const [simEvents, setSimEvents] = useState<SimEvent[]>([])
  const [simScore,  setSimScore]  = useState<{ hits:number; misses:number; errors:number; totalAppeared:number } | null>(null)
  const [notes,     setNotes]     = useState('')
  const [rating,    setRating]    = useState<'excellent'|'good'|'acceptable'|'poor'>('good')

  const stepIdx = STEPS.findIndex(s => s.id === step)

  const handleGenerate = () => {
    if (!crew) return
    const scn = generateScenario({
      crewLevel:    crew.level,
      targetSkill:  skill,
      environment:  env,
      difficulty:   diff,
      weaknesses:   crew.weaknesses.map(w => w.skill),
    })
    setScenario(scn)
    setStep('scenario')
  }

  const handleSimComplete = useCallback((events: SimEvent[], score: typeof simScore) => {
    setSimEvents(events)
    setSimScore(score)
    setTimeout(() => setStep('report'), 1200)
  }, [])

  const accuracy = simScore && simScore.totalAppeared > 0
    ? Math.round((simScore.hits / simScore.totalAppeared) * 100)
    : 0

  const overallScore = simScore
    ? Math.round(accuracy * 0.6 + (simScore.errors === 0 ? 30 : Math.max(0, 30 - simScore.errors * 10)) + 10)
    : 0

  return (
    <div className="p-8 max-w-[1100px]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-txt-primary mb-1">جلسة تدريبية جديدة</h1>
        <p className="text-txt-secondary text-sm">توليد سيناريو تكيفي وتشغيل المحاكاة</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-10 card p-4">
        {STEPS.map((s, i) => {
          const done    = i < stepIdx
          const current = i === stepIdx
          const Icon    = s.icon as React.ComponentType<{ size?: number; weight?: string; className?: string }>
          return (
            <div key={s.id} className="flex items-center flex-1">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                current ? 'bg-green/10 border border-green/20' :
                done    ? 'opacity-60' : 'opacity-30'
              }`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono border ${
                  current ? 'bg-green/10 border-green/30 text-green' :
                  done    ? 'bg-bg-elevated border-border text-green' :
                  'bg-bg-elevated border-border-dim text-txt-dim'
                }`}>
                  {done ? <CheckCircle size={14} weight="fill" className="text-green" /> : i + 1}
                </div>
                <span className={`text-sm whitespace-nowrap ${current ? 'text-green font-medium' : done ? 'text-txt-secondary' : 'text-txt-dim'}`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-px flex-1 mx-2 ${i < stepIdx ? 'bg-green/30' : 'bg-border-dim'}`} />
              )}
            </div>
          )
        })}
      </div>

      {/* ── Step 1: Crew ── */}
      {step === 'crew' && (
        <div>
          <div className="section-header mb-6">
            <span className="section-bar" />
            <h2 className="section-title">اختر الطاقم</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-8">
            {crews.map(c => (
              <button
                key={c.id}
                onClick={() => setCrew(c)}
                className={`text-right p-5 rounded-xl border transition-all ${
                  crew?.id === c.id
                    ? 'border-green/40 bg-green/5 glow-green'
                    : 'border-border-dim hover:border-border bg-bg-card'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-txt-primary font-bold">{c.name}</span>
                  <span className={`tag border ${
                    c.level >= 4 ? 'border-green/30 text-green' :
                    c.level === 3 ? 'border-cyan/30 text-cyan' :
                    c.level === 2 ? 'border-amber/30 text-amber' : 'border-threat/30 text-threat'
                  }`}>M{c.level} — {levelLabel(c.level)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex-1 progress-bar ml-3">
                    <div
                      className={`progress-fill ${c.avgPerformance >= 80 ? 'bg-green' : c.avgPerformance >= 60 ? 'bg-amber' : 'bg-threat'}`}
                      style={{ width: `${c.avgPerformance}%` }}
                    />
                  </div>
                  <span className={`font-mono font-bold text-sm shrink-0 ${scoreColor(c.avgPerformance)}`}>{c.avgPerformance}%</span>
                </div>
                <div className="text-txt-dim text-xs font-mono mt-2">{c.unit} · {c.totalSessions} جلسة</div>
              </button>
            ))}
          </div>
          <div className="flex justify-start">
            <button onClick={() => crew && setStep('params')} disabled={!crew} className="btn-primary flex items-center gap-2 disabled:opacity-40">
              التالي — المعاملات
              <ArrowLeft size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ── Step 2: Params ── */}
      {step === 'params' && (
        <div>
          <div className="section-header mb-6">
            <span className="section-bar" />
            <h2 className="section-title">معاملات السيناريو</h2>
            <span className="text-txt-dim text-sm mr-2">· الطاقم: <span className="text-txt-secondary">{crew?.name}</span></span>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-8">
            {/* Skill target */}
            <div className="card p-5">
              <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-4">الهدف التدريبي</div>
              <div className="space-y-2">
                {(Object.entries(SKILL_LABELS) as [SkillTarget, string][]).map(([k, v]) => (
                  <button key={k} onClick={() => setSkill(k)}
                    className={`w-full text-right px-3 py-2.5 rounded-lg text-sm transition-all border ${
                      skill === k ? 'bg-green/10 border-green/30 text-green' : 'border-border-dim text-txt-secondary hover:border-border'
                    }`}>
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Environment */}
            <div className="card p-5">
              <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-4">البيئة</div>
              <div className="space-y-2">
                {(Object.entries(ENV_LABELS) as [Environment, string][]).map(([k, v]) => (
                  <button key={k} onClick={() => setEnv(k)}
                    className={`w-full text-right px-3 py-2.5 rounded-lg text-sm transition-all border ${
                      env === k ? 'bg-blue/10 border-blue/30 text-blue' : 'border-border-dim text-txt-secondary hover:border-border'
                    }`}>
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div className="card p-5">
              <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-4">مستوى الصعوبة</div>
              <div className="space-y-2">
                {(Object.entries(DIFF_LABELS) as [Difficulty, string][]).map(([k, v]) => (
                  <button key={k} onClick={() => setDiff(k)}
                    className={`w-full text-right px-3 py-2.5 rounded-lg text-sm transition-all border ${
                      diff === k ? 'bg-amber/10 border-amber/30 text-amber' : 'border-border-dim text-txt-secondary hover:border-border'
                    }`}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep('crew')} className="btn-ghost flex items-center gap-2">
              <ArrowRight size={14} />
              السابق
            </button>
            <button onClick={handleGenerate} className="btn-primary flex items-center gap-2">
              توليد السيناريو
              <ArrowLeft size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: Scenario ── */}
      {step === 'scenario' && scenario && (
        <div>
          <div className="section-header mb-6">
            <span className="section-bar" />
            <h2 className="section-title">السيناريو المولّد</h2>
            <span className="font-mono text-txt-dim text-sm mr-2">{scenario.id}</span>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="card p-6">
              <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-3">الموقف التعبوي</div>
              <p className="text-txt-secondary text-sm leading-relaxed">{scenario.situation}</p>
            </div>
            <div className="card p-6">
              <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-3">هدف التدريب</div>
              <p className="text-txt-secondary text-sm leading-relaxed">{scenario.trainingFocus}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="card p-5">
              <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-3">الأهداف ({scenario.targets.length})</div>
              <div className="space-y-2">
                {scenario.targets.map(t => (
                  <div key={t.id} className="flex items-center gap-2 text-xs">
                    <span className="text-txt-dim font-mono">#{t.id}</span>
                    <span className="text-txt-secondary">{t.direction}</span>
                    <span className="text-txt-dim">·</span>
                    <span className="text-txt-secondary">
                      {{ moving_vehicle:'م.متحركة', static_vehicle:'م.ثابتة', camouflaged:'مموهة', observer:'راصد', decoy_friendly:'خداعي' }[t.type]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-5">
              <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-3">معايير النجاح</div>
              <div className="space-y-2">
                {scenario.successCriteria.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="text-green">✓</span>
                    <span className="text-txt-secondary">{c}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-5">
              <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-3">سلوك القوة الحمراء</div>
              <p className="text-txt-secondary text-xs leading-relaxed">{scenario.redForceBehavior}</p>
              <div className="mt-3 pt-3 border-t border-border-dim">
                <div className="text-txt-dim text-[10px] font-mono mb-1">المدة</div>
                <div className="text-txt-primary font-mono font-bold">{scenario.duration} دقائق</div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep('params')} className="btn-ghost flex items-center gap-2">
              <ArrowRight size={14} />
              إعادة التوليد
            </button>
            <button onClick={() => setStep('simulate')} className="btn-primary flex items-center gap-2">
              بدء المحاكاة
              <ArrowLeft size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ── Step 4: Simulate ── */}
      {step === 'simulate' && scenario && crew && (
        <div>
          <div className="section-header mb-4">
            <span className="section-bar" />
            <h2 className="section-title">المحاكاة — {scenario.id}</h2>
          </div>
          <div style={{ height: 600 }}>
            <SimulationCanvas
              scenario={scenario}
              crewLevel={crew.level}
              onComplete={handleSimComplete}
            />
          </div>
        </div>
      )}

      {/* ── Step 5: Report ── */}
      {step === 'report' && scenario && crew && simScore && (
        <div>
          <div className="section-header mb-6">
            <span className="section-bar" />
            <h2 className="section-title">تقرير الجلسة</h2>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { label:'الأداء الإجمالي', val:`${overallScore}%`, color: scoreColor(overallScore) },
              { label:'الإصابات',          val:`${simScore.hits}/${simScore.totalAppeared}`, color:'text-green' },
              { label:'الأخطاء',           val:`${simScore.errors}`, color: simScore.errors > 0 ? 'text-threat' : 'text-txt-secondary' },
              { label:'الدقة',            val:`${accuracy}%`, color: scoreColor(accuracy) },
            ].map(k => (
              <div key={k.label} className="card p-5 text-center">
                <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-2">{k.label}</div>
                <div className={`text-3xl font-mono font-bold ${k.color}`}>{k.val}</div>
              </div>
            ))}
          </div>

          {/* Events timeline */}
          <div className="card p-5 mb-6">
            <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-4">تسلسل الأحداث</div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {simEvents.map((e, i) => (
                <div key={i} className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-txt-dim w-12 shrink-0">{String(e.timestamp).padStart(4,'0')}s</span>
                  <span className={`w-2 h-2 rounded-full shrink-0 ${
                    e.type === 'hit'   ? 'bg-green' :
                    e.type === 'error' ? 'bg-threat' :
                    e.type === 'miss'  ? 'bg-amber' : 'bg-txt-dim'
                  }`} />
                  <span className="text-txt-secondary">{e.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Trainer notes */}
          <div className="card p-5 mb-6">
            <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-3">ملاحظات المدرب</div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="أضف ملاحظاتك حول أداء الطاقم..."
              rows={3}
              className="w-full bg-bg-elevated border border-border-dim rounded-lg p-3 text-txt-secondary text-sm resize-none focus:outline-none focus:border-green/40"
            />
            <div className="flex gap-2 mt-3">
              {(['excellent','good','acceptable','poor'] as const).map(r => (
                <button
                  key={r}
                  onClick={() => setRating(r)}
                  className={`px-4 py-1.5 rounded-lg text-xs border transition-all ${
                    rating === r ? (
                      r === 'excellent' ? 'bg-green/10 border-green/30 text-green' :
                      r === 'good'      ? 'bg-blue/10  border-blue/30  text-blue' :
                      r === 'acceptable'? 'bg-amber/10 border-amber/30 text-amber' :
                      'bg-threat/10 border-threat/30 text-threat'
                    ) : 'border-border-dim text-txt-dim hover:border-border'
                  }`}
                >
                  {{'excellent':'ممتاز','good':'جيد','acceptable':'مقبول','poor':'ضعيف'}[r]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setStep('crew'); setCrew(null); setScenario(null)
                setSimEvents([]); setSimScore(null); setNotes('')
              }}
              className="btn-ghost flex items-center gap-2"
            >
              جلسة جديدة
            </button>
            <button className="btn-primary flex items-center gap-2">
              حفظ التقرير
              <CheckCircle size={14} weight="fill" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function NewTrainingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-txt-dim font-mono">تحميل...</div>}>
      <NewTrainingInner />
    </Suspense>
  )
}
