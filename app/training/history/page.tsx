import { ClockCounterClockwise } from '@phosphor-icons/react/dist/ssr'
import { recentSessions } from '@/data/mock'
import { scoreColor, formatDate, ratingLabel, ratingColor } from '@/lib/utils'

export default function HistoryPage() {
  return (
    <div className="p-8 max-w-[1400px]">
      <div className="flex items-center gap-3 mb-8">
        <ClockCounterClockwise size={18} className="text-txt-dim" />
        <h1 className="text-2xl font-bold text-txt-primary">السجل التدريبي</h1>
        <span className="font-mono text-txt-dim text-sm">({recentSessions.length} جلسات)</span>
      </div>

      <div className="space-y-4">
        {recentSessions.map(s => (
          <div key={s.id} className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="card p-3 bg-bg-elevated">
                  <span className={`text-2xl font-mono font-bold ${scoreColor(s.performance.overallScore)}`}>
                    {s.performance.overallScore}%
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-txt-primary font-bold">{s.crewName}</span>
                    <span className="font-mono text-txt-dim text-xs">{s.scenario.id}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-txt-dim">
                    <span>{{ desert:'صحراوي', urban:'حضري', mountain:'جبلي', forest:'غابات', mixed:'مختلط' }[s.scenario.environment]}</span>
                    <span>·</span>
                    <span>{{ easy:'سهل', medium:'متوسط', hard:'صعب', challenge:'تحدي' }[s.scenario.difficulty]}</span>
                    <span>·</span>
                    <span className="font-mono">{formatDate(s.date)}</span>
                  </div>
                </div>
              </div>
              <span className={`tag border ${ratingColor(s.trainerRating)}`}>
                {ratingLabel(s.trainerRating)}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-3 mb-4">
              {[
                { label:'زمن الرصد',     val:`${s.performance.detectionTimeAvg}s` },
                { label:'زمن التعرف',    val:`${s.performance.recognitionTimeAvg}s` },
                { label:'زمن الاشتباك', val:`${s.performance.engagementTimeAvg}s` },
                { label:'دقة الإصابة',  val:`${s.performance.hitAccuracy}%`, score: s.performance.hitAccuracy },
                { label:'دقة القرار',   val:`${s.performance.decisionAccuracy}%`, score: s.performance.decisionAccuracy },
              ].map(k => (
                <div key={k.label} className="text-center p-3 rounded-lg bg-bg-elevated">
                  <div className="text-txt-dim text-[10px] font-mono mb-1">{k.label}</div>
                  <div className={`font-mono font-bold text-sm ${'score' in k ? scoreColor(k.score!) : 'text-txt-secondary'}`}>{k.val}</div>
                </div>
              ))}
            </div>

            {/* Errors & strengths */}
            <div className="grid grid-cols-2 gap-4">
              {s.performance.strengths.length > 0 && (
                <div>
                  <div className="text-txt-dim text-[10px] font-mono uppercase tracking-widest mb-2">نقاط القوة</div>
                  <div className="flex flex-wrap gap-1.5">
                    {s.performance.strengths.map((st, i) => (
                      <span key={i} className="tag border border-green/20 text-green bg-green/5">{st}</span>
                    ))}
                  </div>
                </div>
              )}
              {s.performance.improvements.length > 0 && (
                <div>
                  <div className="text-txt-dim text-[10px] font-mono uppercase tracking-widest mb-2">يحتاج تحسين</div>
                  <div className="flex flex-wrap gap-1.5">
                    {s.performance.improvements.map((im, i) => (
                      <span key={i} className="tag border border-amber/20 text-amber bg-amber/5">{im}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {s.trainerNotes && (
              <div className="mt-4 pt-4 border-t border-border-dim">
                <div className="text-txt-dim text-[10px] font-mono uppercase tracking-widest mb-1">ملاحظات المدرب</div>
                <p className="text-txt-secondary text-sm leading-relaxed">{s.trainerNotes}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
