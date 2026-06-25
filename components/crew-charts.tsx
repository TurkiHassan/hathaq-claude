'use client'

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts'
import type { Crew } from '@/types'

export default function CrewCharts({ crew }: { crew: Crew }) {
  const radarData = [
    { skill: 'الرصد',     value: crew.history[crew.history.length-1]?.detection ?? 0 },
    { skill: 'التعرف',    value: crew.history[crew.history.length-1]?.recognition ?? 0 },
    { skill: 'الاشتباك', value: crew.history[crew.history.length-1]?.engagement ?? 0 },
    { skill: 'القرار',   value: crew.history[crew.history.length-1]?.decision ?? 0 },
    { skill: 'الإصابة',  value: crew.history[crew.history.length-1]?.hit ?? 0 },
  ]

  const TT = {
    contentStyle: { background:'#0f1d30',border:'1px solid #1d3050',borderRadius:8,color:'#cfe0f5',fontFamily:'IBM Plex Sans Arabic, sans-serif',fontSize:12 },
    labelStyle:   { color:'#6b8db5', marginBottom:4 },
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="card p-5">
        <div className="section-header mb-4">
          <span className="section-bar" />
          <h3 className="text-txt-primary font-semibold text-sm">مسار الأداء</h3>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={crew.history} margin={{ top:5, right:10, left:-25, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1d3050" />
            <XAxis dataKey="sessionNum" tick={{ fill:'#3a5878', fontSize:10, fontFamily:'IBM Plex Mono' }} />
            <YAxis domain={[0, 100]} tick={{ fill:'#3a5878', fontSize:10, fontFamily:'IBM Plex Mono' }} />
            <Tooltip {...TT} />
            <Line type="monotone" dataKey="overall"    stroke="#00d98b" strokeWidth={2} dot={{ fill:'#00d98b', r:2.5 }} name="إجمالي" />
            <Line type="monotone" dataKey="detection"  stroke="#3d9eff" strokeWidth={1.5} dot={false} name="رصد" strokeDasharray="4 2" />
            <Line type="monotone" dataKey="engagement" stroke="#ffb800" strokeWidth={1.5} dot={false} name="اشتباك" strokeDasharray="4 2" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="card p-5">
        <div className="section-header mb-4">
          <span className="section-bar" />
          <h3 className="text-txt-primary font-semibold text-sm">توزيع المهارات</h3>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <RadarChart data={radarData} margin={{ top:0, right:20, left:20, bottom:0 }}>
            <PolarGrid stroke="#1d3050" />
            <PolarAngleAxis dataKey="skill" tick={{ fill:'#6b8db5', fontSize:11, fontFamily:'IBM Plex Sans Arabic' }} />
            <Radar name={crew.name} dataKey="value" stroke="#00d98b" fill="#00d98b" fillOpacity={0.1} strokeWidth={1.5} />
            <Tooltip {...TT} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
