'use client'

import { useState } from 'react'
import { Crosshair, ToggleLeft, ToggleRight, Lightning } from '@phosphor-icons/react'
import { redForceRules } from '@/data/mock'
import type { RedForceRule } from '@/types'

const PRIORITY_STYLE = {
  high:   'border-threat/30 text-threat bg-threat/5',
  medium: 'border-amber/30 text-amber bg-amber/5',
  low:    'border-blue/30  text-blue  bg-blue/5',
}

const PRIORITY_LABEL = {
  high: 'أولوية عالية', medium: 'أولوية متوسطة', low: 'أولوية منخفضة'
}

export default function RedForcePage() {
  const [rules, setRules] = useState<RedForceRule[]>(redForceRules)

  const toggle = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r))
  }

  const enabled  = rules.filter(r => r.enabled).length
  const triggers = rules.reduce((s, r) => s + r.triggerCount, 0)

  return (
    <div className="p-8 max-w-[1100px]">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Crosshair size={15} className="text-threat" />
            <span className="font-mono text-[11px] text-txt-dim uppercase tracking-widest">إدارة القوة الحمراء الافتراضية</span>
          </div>
          <h1 className="text-2xl font-bold text-txt-primary">قواعد السلوك التكيفي</h1>
          <p className="text-txt-secondary text-sm mt-1">تحكم في كيفية استجابة القوة الحمراء لأداء الطاقم في الوقت الفعلي</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-5">
          <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-2">القواعد النشطة</div>
          <div className="text-green text-3xl font-mono font-bold">{enabled}/{rules.length}</div>
        </div>
        <div className="card p-5">
          <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-2">إجمالي التفعيلات</div>
          <div className="text-threat text-3xl font-mono font-bold">{triggers}</div>
        </div>
        <div className="card p-5">
          <div className="text-txt-dim font-mono text-[10px] uppercase tracking-widest mb-2">أكثر قاعدة تفعيلًا</div>
          <div className="text-txt-primary text-sm font-medium">
            {[...rules].sort((a,b) => b.triggerCount - a.triggerCount)[0]?.condition.slice(0,40)}...
          </div>
        </div>
      </div>

      {/* Rules */}
      <div className="space-y-3">
        {rules.map(rule => (
          <div
            key={rule.id}
            className={`card p-5 transition-all ${rule.enabled ? '' : 'opacity-50'}`}
          >
            <div className="flex items-start gap-4">
              {/* Toggle */}
              <button
                onClick={() => toggle(rule.id)}
                className="mt-0.5 shrink-0"
                aria-label={rule.enabled ? 'تعطيل' : 'تفعيل'}
              >
                {rule.enabled
                  ? <ToggleRight size={28} className="text-green" weight="fill" />
                  : <ToggleLeft  size={28} className="text-txt-dim" weight="fill" />
                }
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <span className="text-txt-primary font-medium text-sm">{rule.condition}</span>
                  <span className={`tag border ${PRIORITY_STYLE[rule.priority]}`}>
                    {PRIORITY_LABEL[rule.priority]}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs mb-3">
                  <Lightning size={11} className="text-threat shrink-0" />
                  <span className="text-txt-secondary">{rule.reaction}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-txt-dim text-[10px] font-mono">تفعيلات:</span>
                    <span className="text-threat font-mono text-xs font-bold">{rule.triggerCount}</span>
                  </div>
                  <div className="flex-1 progress-bar max-w-32">
                    <div
                      className="progress-fill bg-threat"
                      style={{ width: `${Math.min(100, (rule.triggerCount / Math.max(...rules.map(r=>r.triggerCount))) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Info banner */}
      <div className="card mt-6 p-5 border-green/20 bg-green/5">
        <div className="flex items-start gap-3">
          <Crosshair size={16} className="text-green mt-0.5 shrink-0" />
          <div>
            <div className="text-green font-semibold text-sm mb-1">كيف يعمل النظام التكيفي</div>
            <p className="text-txt-secondary text-xs leading-relaxed">
              تراقب القوة الحمراء الافتراضية أداء الطاقم في الوقت الفعلي. عند تحقق شرط قاعدة ما،
              تُفعّل الاستجابة المقابلة تلقائيًا — مثل زيادة التمويه عند الاكتشاف المبكر،
              أو التقدم الهجومي عند التأخر في الرصد.
              كل جلسة تدريبية تُحدّث إحصاءات التفعيل.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
