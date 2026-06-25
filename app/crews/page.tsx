import Link from 'next/link'
import { TrendUp, TrendDown, Minus, Users, ArrowLeft } from '@phosphor-icons/react/dist/ssr'
import { crews } from '@/data/mock'
import { scoreColor, scoreBg, levelLabel, levelColor, formatDate } from '@/lib/utils'

export default function CrewsPage() {
  return (
    <div className="p-8 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Users size={15} className="text-txt-dim" />
            <span className="font-mono text-[11px] text-txt-dim uppercase tracking-widest">إدارة الأطقم</span>
          </div>
          <h1 className="text-2xl font-bold text-txt-primary">الأطقم المسجلة</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="card px-4 py-2 flex items-center gap-2">
            <span className="font-mono text-xs text-txt-dim">{crews.length} طاقم</span>
          </div>
        </div>
      </div>

      {/* Crew grid */}
      <div className="grid grid-cols-2 gap-5">
        {crews.map(crew => (
          <Link
            key={crew.id}
            href={`/crews/${crew.id}`}
            className="card-hover p-6 block group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-bg-elevated border border-border flex items-center justify-center shrink-0">
                  <span className="font-mono text-sm font-bold text-txt-secondary">{crew.level}</span>
                </div>
                <div>
                  <div className="text-txt-primary font-bold text-base">{crew.name}</div>
                  <div className="text-txt-dim text-xs font-mono">{crew.unit}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`tag border ${levelColor(crew.level)}`} style={{ borderColor: 'currentColor' }}>
                  {levelLabel(crew.level)}
                </span>
                {crew.trend === 'up'     && <TrendUp  size={16} className="text-green" weight="bold" />}
                {crew.trend === 'down'   && <TrendDown size={16} className="text-threat" weight="bold" />}
                {crew.trend === 'stable' && <Minus    size={16} className="text-txt-dim" weight="bold" />}
              </div>
            </div>

            {/* Performance bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-txt-dim text-xs">الأداء الإجمالي</span>
                <span className={`font-mono font-bold text-base ${scoreColor(crew.avgPerformance)}`}>
                  {crew.avgPerformance}%
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className={`progress-fill ${crew.avgPerformance >= 80 ? 'bg-green' : crew.avgPerformance >= 60 ? 'bg-amber' : 'bg-threat'}`}
                  style={{ width: `${crew.avgPerformance}%` }}
                />
              </div>
            </div>

            {/* Skill mini bars */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {['الرصد', 'التعرف', 'الاشتباك', 'القرار'].map((skill, i) => {
                const vals = [
                  crew.history[crew.history.length - 1]?.detection ?? 0,
                  crew.history[crew.history.length - 1]?.recognition ?? 0,
                  crew.history[crew.history.length - 1]?.engagement ?? 0,
                  crew.history[crew.history.length - 1]?.decision ?? 0,
                ]
                const v = vals[i]
                return (
                  <div key={skill} className="text-center">
                    <div className="text-txt-dim text-[9px] font-mono mb-1">{skill}</div>
                    <div className={`text-xs font-mono font-bold ${scoreColor(v)}`}>{v}</div>
                  </div>
                )
              })}
            </div>

            {/* Weaknesses */}
            {crew.weaknesses.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {crew.weaknesses.slice(0, 2).map((w, i) => (
                  <span key={i} className={`tag border ${
                    w.severity === 'high' ? 'border-threat/30 text-threat bg-threat/5' :
                    w.severity === 'medium' ? 'border-amber/30 text-amber bg-amber/5' :
                    'border-cyan/30 text-cyan bg-cyan/5'
                  }`}>
                    {w.skill}
                  </span>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-border-dim">
              <div className="flex items-center gap-3">
                <span className="text-txt-dim text-xs">{crew.totalSessions} جلسة</span>
                <span className="text-txt-dim/40">·</span>
                <span className="text-txt-dim text-xs font-mono">{formatDate(crew.lastSession)}</span>
              </div>
              <span className="text-green text-xs font-mono group-hover:text-green/80 flex items-center gap-1">
                التفاصيل <ArrowLeft size={11} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
