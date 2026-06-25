import { ChartLineUp } from '@phosphor-icons/react/dist/ssr'
import { crews } from '@/data/mock'
import { scoreColor } from '@/lib/utils'
import AnalyticsCharts from '@/components/analytics-charts'

export default function AnalyticsPage() {
  const avg = (key: keyof typeof crews[0]['history'][0]) =>
    Math.round(crews.reduce((s, c) => {
      const last = c.history[c.history.length - 1]
      return s + ((last?.[key] as number) ?? 0)
    }, 0) / crews.length)

  const metrics = [
    { label:'متوسط الرصد',      val: avg('detection'),   unit:'%' },
    { label:'متوسط التعرف',     val: avg('recognition'), unit:'%' },
    { label:'متوسط الاشتباك',  val: avg('engagement'),  unit:'%' },
    { label:'متوسط القرار',    val: avg('decision'),    unit:'%' },
    { label:'متوسط الإصابة',   val: avg('hit'),        unit:'%' },
    { label:'متوسط العام',      val: Math.round(crews.reduce((s,c) => s + c.avgPerformance, 0) / crews.length), unit:'%' },
  ]

  return (
    <div className="p-8 max-w-[1400px]">
      <div className="flex items-center gap-3 mb-8">
        <ChartLineUp size={18} className="text-txt-dim" />
        <h1 className="text-2xl font-bold text-txt-primary">التحليلات</h1>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-6 gap-4 mb-8">
        {metrics.map(m => (
          <div key={m.label} className="card p-4 text-center">
            <div className="text-txt-dim font-mono text-[9px] uppercase tracking-widest mb-2">{m.label}</div>
            <div className={`text-2xl font-mono font-bold ${scoreColor(m.val)}`}>{m.val}{m.unit}</div>
          </div>
        ))}
      </div>

      <AnalyticsCharts crews={crews} />

      {/* Level distribution */}
      <div className="card p-6 mt-6">
        <div className="section-header mb-5">
          <span className="section-bar" />
          <h2 className="section-title">توزيع مستويات الأطقم</h2>
        </div>
        <div className="space-y-3">
          {[5,4,3,2,1].map(lvl => {
            const lvlCrews = crews.filter(c => c.level === lvl)
            const pct      = Math.round((lvlCrews.length / crews.length) * 100)
            const label    = ['','مبتدئ','متوسط','متقدم','خبير','نخبة'][lvl]
            const color    = ['','text-threat','text-amber','text-cyan','text-green','text-green'][lvl]
            return (
              <div key={lvl} className="flex items-center gap-4">
                <div className="w-24 text-left">
                  <span className={`text-sm font-mono ${color}`}>M{lvl} — {label}</span>
                </div>
                <div className="flex-1 progress-bar">
                  <div
                    className={`progress-fill ${lvl >= 4 ? 'bg-green' : lvl === 3 ? 'bg-cyan' : lvl === 2 ? 'bg-amber' : 'bg-threat'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="w-20 flex items-center gap-2">
                  <span className="font-mono text-txt-secondary text-sm">{lvlCrews.length}</span>
                  <span className="text-txt-dim text-xs">({pct}%)</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
