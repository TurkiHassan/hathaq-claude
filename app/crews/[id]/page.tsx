import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Lightning } from '@phosphor-icons/react/dist/ssr'
import { crews, recentSessions } from '@/data/mock'
import { scoreColor, levelLabel, levelColor, formatDate, weaknessColor } from '@/lib/utils'
import CrewCharts from '@/components/crew-charts'

export default function CrewDetailPage({ params }: { params: { id: string } }) {
  const crew = crews.find(c => c.id === params.id)
  if (!crew) notFound()

  const sessions = recentSessions.filter(s => s.crewId === crew.id)
  const latest   = crew.history[crew.history.length - 1]

  const ROLE_MAP: Record<string, string> = {
    commander: 'قائد', gunner: 'رامٍ', loader: 'محمّل', driver: 'سائق'
  }

  return (
    <div className="p-8 max-w-[1400px]">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-txt-dim text-sm mb-6">
        <Link href="/crews" className="hover:text-green transition-colors">الأطقم</Link>
        <ArrowRight size={12} />
        <span className="text-txt-secondary">{crew.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-bg-elevated border border-border flex items-center justify-center">
            <span className="font-mono text-2xl font-bold text-txt-secondary">{crew.level}</span>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-txt-primary">{crew.name}</h1>
              <span className={`tag border ${levelColor(crew.level)}`} style={{ borderColor: 'currentColor' }}>
                {levelLabel(crew.level)}
              </span>
            </div>
            <div className="text-txt-dim text-sm font-mono">{crew.unit}</div>
          </div>
        </div>
        <Link href={`/training/new?crew=${crew.id}`} className="btn-primary flex items-center gap-2">
          <Lightning size={14} weight="fill" />
          جلسة جديدة
        </Link>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        {[
          { label: 'الأداء العام',    value: `${crew.avgPerformance}%`, color: scoreColor(crew.avgPerformance) },
          { label: 'الرصد',          value: `${latest?.detection ?? '—'}%`,   color: scoreColor(latest?.detection ?? 0) },
          { label: 'التعرف',         value: `${latest?.recognition ?? '—'}%`, color: scoreColor(latest?.recognition ?? 0) },
          { label: 'الاشتباك',      value: `${latest?.engagement ?? '—'}%`,  color: scoreColor(latest?.engagement ?? 0) },
          { label: 'الجلسات',        value: crew.totalSessions,           color: 'text-txt-primary' },
        ].map(k => (
          <div key={k.label} className="card p-4">
            <div className="text-txt-dim text-[10px] font-mono uppercase tracking-widest mb-2">{k.label}</div>
            <div className={`text-2xl font-mono font-bold ${k.color}`}>{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        {/* Charts */}
        <div className="col-span-2">
          <CrewCharts crew={crew} />
        </div>

        {/* Right: weaknesses + members */}
        <div className="flex flex-col gap-4">
          {/* Weaknesses */}
          <div className="card p-5">
            <div className="section-header mb-4">
              <span className="section-bar" />
              <h3 className="text-txt-primary font-semibold">نقاط الضعف</h3>
            </div>
            {crew.weaknesses.length === 0 ? (
              <div className="text-txt-dim text-sm">لا نقاط ضعف مسجلة</div>
            ) : (
              <div className="space-y-3">
                {crew.weaknesses.map((w, i) => (
                  <div key={i} className="p-3 rounded-lg bg-bg-elevated">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-txt-primary text-sm font-medium">{w.skill}</span>
                      <span className={`tag border ${weaknessColor(w.severity)}`}>
                        {w.severity === 'high' ? 'حرج' : w.severity === 'medium' ? 'متوسط' : 'خفيف'}
                      </span>
                    </div>
                    <p className="text-txt-dim text-xs leading-relaxed">{w.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Members */}
          <div className="card p-5">
            <div className="section-header mb-4">
              <span className="section-bar" />
              <h3 className="text-txt-primary font-semibold">أفراد الطاقم</h3>
            </div>
            <div className="space-y-2">
              {crew.members.map(m => (
                <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-bg-elevated">
                  <div className="w-7 h-7 rounded-lg bg-bg-card border border-border-dim flex items-center justify-center shrink-0">
                    <span className="text-[9px] font-mono text-txt-dim">
                      {{ commander: 'ق', gunner: 'ر', loader: 'م', driver: 'س' }[m.role]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-txt-primary text-sm truncate">{m.name}</div>
                    <div className="text-txt-dim text-[10px] font-mono">{m.rank}</div>
                  </div>
                  <span className="text-txt-dim text-[10px] shrink-0">{ROLE_MAP[m.role]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Session history */}
      {sessions.length > 0 && (
        <div className="card">
          <div className="p-5 border-b border-border-dim section-header mb-0">
            <span className="section-bar" />
            <h3 className="text-txt-primary font-semibold">جلسات الطاقم</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>السيناريو</th>
                  <th>الأداء</th>
                  <th>الرصد</th>
                  <th>الاشتباك</th>
                  <th>الدقة</th>
                  <th>التقييم</th>
                  <th>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map(s => (
                  <tr key={s.id}>
                    <td><span className="font-mono text-xs">{s.scenario.id}</span></td>
                    <td><span className={`font-mono font-bold ${scoreColor(s.performance.overallScore)}`}>{s.performance.overallScore}%</span></td>
                    <td><span className={`font-mono text-sm ${scoreColor(s.performance.detectionTimeAvg < 5 ? 85 : s.performance.detectionTimeAvg < 8 ? 65 : 40)}`}>{s.performance.detectionTimeAvg}s</span></td>
                    <td><span className="font-mono text-sm text-txt-secondary">{s.performance.engagementTimeAvg}s</span></td>
                    <td><span className={`font-mono font-bold ${scoreColor(s.performance.hitAccuracy)}`}>{s.performance.hitAccuracy}%</span></td>
                    <td>
                      <span className={`tag border ${
                        { excellent:'border-green/30 text-green bg-green/5', good:'border-blue/30 text-blue bg-blue/5',
                          acceptable:'border-amber/30 text-amber bg-amber/5', poor:'border-threat/30 text-threat bg-threat/5'
                        }[s.trainerRating]
                      }`}>
                        {{'excellent':'ممتاز','good':'جيد','acceptable':'مقبول','poor':'ضعيف'}[s.trainerRating]}
                      </span>
                    </td>
                    <td><span className="font-mono text-xs text-txt-dim">{formatDate(s.date)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
