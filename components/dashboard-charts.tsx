'use client'

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, Legend,
} from 'recharts'
import type { Crew } from '@/types'

export default function DashboardCharts({ crews }: { crews: Crew[] }) {
  // Build trend data from last 8 sessions across all crews
  const maxPts = Math.max(...crews.map(c => c.history.length))
  const trendData = Array.from({ length: 8 }, (_, i) => {
    const idx = Math.max(0, maxPts - 8 + i)
    const avg = (key: keyof typeof crews[0]['history'][0]) =>
      Math.round(crews.reduce((s, c) => s + ((c.history[idx]?.[key] as number) ?? 0), 0) / crews.length)
    return {
      session: `J${i + 1}`,
      overall: avg('overall'),
      detection: avg('detection'),
      engagement: avg('engagement'),
    }
  })

  // Radar: skill breakdown for top 3 crews
  const radarData = [
    { skill: 'الرصد',       ...Object.fromEntries(crews.slice(0,3).map(c => [c.name, c.history[c.history.length-1]?.detection ?? 0])) },
    { skill: 'الاشتباك',   ...Object.fromEntries(crews.slice(0,3).map(c => [c.name, c.history[c.history.length-1]?.engagement ?? 0])) },
    { skill: 'التعرف',     ...Object.fromEntries(crews.slice(0,3).map(c => [c.name, c.history[c.history.length-1]?.recognition ?? 0])) },
    { skill: 'القرار',     ...Object.fromEntries(crews.slice(0,3).map(c => [c.name, c.history[c.history.length-1]?.decision ?? 0])) },
    { skill: 'الإصابة',   ...Object.fromEntries(crews.slice(0,3).map(c => [c.name, c.history[c.history.length-1]?.hit ?? 0])) },
  ]

  const COLORS = ['#00d98b', '#3d9eff', '#ffb800']

  return (
    <div className="grid grid-cols-2 gap-6">
      {/* Trend chart */}
      <div className="card p-6">
        <div className="section-header">
          <span className="section-bar" />
          <h2 className="section-title">تطور الأداء العام</h2>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1d3050" />
            <XAxis dataKey="session" tick={{ fill: '#3a5878', fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
            <YAxis domain={[40, 100]} tick={{ fill: '#3a5878', fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
            <Tooltip
              contentStyle={{
                background: '#0f1d30', border: '1px solid #1d3050', borderRadius: 8,
                color: '#cfe0f5', fontFamily: 'IBM Plex Sans Arabic, sans-serif', fontSize: 12
              }}
              labelStyle={{ color: '#6b8db5', marginBottom: 4 }}
            />
            <Line type="monotone" dataKey="overall"    stroke="#00d98b" strokeWidth={2} dot={{ fill: '#00d98b', r: 3 }} name="الإجمالي" />
            <Line type="monotone" dataKey="detection"  stroke="#3d9eff" strokeWidth={1.5} dot={false} name="الرصد" strokeDasharray="4 2" />
            <Line type="monotone" dataKey="engagement" stroke="#ffb800" strokeWidth={1.5} dot={false} name="الاشتباك" strokeDasharray="4 2" />
            <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'IBM Plex Sans Arabic, sans-serif', paddingTop: 12 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Radar */}
      <div className="card p-6">
        <div className="section-header">
          <span className="section-bar" />
          <h2 className="section-title">مقارنة المهارات — الأطقم الثلاثة الأولى</h2>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={radarData} margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
            <PolarGrid stroke="#1d3050" />
            <PolarAngleAxis
              dataKey="skill"
              tick={{ fill: '#6b8db5', fontSize: 11, fontFamily: 'IBM Plex Sans Arabic, sans-serif' }}
            />
            {crews.slice(0, 3).map((crew, i) => (
              <Radar
                key={crew.id}
                name={crew.name}
                dataKey={crew.name}
                stroke={COLORS[i]}
                fill={COLORS[i]}
                fillOpacity={0.07}
                strokeWidth={1.5}
              />
            ))}
            <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Sans Arabic, sans-serif' }} />
            <Tooltip
              contentStyle={{
                background: '#0f1d30', border: '1px solid #1d3050', borderRadius: 8,
                color: '#cfe0f5', fontFamily: 'IBM Plex Sans Arabic', fontSize: 12
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
