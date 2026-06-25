'use client'

import { useRef, useEffect, useMemo, useCallback, useState } from 'react'
import type { Scenario, TargetState, SimEvent } from '@/types'

type LiveTarget = {
  id:           number
  x:            number
  y:            number
  state:        TargetState
  type:         Scenario['targets'][0]['type']
  moveAngle:    number
  pulsePhase:   number
}

type Score = { hits: number; misses: number; errors: number; totalAppeared: number }

type SimState = {
  targets:  LiveTarget[]
  events:   SimEvent[]
  elapsed:  number
  running:  boolean
  finished: boolean
  score:    Score
}

const COLORS: Record<TargetState, string> = {
  hidden:          '#1d3050',
  visible:         '#ffb800',
  detected:        '#3d9eff',
  recognized:      '#00e5ff',
  engaged:         '#00d98b',
  dead:            '#00d98b',
  missed:          '#ff3a45',
  wrongly_engaged: '#ff3a45',
}

const TYPE_LABELS: Record<LiveTarget['type'], string> = {
  moving_vehicle: 'م.متحركة',
  static_vehicle: 'م.ثابتة',
  camouflaged:    'مموهة',
  observer:       'راصد',
  decoy_friendly: 'خداعي',
}

/* ── Canvas drawing helpers ─────────────────────── */

function drawHexGrid(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.strokeStyle = '#1d3050'; ctx.lineWidth = 0.3
  const s = 28
  for (let col = 0; col * (s * 1.732) < W + s * 2; col++) {
    for (let row = 0; row * (s * 1.5) < H + s * 2; row++) {
      const cx = col * s * 1.732 + (row % 2 ? s * 0.866 : 0) - s
      const cy = row * s * 1.5 - s
      ctx.beginPath()
      for (let a = 0; a < 6; a++) {
        const ang = (Math.PI / 3) * a - Math.PI / 6
        const px = cx + s * 0.9 * Math.cos(ang), py = cy + s * 0.9 * Math.sin(ang)
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
      }
      ctx.closePath(); ctx.stroke()
    }
  }
}

function drawCompass(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.strokeStyle = '#254870'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke()
  const dirs = ['ش', 'شرق', 'ج', 'غرب']
  const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]
  dirs.forEach((d, i) => {
    const a = angles[i] - Math.PI / 2
    ctx.fillStyle = i === 0 ? '#ff3a45' : '#3a5878'
    ctx.font = 'bold 10px "IBM Plex Mono"'
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(d, x + (r + 14) * Math.cos(a), y + (r + 14) * Math.sin(a))
    ctx.strokeStyle = i === 0 ? '#ff3a45' : '#254870'
    ctx.lineWidth = i === 0 ? 1.5 : 0.8
    ctx.beginPath()
    ctx.moveTo(x + r * 0.4 * Math.cos(a), y + r * 0.4 * Math.sin(a))
    ctx.lineTo(x + r * 0.9 * Math.cos(a), y + r * 0.9 * Math.sin(a))
    ctx.stroke()
  })
}

function drawTank(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle)
  ctx.fillStyle = '#0b3d1f'; ctx.strokeStyle = '#00d98b'; ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.roundRect(-12, -8, 24, 16, 3); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#0d5529'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  ctx.strokeStyle = '#00d98b'; ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(18, 0); ctx.stroke()
  ctx.fillStyle = '#254870'
  ctx.fillRect(-12, -11, 24, 3); ctx.fillRect(-12, 8, 24, 3)
  ctx.restore()
}

function drawScanLine(ctx: CanvasRenderingContext2D, W: number, H: number, t: number) {
  const y = ((t * 0.04) % 1) * H
  const grad = ctx.createLinearGradient(0, y - 30, 0, y + 30)
  grad.addColorStop(0, 'rgba(0,217,139,0)'); grad.addColorStop(0.5, 'rgba(0,217,139,0.03)'); grad.addColorStop(1, 'rgba(0,217,139,0)')
  ctx.fillStyle = grad; ctx.fillRect(0, y - 30, W, 60)
}

function drawTarget(ctx: CanvasRenderingContext2D, t: LiveTarget, now: number) {
  if (t.state === 'hidden') return
  const pulse = Math.sin(now * 0.003 + t.pulsePhase)
  const color = COLORS[t.state]
  ctx.save(); ctx.translate(t.x, t.y)

  if (t.state === 'detected') {
    const arcR = 28 + pulse * 3
    ctx.beginPath(); ctx.arc(0, 0, arcR, 0, Math.PI * 2)
    ctx.strokeStyle = '#3d9eff33'; ctx.lineWidth = 12; ctx.stroke()
    ctx.beginPath(); ctx.arc(0, 0, arcR, 0, Math.PI * 2)
    ctx.strokeStyle = '#3d9eff'; ctx.lineWidth = 1; ctx.stroke()
  }

  if (t.state === 'dead') {
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath(); ctx.arc(0, 0, i * 12, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(0,217,139,${0.3 / i})`; ctx.lineWidth = i === 1 ? 2 : 1; ctx.stroke()
    }
    ctx.fillStyle = '#00d98b33'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#00d98b'; ctx.font = 'bold 10px "IBM Plex Mono"'
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✓', 0, 0)
    ctx.restore(); return
  }

  if (t.state === 'missed' || t.state === 'wrongly_engaged') {
    ctx.strokeStyle = '#ff3a45'; ctx.lineWidth = 2
    const s = 10
    ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.stroke()
    ctx.restore(); return
  }

  const isDecoy = t.type === 'decoy_friendly'
  const isCamo  = t.type === 'camouflaged'

  ctx.beginPath()
  if (isDecoy) {
    ctx.moveTo(0, -14); ctx.lineTo(12, 10); ctx.lineTo(-12, 10); ctx.closePath()
    ctx.fillStyle = '#0e2e5a'; ctx.strokeStyle = '#3d9eff'
  } else if (t.type === 'observer') {
    ctx.arc(0, 0, 10, 0, Math.PI * 2)
    ctx.fillStyle = '#0b1525'; ctx.strokeStyle = color
  } else {
    ctx.rect(-12, -8, 24, 16)
    ctx.fillStyle = isCamo ? '#1a1200' : '#0b1525'; ctx.strokeStyle = color
  }
  ctx.lineWidth = 1.5 + pulse * 0.3; ctx.fill(); ctx.stroke()

  ctx.fillStyle = color
  ctx.font = `bold ${isDecoy ? 9 : 11}px "IBM Plex Mono"`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(isDecoy ? '؟' : t.type === 'observer' ? '◎' : t.type === 'moving_vehicle' ? '▶' : '■', 0, 0)

  if (t.state !== 'visible') {
    ctx.fillStyle = '#6b8db5'; ctx.font = '9px "IBM Plex Mono"'
    ctx.textAlign = 'center'; ctx.fillText(TYPE_LABELS[t.type], 0, 22)
  }

  if (t.state === 'recognized') {
    const rSize = 22 + pulse * 2
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(-rSize, 0); ctx.lineTo(-rSize + 8, 0); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(rSize, 0); ctx.lineTo(rSize - 8, 0); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, -rSize); ctx.lineTo(0, -rSize + 8); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(0, rSize); ctx.lineTo(0, rSize - 8); ctx.stroke()
    const c = 20, br = 6
    ;[[-c, -c], [c, -c], [-c, c], [c, c]].forEach(([bx, by]) => {
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5; ctx.beginPath()
      ctx.moveTo(bx + (bx > 0 ? -br : br), by)
      ctx.lineTo(bx, by); ctx.lineTo(bx, by + (by > 0 ? -br : br)); ctx.stroke()
    })
  }
  ctx.restore()
}

function drawHUD(ctx: CanvasRenderingContext2D, W: number, H: number, state: SimState, scenario: Scenario) {
  const pct = Math.min(1, state.elapsed / (scenario.duration * 60))
  // timer box
  ctx.fillStyle = '#060c18cc'; ctx.fillRect(10, 10, 180, 36)
  ctx.strokeStyle = '#1d3050'; ctx.lineWidth = 1; ctx.strokeRect(10, 10, 180, 36)
  const mins = String(Math.floor(state.elapsed / 60)).padStart(2, '0')
  const secs = String(state.elapsed % 60).padStart(2, '0')
  ctx.fillStyle = '#3a5878'; ctx.font = '10px "IBM Plex Mono"'
  ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('ELAPSED', 185, 14)
  ctx.fillStyle = '#00d98b'; ctx.font = 'bold 18px "IBM Plex Mono"'
  ctx.fillText(`${mins}:${secs}`, 185, 24)
  ctx.fillStyle = '#1d3050'; ctx.fillRect(10, 50, 180, 3)
  ctx.fillStyle = pct < 0.5 ? '#00d98b' : pct < 0.8 ? '#ffb800' : '#ff3a45'
  ctx.fillRect(10, 50, 180 * pct, 3)
  // score box
  const sc = state.score
  ctx.fillStyle = '#060c18cc'; ctx.fillRect(W - 190, 10, 180, 60)
  ctx.strokeStyle = '#1d3050'; ctx.strokeRect(W - 190, 10, 180, 60)
  ctx.font = '10px "IBM Plex Mono"'; ctx.textAlign = 'left'
  ;[['إصابات', sc.hits, '#00d98b', W - 185], ['خطأ', sc.errors, '#ff3a45', W - 145], ['إجمالي', sc.totalAppeared, '#6b8db5', W - 105]].forEach(([lbl, val, clr, x]) => {
    ctx.fillStyle = '#3a5878'; ctx.fillText(String(lbl), Number(x), 18)
    ctx.fillStyle = String(clr); ctx.font = 'bold 16px "IBM Plex Mono"'
    ctx.fillText(String(val), Number(x), 30)
    ctx.font = '10px "IBM Plex Mono"'
  })
  const acc = sc.totalAppeared > 0 ? Math.round((sc.hits / sc.totalAppeared) * 100) : 0
  ctx.fillStyle = '#3a5878'; ctx.fillText('الدقة', W - 185, 50)
  ctx.fillStyle = acc >= 70 ? '#00d98b' : '#ff3a45'; ctx.font = 'bold 13px "IBM Plex Mono"'
  ctx.fillText(`${acc}%`, W - 130, 50)
  // bottom bar
  ctx.fillStyle = '#060c18cc'; ctx.fillRect(10, H - 40, W - 20, 30)
  ctx.strokeStyle = '#1d3050'; ctx.strokeRect(10, H - 40, W - 20, 30)
  ctx.font = '10px "IBM Plex Sans Arabic", sans-serif'; ctx.fillStyle = '#3a5878'
  ctx.textAlign = 'right'
  ctx.fillText(`${scenario.id}  ·  ${scenario.targets.length} هدف  ·  ${{ easy:'سهل', medium:'متوسط', hard:'صعب', challenge:'تحدي' }[scenario.difficulty]}`, W - 15, H - 20)
}

/* ── Main component ──────────────────────────────── */

export default function SimulationCanvas({ scenario, crewLevel, onComplete }: {
  scenario:   Scenario
  crewLevel:  number
  onComplete: (events: SimEvent[], score: Score) => void
}) {
  const canvasRef  = useRef<HTMLCanvasElement>(null)
  const stateRef   = useRef<SimState>({ targets: [], events: [], elapsed: 0, running: false, finished: false, score: { hits: 0, misses: 0, errors: 0, totalAppeared: 0 } })
  const rafRef     = useRef<number>(0)
  const startRef   = useRef<number>(0)   // performance.now() at sim start
  const tankAngle  = useRef<number>(0)

  const [started,   setStarted]   = useState(false)
  const [finished,  setFinished]  = useState(false)
  const [log,       setLog]       = useState<string[]>([])
  const logRef     = useRef<string[]>([])  // accumulate logs without causing loop restart

  // Memoize timings so they don't recreate on every render
  const timings = useMemo(() => ({
    detectionDelay:   [8000, 6500, 5000, 3500, 2000][crewLevel - 1] ?? 5000,
    recognitionDelay: [6000, 4500, 3500, 2500, 1500][crewLevel - 1] ?? 3500,
    engagementDelay:  [5000, 4000, 3000, 2000, 1200][crewLevel - 1] ?? 3000,
    errorChance:      [0.25, 0.18, 0.12, 0.07, 0.03][crewLevel - 1] ?? 0.12,
  }), [crewLevel])

  // Push to ref; flush to state at end of frame to avoid mid-loop re-renders
  const pushLog = useCallback((msg: string) => {
    logRef.current = [msg, ...logRef.current].slice(0, 8)
  }, [])

  const initTargets = useCallback((): LiveTarget[] => {
    const W = canvasRef.current?.width ?? 800
    const H = canvasRef.current?.height ?? 480
    return scenario.targets.map(t => ({
      id:        t.id,
      x:         (t.position.x / 100) * W,
      y:         (t.position.y / 100) * H,
      state:     'hidden' as TargetState,
      type:      t.type,
      moveAngle: Math.random() * Math.PI * 2,
      pulsePhase:Math.random() * Math.PI * 2,
    }))
  }, [scenario])

  // Keep loop logic in a ref so it stays stable across re-renders
  const loopRef = useRef<(now: number) => void>(() => {})

  loopRef.current = useCallback((now: number) => {
    const s = stateRef.current
    if (!s.running || s.finished) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const W = canvas.width, H = canvas.height

    // Correct elapsed calculation: wall-clock seconds since start
    s.elapsed = Math.floor((now - startRef.current) / 1000)
    s.elapsed = Math.min(s.elapsed, scenario.duration * 60)
    const elapsedMs = now - startRef.current

    // Evolve targets
    s.targets.forEach(t => {
      const scnT = scenario.targets.find(st => st.id === t.id)
      if (!scnT) return
      const appearMs = scnT.appearanceTime * 1000

      if (t.state === 'hidden' && elapsedMs >= appearMs) {
        t.state = 'visible'
        s.score.totalAppeared++
        pushLog(`هدف #${t.id} ظهر — ${TYPE_LABELS[t.type]}`)
        s.events.push({ timestamp: s.elapsed, type: 'appear', targetId: t.id, description: `ظهر هدف #${t.id}` })
      }
      if (t.state === 'visible' && elapsedMs >= appearMs + timings.detectionDelay) {
        t.state = 'detected'
        pushLog(`رُصد الهدف #${t.id}`)
        s.events.push({ timestamp: s.elapsed, type: 'detected', targetId: t.id, description: `رصد هدف #${t.id}` })
      }
      if (t.state === 'detected' && elapsedMs >= appearMs + timings.detectionDelay + timings.recognitionDelay) {
        t.state = 'recognized'
        pushLog(`تعرّف على الهدف #${t.id}`)
        s.events.push({ timestamp: s.elapsed, type: 'recognized', targetId: t.id, description: `تعرّف هدف #${t.id}` })
      }
      if (t.state === 'recognized' && elapsedMs >= appearMs + timings.detectionDelay + timings.recognitionDelay + timings.engagementDelay) {
        if (t.type === 'decoy_friendly') {
          if (Math.random() < timings.errorChance) {
            t.state = 'wrongly_engaged'; s.score.errors++
            pushLog(`⚠ خطأ: اشتباك مع هدف صديق #${t.id}`)
            s.events.push({ timestamp: s.elapsed, type: 'error', targetId: t.id, description: `اشتباك خاطئ #${t.id}`, result: 'error' })
          } else {
            t.state = 'recognized' // keep locked, crew correctly held fire
          }
        } else {
          const hit = Math.random() > timings.errorChance * 0.5
          t.state = hit ? 'dead' : 'missed'
          if (hit) { s.score.hits++; pushLog(`إصابة ✓ هدف #${t.id}`); s.events.push({ timestamp: s.elapsed, type: 'hit', targetId: t.id, description: `إصابة #${t.id}`, result: 'hit' }) }
          else      { s.score.misses++; pushLog(`فوّت الهدف #${t.id}`); s.events.push({ timestamp: s.elapsed, type: 'miss', targetId: t.id, description: `إخفاق #${t.id}`, result: 'miss' }) }
        }
      }

      if (t.type === 'moving_vehicle' && (t.state === 'visible' || t.state === 'detected')) {
        t.moveAngle += (Math.random() - 0.5) * 0.05
        t.x = Math.max(60, Math.min(W - 60, t.x + Math.cos(t.moveAngle) * 0.4))
        t.y = Math.max(60, Math.min(H - 80, t.y + Math.sin(t.moveAngle) * 0.2))
      }
    })

    tankAngle.current += 0.002

    // Flush log to state once per frame (batched by React)
    if (logRef.current.length > 0) {
      const snap = [...logRef.current]
      setLog(snap)
    }

    // Check end condition
    const timeUp   = s.elapsed >= scenario.duration * 60
    const allDone  = s.targets.every(t => ['dead', 'missed', 'wrongly_engaged'].includes(t.state))
    if (timeUp || allDone) {
      s.running = false; s.finished = true
      pushLog('اكتمل السيناريو')
      setLog([...logRef.current])
      setFinished(true)
      onComplete(s.events, s.score)
      return
    }

    // ── Render ──
    ctx.fillStyle = '#060c18'; ctx.fillRect(0, 0, W, H)
    drawHexGrid(ctx, W, H)
    drawScanLine(ctx, W, H, now)

    ctx.strokeStyle = '#1d3050'; ctx.setLineDash([4, 8]); ctx.lineWidth = 0.8
    ;[0.35, 0.6].forEach(pct => {
      ctx.beginPath(); ctx.moveTo(0, H * pct); ctx.lineTo(W, H * pct); ctx.stroke()
    })
    ctx.setLineDash([])
    ctx.font = '9px "IBM Plex Mono"'; ctx.fillStyle = '#1d3050'; ctx.textAlign = 'right'
    ctx.fillText('منطقة تهديد مباشر', W - 8, H * 0.35 - 4)
    ctx.fillText('منطقة مراقبة', W - 8, H * 0.6 - 4)

    s.targets.forEach(t => drawTarget(ctx, t, now))
    drawTank(ctx, W / 2, H - 36, tankAngle.current)
    drawCompass(ctx, W - 50, H - 50, 26)
    drawHUD(ctx, W, H, s, scenario)

    rafRef.current = requestAnimationFrame(loopRef.current)
  }, [scenario, crewLevel, timings, onComplete, pushLog])

  const start = useCallback(() => {
    const s = stateRef.current
    s.targets  = initTargets()
    s.events   = []
    s.elapsed  = 0
    s.running  = true
    s.finished = false
    s.score    = { hits: 0, misses: 0, errors: 0, totalAppeared: 0 }
    logRef.current = []
    startRef.current = performance.now()
    setStarted(true)
    setLog(['بدأ السيناريو — رصد الأهداف'])
  }, [initTargets])

  // Start/stop RAF — depends only on 'started', not on loop reference
  useEffect(() => {
    if (!started) return
    rafRef.current = requestAnimationFrame(loopRef.current)
    return () => cancelAnimationFrame(rafRef.current)
  }, [started]) // eslint-disable-line react-hooks/exhaustive-deps

  // Canvas resize
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const parent = canvas.parentElement
      if (!parent) return
      canvas.width  = parent.clientWidth
      canvas.height = Math.max(400, parent.clientHeight)
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  const handleManualComplete = () => {
    const s = stateRef.current
    s.running = false; s.finished = true
    cancelAnimationFrame(rafRef.current)
    setFinished(true)
    onComplete(s.events, s.score)
  }

  const acc = stateRef.current.score.totalAppeared > 0
    ? Math.round((stateRef.current.score.hits / stateRef.current.score.totalAppeared) * 100)
    : 0

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Canvas */}
      <div className="relative flex-1 rounded-xl overflow-hidden border border-border-dim bg-bg-base" style={{ minHeight: 400 }}>
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* Start overlay */}
        {!started && !finished && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-base/85 backdrop-blur-sm z-10">
            <div className="card p-8 max-w-sm text-center">
              <div className="w-14 h-14 rounded-xl bg-green/10 border border-green/30 flex items-center justify-center mx-auto mb-4">
                <span className="font-mono text-green text-2xl">▶</span>
              </div>
              <div className="text-txt-primary font-bold text-xl mb-1">جاهز للتشغيل</div>
              <div className="text-txt-dim font-mono text-xs mb-1">{scenario.id}</div>
              <div className="text-txt-dim text-xs mb-6 leading-relaxed">{scenario.trainingFocus}</div>
              <div className="mb-3 text-txt-dim text-xs font-mono">{scenario.targets.length} هدف · {scenario.duration} دقيقة</div>
              <button onClick={start} className="btn-primary w-full">بدء المحاكاة</button>
            </div>
          </div>
        )}

        {/* Finished overlay */}
        {finished && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-base/75 backdrop-blur-sm z-10">
            <div className="card p-8 max-w-sm text-center border-green/30 glow-green">
              <div className="text-green font-mono text-2xl font-bold mb-1">اكتمل السيناريو</div>
              <div className="text-txt-dim text-sm mb-5">جارٍ الانتقال إلى التقرير...</div>
              <div className="grid grid-cols-3 gap-3 mb-5">
                <div className="card p-3">
                  <div className="text-green text-2xl font-mono font-bold">{stateRef.current.score.hits}</div>
                  <div className="text-txt-dim text-[10px]">إصابة</div>
                </div>
                <div className="card p-3">
                  <div className="text-threat text-2xl font-mono font-bold">{stateRef.current.score.errors}</div>
                  <div className="text-txt-dim text-[10px]">خطأ</div>
                </div>
                <div className="card p-3">
                  <div className="text-blue text-2xl font-mono font-bold">{acc}%</div>
                  <div className="text-txt-dim text-[10px]">دقة</div>
                </div>
              </div>
              {/* Manual advance in case auto-advance stalls */}
              <button
                onClick={handleManualComplete}
                className="btn-primary w-full"
              >
                متابعة إلى التقرير ←
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Event log + skip button */}
      <div className="flex gap-3">
        <div className="flex-1 card p-3 h-[100px] overflow-y-auto">
          <div className="text-txt-dim font-mono text-[9px] uppercase tracking-widest mb-1.5">سجل الأحداث</div>
          {log.length === 0
            ? <div className="text-txt-dim text-xs font-mono">— في انتظار بدء المحاكاة —</div>
            : log.map((l, i) => (
              <div key={i} className={`font-mono text-[11px] leading-relaxed ${i === 0 ? 'text-green' : 'text-txt-dim'}`}>
                <span className="text-txt-dim/40 ml-2">{String(log.length - i).padStart(2, '0')}</span>{l}
              </div>
            ))
          }
        </div>

        {/* Skip button — always available after simulation starts */}
        {started && !finished && (
          <button
            onClick={handleManualComplete}
            className="btn-ghost self-stretch flex items-center px-4 text-sm whitespace-nowrap"
          >
            إنهاء والمتابعة ←
          </button>
        )}
      </div>
    </div>
  )
}
