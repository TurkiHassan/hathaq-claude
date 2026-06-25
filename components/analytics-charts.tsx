'use client'

import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  ScatterChart, Scatter, LineChart, Line,
} from 'recharts'
import type { Crew } from '@/types'

export default function AnalyticsCharts({ crews }: { crews: Crew[] }) {
  const barData = crews.map(c => ({
    name: c.name.replace('فريق ', ''),
    رصد:     c.history[c.history.length-1]?.detection ?? 0,
    اشتباك:  c.history[c.history.length-1]?.engagement ?? 0,
    إصابة:   c.history[c.history.length-1]?.hit ?? 0,
  }))

  const trendData = Array.from({ length: 10 }, (_, i) => {
    const avg = (key: keyof typeof crews[0]['history'][0]) => {
      const vals = crews.map(c => (c.history[i]?.[key] as number) ?? 0)
      return Math.round(vals.reduce((s,v) => s+v,0) / vals.length)
    }
    return { session: `J${i+1}`, متوسط: avg('overall'), رصد: avg('detection'), اشتباك: avg('engagement') }
  })

  const TT = {
    contentStyle: { background:'#0f1d30',border:'1px solid #1d3050',borderRadius:8,color:'#cfe0f5',fontFamily:'IBM Plex Sans Arabic, sans-serif',fontSize:12 },
  }

  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="card p-6">
        <div className="section-header mb-4">
          <span className="section-bar" />
          <h2 className="section-title">مقارنة الأطقم — المهارات الأساسية</h2>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={barData} margin={{ top:5, right:10, left:-20, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1d3050" />
            <XAxis dataKey="name" tick={{ fill:'#3a5878', fontSize:10, fontFamily:'IBM Plex Sans Arabic' }} />
            <YAxis domain={[0,100]} tick={{ fill:'#3a5878', fontSize:10, fontFamily:'IBM Plex Mono' }} />
            <Tooltip {...TT} />
            <Bar dataKey="رصد"     fill="#3d9eff" radius={[3,3,0,0]} opacity={0.85} />
            <Bar dataKey="اشتباك" fill="#00d98b" radius={[3,3,0,0]} opacity={0.85} />
            <Bar dataKey="إصابة"  fill="#ffb800" radius={[3,3,0,0]} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card p-6">
        <div className="section-header mb-4">
          <span className="section-bar" />
          <h2 className="section-title">منحنى الأداء الكلي</h2>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={trendData} margin={{ top:5, right:10, left:-20, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1d3050" />
            <XAxis dataKey="session" tick={{ fill:'#3a5878', fontSize:10, fontFamily:'IBM Plex Mono' }} />
            <YAxis domain={[30,100]} tick={{ fill:'#3a5878', fontSize:10, fontFamily:'IBM Plex Mono' }} />
            <Tooltip {...TT} />
            <Line type="monotone" dataKey="متوسط"   stroke="#00d98b" strokeWidth={2.5} dot={{ fill:'#00d98b', r:3 }} />
            <Line type="monotone" dataKey="رصد"     stroke="#3d9eff" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
            <Line type="monotone" dataKey="اشتباك"  stroke="#ffb800" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
