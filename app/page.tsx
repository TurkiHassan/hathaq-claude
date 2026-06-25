import Link from 'next/link'
import {
  ArrowUpRight,
  TrendUp,
  TrendDown,
  Minus,
  Lightning,
  Target,
  Users,
  Crosshair,
  Star,
  ArrowLeft,
} from '@phosphor-icons/react/dist/ssr'
import { crews, recentSessions } from '@/data/mock'
import { scoreColor, scoreBg, levelLabel, levelColor, formatDate, ratingLabel, ratingColor } from '@/lib/utils'
import DashboardCharts from '@/components/dashboard-charts'

function StatCard({
  label, value, unit, sub, accent
}: {
  label: string; value: string | number; unit?: string; sub?: string; accent?: 'green' | 'amber' | 'threat' | 'blue'
}) {
  const accentMap = {
    green: 'text-green',
    amber: 'text-amber',
    threat: 'text-threat',
    blue: 'text-blue',
  }
  return (
    <div className="card p-5 flex flex-col gap-3">
      <span className="text-txt-dim text-xs font-mono uppercase tracking-widest">{label}</span>
      <div className="flex items-end gap-1.5">
        <span className={`stat-num ${accent ? accentMap[accent] : 'text-txt-primary'}`}>{value}</span>
        {unit && <span className="text-txt-dim text-sm font-mono mb-1">{unit}</span>}
      </div>
      {sub && <span className="text-txt-dim text-xs">{sub}</span>}
    </div>
  )
}

export default function Dashboard() {
  const avgPerf  = Math.round(crews.reduce((a, c) => a + c.avgPerformance, 0) / crews.length)
  const topCrew  = [...crews].sort((a, b) => b.avgPerformance - a.avgPerformance)[0]
  const weakCrew = [...crews].sort((a, b) => a.avgPerformance - b.avgPerformance)[0]
  const upCnt    = crews.filter(c => c.trend === 'up').length
  const totalSessions = crews.reduce((a, c) => a + c.totalSessions, 0)

  return (
    <div className="p-8 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="dot-live" />
            <span className="font-mono text-[11px] text-txt-dim uppercase tracking-widest">النظام نشط — تحديث لحظي</span>
          </div>
          <h1 className="text-2xl font-bold text-txt-primary leading-tight">لوحة القيادة</h1>
          <p className="text-txt-secondary text-sm mt-1">
            منظومة التدريب التكيفي — <span className="font-mono">{new Date().toLocaleDateString('ar-SA', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</span>
          </p>
        </div>
        <Link href="/training/new" className="btn-primary flex items-center gap-2">
          <Lightning size={15} weight="fill" />
          جلسة جديدة
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard label="الأطقم المسجلة"  value={crews.length}    unit="طاقم"    sub="8 أطقم نشطة" accent="blue" />
        <StatCard label="متوسط الأداء"     value={avgPerf}        unit="%"       sub={`${upCnt} أطقم في تحسن`} accent={avgPerf >= 80 ? 'green' : avgPerf >= 60 ? 'amber' : 'threat'} />
        <StatCard label="إجمالي الجلسات"   value={totalSessions}  unit="جلسة"    sub="منذ بداية التشغيل" />
        <StatCard label="سيناريوهات مولّدة" value="1,247"          unit="سيناريو" sub="صفر تكرار مباشر" accent="green" />
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        {/* Crew Performance Summary */}
        <div className="col-span-2 card p-6">
          <div className="section-header">
            <span className="section-bar" />
            <h2 className="section-title">أداء الأطقم</h2>
            <Link href="/crews" className="mr-auto text-xs text-txt-dim hover:text-green transition-colors flex items-center gap-1">
              عرض الكل
              <ArrowLeft size={12} />
            </Link>
          </div>

          <div className="space-y-3">
            {crews.slice(0, 6).map(crew => (
              <Link key={crew.id} href={`/crews/${crew.id}`} className="flex items-center gap-4 p-3 rounded-lg hover:bg-bg-elevated transition-colors group">
                {/* Rank dot */}
                <div className="w-8 h-8 rounded-lg bg-bg-elevated border border-border-dim flex items-center justify-center shrink-0 group-hover:border-border">
                  <span className="font-mono text-xs text-txt-dim">{String(crews.indexOf(crew) + 1).padStart(2,'0')}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-txt-primary text-sm font-medium truncate">{crew.name}</span>
                    <span className={`tag border ${levelColor(crew.level)}`} style={{ borderColor: 'currentColor', backgroundColor: 'transparent' }}>
                      {levelLabel(crew.level)}
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${crew.avgPerformance >= 80 ? 'bg-green' : crew.avgPerformance >= 60 ? 'bg-amber' : 'bg-threat'}`}
                      style={{ width: `${crew.avgPerformance}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`font-mono font-bold text-sm ${scoreColor(crew.avgPerformance)}`}>
                    {crew.avgPerformance}%
                  </span>
                  {crew.trend === 'up'     && <TrendUp  size={14} className="text-green" weight="bold" />}
                  {crew.trend === 'down'   && <TrendDown size={14} className="text-threat" weight="bold" />}
                  {crew.trend === 'stable' && <Minus    size={14} className="text-txt-dim" weight="bold" />}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          {/* Top crew */}
          <div className="card p-5 glow-green border-green/20">
            <div className="flex items-center gap-2 mb-3">
              <Star size={13} weight="fill" className="text-green" />
              <span className="text-txt-dim font-mono text-[10px] uppercase tracking-widest">الأفضل أداءً</span>
            </div>
            <div className="text-txt-primary font-bold text-lg">{topCrew.name}</div>
            <div className={`text-3xl font-mono font-bold mt-1 ${scoreColor(topCrew.avgPerformance)}`}>
              {topCrew.avgPerformance}%
            </div>
            <div className={`text-xs mt-2 ${levelColor(topCrew.level)}`}>
              المستوى {topCrew.level} — {levelLabel(topCrew.level)}
            </div>
          </div>

          {/* Weak crew */}
          <div className="card p-5 border-threat/20">
            <div className="flex items-center gap-2 mb-3">
              <Target size={13} weight="fill" className="text-threat" />
              <span className="text-txt-dim font-mono text-[10px] uppercase tracking-widest">يحتاج تدخل</span>
            </div>
            <div className="text-txt-primary font-bold text-lg">{weakCrew.name}</div>
            <div className="text-threat text-3xl font-mono font-bold mt-1">{weakCrew.avgPerformance}%</div>
            {weakCrew.weaknesses.length > 0 && (
              <div className="mt-2 text-xs text-txt-dim">
                ضعف: <span className="text-amber">{weakCrew.weaknesses[0].skill}</span>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="card p-5">
            <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-3">وصول سريع</div>
            <div className="space-y-2">
              <Link href="/training/new" className="flex items-center gap-2 text-txt-secondary hover:text-green text-sm transition-colors">
                <Lightning size={13} /> تدريب طارئ
              </Link>
              <Link href="/analytics" className="flex items-center gap-2 text-txt-secondary hover:text-green text-sm transition-colors">
                <ArrowUpRight size={13} /> التحليلات التفصيلية
              </Link>
              <Link href="/red-force" className="flex items-center gap-2 text-txt-secondary hover:text-green text-sm transition-colors">
                <Crosshair size={13} /> ضبط القوة الحمراء
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <DashboardCharts crews={crews} />

      {/* Recent sessions */}
      <div className="card mt-6">
        <div className="p-6 border-b border-border-dim section-header mb-0">
          <span className="section-bar" />
          <h2 className="section-title">آخر الجلسات التدريبية</h2>
          <Link href="/training/history" className="mr-auto text-xs text-txt-dim hover:text-green transition-colors">
            السجل الكامل
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>معرّف الجلسة</th>
                <th>الطاقم</th>
                <th>البيئة</th>
                <th>الصعوبة</th>
                <th>الأداء</th>
                <th>تقييم المدرب</th>
                <th>التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {recentSessions.map(s => (
                <tr key={s.id} className="cursor-pointer">
                  <td><span className="font-mono text-xs text-txt-dim">{s.id}</span></td>
                  <td><span className="text-txt-primary text-sm">{s.crewName}</span></td>
                  <td>
                    <span className="tag border border-blue/30 text-blue">
                      {{ desert:'صحراوي', urban:'حضري', mountain:'جبلي', forest:'غابات', mixed:'مختلط' }[s.scenario.environment]}
                    </span>
                  </td>
                  <td>
                    <span className="tag border border-border text-txt-secondary">
                      {{ easy:'سهل', medium:'متوسط', hard:'صعب', challenge:'تحدي' }[s.scenario.difficulty]}
                    </span>
                  </td>
                  <td>
                    <span className={`font-mono font-bold text-sm ${scoreColor(s.performance.overallScore)}`}>
                      {s.performance.overallScore}%
                    </span>
                  </td>
                  <td>
                    <span className={`tag border ${ratingColor(s.trainerRating)}`}>
                      {ratingLabel(s.trainerRating)}
                    </span>
                  </td>
                  <td><span className="font-mono text-xs text-txt-dim">{formatDate(s.date)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
