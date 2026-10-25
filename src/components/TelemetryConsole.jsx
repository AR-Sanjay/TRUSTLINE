
import { useEffect, useState } from 'react'
import { Activity, Gauge, Radio, ShieldCheck, Waves } from 'lucide-react'
import { motion } from 'framer-motion'

const INITIAL_SIGNALS = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  value: 25 + Math.abs(Math.sin(i * 0.57)) * 55,
}))

const METRICS = [
  {
    label: 'PROCESSING LOAD',
    initial: 42,
    unit: '%',
    icon: Gauge,
    color: '#55f6ff',
    description: 'SIMULATED ENGINE LOAD',
  },
  {
    label: 'INTEGRITY INDEX',
    initial: 98.6,
    unit: '%',
    icon: ShieldCheck,
    color: '#59ffbd',
    description: 'ILLUSTRATIVE SCORE',
  },
  {
    label: 'NETWORK ACTIVITY',
    initial: 76,
    unit: ' Mb/s',
    icon: Radio,
    color: '#a78bfa',
    description: 'SIMULATED THROUGHPUT',
  },
]

function SignalGraph({ color, values }) {
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 300
      const y = 68 - (value / 100) * 55
      return `${x},${y}`
    })
    .join(' ')

  const area = `0,75 ${points} 300,75`

  return (
    <svg
      viewBox="0 0 300 80"
      preserveAspectRatio="none"
      className="h-[90px] w-full overflow-visible"
      role="img"
      aria-label="Illustrative animated telemetry signal"
    >
      {[15, 35, 55, 75].map((y) => (
        <line
          key={y}
          x1="0"
          y1={y}
          x2="300"
          y2={y}
          stroke="rgba(148,163,184,.12)"
          strokeWidth=".7"
          strokeDasharray="3 5"
        />
      ))}

      <polygon points={area} fill={color} opacity=".07" />

      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.7"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      <circle
        cx="300"
        cy={68 - (values[values.length - 1] / 100) * 55}
        r="3"
        fill={color}
      />

      <circle
        cx="300"
        cy={68 - (values[values.length - 1] / 100) * 55}
        r="7"
        fill={color}
        opacity=".17"
      />
    </svg>
  )
}

function MetricCard({ metric, value, index }) {
  const Icon = metric.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="relative overflow-hidden border border-white/[0.09] bg-[#050b16] p-4"
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-3xl"
        style={{ backgroundColor: `${metric.color}12` }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="font-mono-data text-[9px] tracking-[0.14em] text-slate-500">
            {metric.label}
          </p>

          <div className="mt-3 flex items-baseline gap-1">
            <motion.span
              key={value}
              initial={{ opacity: 0.45 }}
              animate={{ opacity: 1 }}
              className="font-tech text-3xl text-white"
            >
              {metric.initial === 98.6 ? value.toFixed(1) : Math.round(value)}
            </motion.span>

            <span
              className="font-mono-data text-xs"
              style={{ color: metric.color }}
            >
              {metric.unit}
            </span>
          </div>
        </div>

        <div
          className="flex h-9 w-9 items-center justify-center border"
          style={{
            color: metric.color,
            borderColor: `${metric.color}35`,
            backgroundColor: `${metric.color}08`,
          }}
        >
          <Icon size={17} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span
          className="status-dot animate-pulse-cyan"
          style={{ backgroundColor: metric.color }}
        />
        <span className="font-mono-data text-[8px] tracking-wider text-slate-600">
          {metric.description}
        </span>
      </div>

      <div
        className="absolute bottom-0 left-0 h-px w-full opacity-60"
        style={{ backgroundColor: metric.color }}
      />
    </motion.div>
  )
}

export default function TelemetryConsole() {
  const [signals, setSignals] = useState(INITIAL_SIGNALS)
  const [values, setValues] = useState([42, 98.6, 76])
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSignals((current) => [
        ...current.slice(1),
        {
          id: current[current.length - 1].id + 1,
          value: Math.min(
            95,
            Math.max(12, 55 + (Math.random() - 0.5) * 70),
          ),
        },
      ])

      setValues([
        35 + Math.random() * 20,
        97.8 + Math.random() * 1.8,
        64 + Math.random() * 26,
      ])

      setTick((current) => current + 1)
    }, 1100)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2 font-mono-data text-[9px] tracking-[0.18em] text-cyan-300">
            <Activity size={12} />
            TELEMETRY SUBSYSTEM / 05
          </div>

          <h3 className="font-tech text-lg tracking-wide text-white">
            Live Signal Monitor
          </h3>

          <p className="mt-1 text-[10px] text-slate-500">
            Animated illustrative metrics · No live backend connection
          </p>
        </div>

        <div className="flex items-center gap-2 border border-emerald-300/20 bg-emerald-300/[0.04] px-3 py-2">
          <span className="status-dot animate-pulse-cyan" />
          <span className="font-mono-data text-[9px] tracking-wider text-emerald-200">
            SIMULATION ACTIVE
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {METRICS.map((metric, index) => (
          <MetricCard
            key={metric.label}
            metric={metric}
            value={values[index]}
            index={index}
          />
        ))}
      </div>

      <div className="border border-cyan-300/[0.13] bg-[#030914] p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Waves size={15} className="text-cyan-300" />
            <span className="font-mono-data text-[10px] tracking-[0.15em] text-slate-300">
              SIGNAL FREQUENCY / TRACE 001
            </span>
          </div>

          <span className="font-mono-data text-[9px] text-slate-600">
            FRAME {String(tick).padStart(5, '0')}
          </span>
        </div>

        <SignalGraph color="#55f6ff" values={signals.map((signal) => signal.value)} />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 font-mono-data text-[8px] tracking-wider text-slate-600">
          <span>AMPLITUDE / NORMALIZED</span>
          <span>UPDATE INTERVAL / 1.1 SEC</span>
          <span className="text-cyan-300/70">TRACE ACTIVE</span>
        </div>
      </div>
    </section>
  )
}
