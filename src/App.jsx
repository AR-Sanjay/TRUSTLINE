import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity, ArrowUpRight, Bell, Binary, CheckCircle2, ChevronRight,
  Command, Crosshair, Database, FileCheck2, FileSearch, Fingerprint,
  GitBranch, Globe2, Layers3, LockKeyhole, Menu, Moon, Radar, ScanLine,
  ShieldAlert, ShieldCheck, Signal, Sun, Terminal, Upload, Workflow, X, Zap,
} from 'lucide-react'

import IntelligenceCore from './components/IntelligenceCore'
import BootSequence from './components/BootSequence'
import TelemetryConsole from './components/TelemetryConsole'
import EvidenceVault from './components/EvidenceVault'
import UploadWorkspace from './components/UploadWorkspace'

const RED = '#ff3030'

const navItems = [
  { label: 'Command Center', icon: Radar, code: 'SYS.01' },
  { label: 'Document Intake', icon: Upload, code: 'INT.00' },
  { label: 'Evidence Vault', icon: FileSearch, code: 'DAT.02' },
  { label: 'Entity Network', icon: GitBranch, code: 'NET.03' },
  { label: 'Risk Intelligence', icon: ShieldAlert, code: 'RSK.04' },
  { label: 'Audit Trails', icon: Workflow, code: 'LOG.05' },
]

const descriptions = {
  'Command Center': 'CENTRAL INTELLIGENCE THEATRE',
  'Document Intake': 'DOCUMENT INTAKE & CLASSIFICATION',
  'Evidence Vault': 'DOCUMENT PROVENANCE & VALIDATION',
  'Entity Network': 'RELATIONSHIP MAPPING ENGINE',
  'Risk Intelligence': 'ANOMALY DETECTION SYSTEM',
  'Audit Trails': 'TRACEABILITY & EVENT HISTORY',
}

const events = [
  { id: 'EV-8291', title: 'Certificate metadata verified', detail: 'CREDENTIAL / DOC-008', time: '14:32:08', type: 'verified' },
  { id: 'EV-8290', title: 'Cross-document inconsistency', detail: 'IDENTITY / DOC-003', time: '14:31:52', type: 'warning' },
  { id: 'EV-8289', title: 'Entity relationship mapped', detail: 'REGISTRY / DOC-011', time: '14:31:26', type: 'linked' },
  { id: 'EV-8288', title: 'Institution record indexed', detail: 'REGISTRY / DOC-014', time: '14:30:44', type: 'verified' },
  { id: 'EV-8287', title: 'Identity overlap detected', detail: 'IDENTITY / DOC-021', time: '14:29:58', type: 'warning' },
]

const signals = [
  { name: 'Certificate records', value: '128', percent: 84, color: RED },
  { name: 'Declarations', value: '086', percent: 62, color: RED },
  { name: 'Registration data', value: '064', percent: 48, color: RED },
]

const entities = [
  { name: 'Institution Alpha', score: '98.4%', color: RED },
  { name: 'Credential Registry', score: '94.7%', color: RED },
  { name: 'Applicant Record 08', score: '81.2%', color: RED },
  { name: 'Declaration Node 14', score: '63.8%', color: RED },
]

function Eyebrow({ children, icon: Icon }) {
  return (
    <div className="mb-3 flex items-center gap-2 font-mono-data text-[9px] tracking-[0.19em]">
      {Icon && <Icon size={12} />}
      {children}
    </div>
  )
}

function Status({ children }) {
  return (
    <span className="inline-flex items-center gap-1.5 border border-red-500/30 bg-red-500/5 px-2 py-1 font-mono-data text-[8px] tracking-wider">
      {children}
    </span>
  )
}

function SectionTitle({ number, title, subtitle, right }) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <div>
        <div className="font-mono-data text-[9px] tracking-[0.17em]">
          {number} / {title}
        </div>
        {subtitle && <p className="mt-1 text-[10px] opacity-70">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

function TelemetryBar({ label, value, percent, color = RED }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="text-[10px]">{label}</span>
        <span className="font-mono-data text-[10px]">{value}</span>
      </div>
      <div className="relative h-[3px] overflow-hidden bg-red-500/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="h-full"
          style={{ background: color }}
        />
      </div>
    </div>
  )
}

function EventLine({ event, index }) {
  const config = {
    verified: { icon: ShieldCheck, label: 'PASS' },
    warning: { icon: ShieldAlert, label: 'FLAG' },
    linked: { icon: GitBranch, label: 'LINK' },
  }[event.type]

  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="flex gap-2.5 border-b border-red-500/10 py-3 last:border-0"
    >
      <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-red-500/20 bg-red-500/5">
        <Icon size={13} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] leading-4">{event.title}</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-1 font-mono-data text-[8px] opacity-65">
          <span>{event.detail}</span>
          <span>{event.time}</span>
        </div>
      </div>
      <span className="pt-0.5 font-mono-data text-[8px]">{config.label}</span>
    </motion.div>
  )
}

function NetworkMiniMap() {
  const nodes = [[50, 14], [22, 34], [79, 35], [35, 67], [70, 78], [90, 61], [11, 65], [50, 45]]
  const links = [[0, 1], [0, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7], [4, 7], [7, 0], [6, 1]]

  return (
    <div className="relative h-[140px] overflow-hidden border border-red-500/20 bg-[var(--panel)]">
      <div className="pointer-events-none absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ff3030 1px,transparent 1px)', backgroundSize: '14px 14px' }} />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        {links.map(([a, b], i) => (
          <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={RED} strokeOpacity=".5" strokeWidth=".4" strokeDasharray={i % 2 ? '1.5 1.5' : 'none'} />
        ))}
        {nodes.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={i === 7 ? 5 : 3} fill={RED} opacity=".14" />
            <circle cx={x} cy={y} r={i === 7 ? 1.7 : 1.1} fill={RED} />
          </g>
        ))}
      </svg>
      <span className="absolute bottom-2 left-2 font-mono-data text-[8px] tracking-wider">ENTITY TOPOLOGY / 08 NODES</span>
      <span className="absolute right-2 top-2 flex items-center gap-1 font-mono-data text-[8px]">GRAPH ACTIVE</span>
    </div>
  )
}

function HeroCore({ theme }) {
  return (
    <section className="relative min-h-[580px] overflow-hidden border-y border-red-500/20 bg-[var(--panel)] xl:min-h-[680px]">
      <div className="pointer-events-none absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#ff3030 1px,transparent 1px),linear-gradient(90deg,#ff3030 1px,transparent 1px)', backgroundSize: '45px 45px' }} />
      <div className="pointer-events-none absolute left-0 top-0 h-8 w-8 border-l border-t border-red-500/60" />
      <div className="pointer-events-none absolute right-0 top-0 h-8 w-8 border-r border-t border-red-500/60" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-8 w-8 border-b border-l border-red-500/60" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-8 w-8 border-b border-r border-red-500/60" />

      <div className="absolute left-4 top-4 z-20 sm:left-7 sm:top-6">
        <Eyebrow icon={Crosshair}>PRIMARY INTELLIGENCE ENGINE</Eyebrow>
        <h3 className="font-tech text-sm tracking-[0.12em] sm:text-base">TRUST CORE</h3>
        <p className="mt-1 font-mono-data text-[8px] tracking-widest">MULTI-LAYER ANALYSIS / SIMULATED</p>
      </div>

      <div className="absolute right-4 top-4 z-20 text-right sm:right-7 sm:top-6">
        <Status><span className="status-dot" /> ENGINE ONLINE</Status>
        <p className="mt-2 font-mono-data text-[9px]">RENDER 3D / WEBGL</p>
        <p className="mt-1 font-mono-data text-[9px]">BUILD / 0.1.0</p>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[90px] z-20 flex justify-center sm:top-[75px]">
        <div className="flex items-center gap-3 font-mono-data text-[8px] tracking-[0.2em]">
          <span className="h-px w-7 bg-red-500/30" />LIVE EVIDENCE TOPOLOGY<span className="h-px w-7 bg-red-500/30" />
        </div>
      </div>

      <div className={`hero-hologram-container absolute inset-x-0 bottom-[25px] top-[95px] sm:bottom-[20px] sm:top-[88px] ${theme === 'dark' ? 'bg-black' : 'bg-white'}`}>
        <IntelligenceCore height="100%" theme={theme} />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20" style={{ background: 'linear-gradient(to top,var(--panel),transparent)' }} />

      <div className="absolute inset-x-0 bottom-0 z-30 grid grid-cols-2 items-end gap-4 border-t border-red-500/15 bg-black/90 px-4 py-4 sm:px-7 sm:py-5">
        <div
          className="absolute inset-x-0 bottom-0 z-30 grid grid-cols-2 items-end gap-4 border-t border-red-500/15 px-4 py-4 sm:px-7 sm:py-5"
          style={{
            background: theme === 'dark' ? '#000000' : '#ffffff',
            color: theme === 'dark' ? '#ff3030' : '#B4233B',
          }}
        >
          <div className="min-w-0">
            <p
              className="font-mono-data text-[8px] leading-4 tracking-[0.12em] sm:text-[9px]"
              style={{ color: 'inherit' }}
            >
              CONNECTED NODES
            </p>
            <p
              className="mt-1 font-tech text-xl leading-none sm:text-2xl"
              style={{ color: 'inherit' }}
            >
              008
            </p>
          </div>

          <div className="min-w-0 text-right">
            <p
              className="font-mono-data text-[8px] leading-4 tracking-[0.12em] sm:text-[9px]"
              style={{ color: 'inherit' }}
            >
              ILLUSTRATIVE SCORE
            </p>
            <p
              className="mt-1 font-tech text-xl leading-none sm:text-2xl"
              style={{ color: 'inherit' }}
            >
              96.8%
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function MetricStrip() {
  const items = [
    { label: 'DOCUMENTS ANALYSED', value: '1,284', delta: '+12.8%', icon: FileCheck2 },
    { label: 'CLAIMS CROSS-CHECKED', value: '8,492', delta: '+18.2%', icon: Layers3 },
    { label: 'CONFLICT SIGNALS', value: '037', delta: '+04.6%', icon: ShieldAlert },
    { label: 'CONFIDENCE INDEX', value: '96.8%', delta: '+02.1%', icon: Fingerprint },
  ]

  return (
    <section className="grid grid-cols-2 border-y border-red-500/10 bg-[var(--panel)] lg:grid-cols-4">
      {items.map((item, i) => {
        const Icon = item.icon
        return (
          <motion.div key={item.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className={`relative flex min-w-0 items-center gap-3 px-3 py-4 sm:px-5 ${i !== 3 ? 'lg:border-r lg:border-red-500/10' : ''} ${i % 2 === 0 ? 'border-r border-red-500/10 lg:border-r' : ''} ${i < 2 ? 'border-b border-red-500/10 lg:border-b-0' : ''}`}>
            <div className="hidden h-9 w-9 shrink-0 items-center justify-center border border-red-500/20 bg-red-500/5 sm:flex"><Icon size={17} /></div>
            <div className="min-w-0">
              <p className="truncate font-mono-data text-[8px] tracking-wider">{item.label}</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-tech text-xl sm:text-2xl">{item.value}</span>
                <span className="font-mono-data text-[9px]">{item.delta}</span>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 h-px w-1/3 bg-red-500/50" />
          </motion.div>
        )
      })}
    </section>
  )
}

function IntelligenceSidebar() {
  return (
    <div className="space-y-5">
      <section>
        <SectionTitle number="01" title="EVIDENCE MATRIX" subtitle="Indexed document classes" right={<Database size={13} />} />
        <div className="hud-frame space-y-4 p-4">
          {signals.map((signal) => <TelemetryBar key={signal.name} {...signal} />)}
          <div className="hud-divider" />
          <div className="flex items-center justify-between font-mono-data text-[9px]"><span>TOTAL RECORDS</span><span>320</span></div>
        </div>
      </section>

      <section>
        <SectionTitle number="02" title="ENTITY TOPOLOGY" subtitle="Relationship graph" right={<GitBranch size={13} />} />
        <NetworkMiniMap />
      </section>

      <section>
        <SectionTitle number="03" title="RISK MONITOR" subtitle="Illustrative review signals" right={<ShieldAlert size={13} />} />
        <div className="space-y-2">
          <div className="flex items-center gap-3 border-l-2 border-red-500 bg-red-500/5 px-3 py-3">
            <ScanLine size={15} />
            <div className="min-w-0 flex-1"><p className="text-[10px]">Metadata discrepancy</p><p className="mt-1 text-[9px]">02 linked documents</p></div>
            <Status>MED</Status>
          </div>
          <div className="flex items-center gap-3 border-l-2 border-red-500 bg-red-500/5 px-3 py-3">
            <Fingerprint size={15} />
            <div className="min-w-0 flex-1"><p className="text-[10px]">Identity overlap</p><p className="mt-1 text-[9px]">01 unresolved entity</p></div>
            <Status>HIGH</Status>
          </div>
        </div>
      </section>
    </div>
  )
}

function IntelligenceFeed({ onViewAll }) {
  return (
    <section>
      <SectionTitle number="04" title="INTELLIGENCE STREAM" subtitle="Recent simulated evidence events" right={<Status><span className="status-dot" /> STREAM ACTIVE</Status>} />
      <div className="hud-frame px-3">
        {events.slice(0, 3).map((event, i) => <EventLine key={event.id} event={event} index={i} />)}
        <button onClick={onViewAll} className="mt-1 flex w-full items-center justify-between border-t border-red-500/10 py-3 text-left font-mono-data text-[9px] tracking-wider transition hover:bg-red-500/5">
          VIEW ALL EVENTS <ChevronRight size={12} />
        </button>
      </div>
    </section>
  )
}

function Workspace({ activeTab, onViewAll, onNavigate, theme }) {
  if (activeTab === 'Evidence Vault') return <EvidenceVault />

  if (activeTab === 'Document Intake') {
    return <UploadWorkspace onViewCore={() => onNavigate('Command Center')} />
  }

  if (activeTab === 'Command Center') {
    return (
      <>
        <HeroCore theme={theme} />
        <MetricStrip />
        <section className="grid grid-cols-1 gap-6 py-2 xl:grid-cols-[minmax(0,1.65fr)_minmax(290px,0.75fr)]">
          <IntelligenceFeed onViewAll={onViewAll} />
          <IntelligenceSidebar />
        </section>
        <section className="py-2"><TelemetryConsole /></section>
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { title: 'PROVENANCE ENGINE', text: 'Document origin and integrity analysis', icon: Fingerprint },
            { title: 'ENTITY RESOLUTION', text: 'Cross-record identity relationship mapping', icon: GitBranch },
            { title: 'CONFLICT DETECTOR', text: 'Claim-level contradiction identification', icon: Crosshair },
          ].map((item, i) => {
            const Icon = item.icon
            return (
              <motion.div key={item.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="hud-frame flex items-center gap-3 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-red-500/20 bg-red-500/5"><Icon size={17} /></div>
                <div className="min-w-0"><p className="font-mono-data text-[9px] tracking-wider">{item.title}</p><p className="mt-1 text-[10px] leading-4">{item.text}</p></div>
                <ArrowUpRight size={13} className="ml-auto shrink-0" />
              </motion.div>
            )
          })}
        </section>
      </>
    )
  }

  const pageInfo = {
    'Entity Network': {
      eyebrow: 'RELATIONSHIP INTELLIGENCE', title: 'Entity Network',
      subtitle: 'Explore the relationship mapping environment connecting illustrative claims, identities and records.',
      icon: GitBranch, stats: [['MAPPED ENTITIES', '486'], ['RELATIONSHIPS', '1,902'], ['UNRESOLVED LINKS', '014']],
    },
    'Risk Intelligence': {
      eyebrow: 'ANOMALY DETECTION', title: 'Risk Intelligence',
      subtitle: 'Inspect mock contradiction signals and explore an illustrative review workflow.',
      icon: ShieldAlert, stats: [['OPEN SIGNALS', '037'], ['HIGH PRIORITY', '008'], ['RESOLVED TODAY', '024']],
    },
    'Audit Trails': {
      eyebrow: 'TRACEABILITY LAYER', title: 'Audit Trails',
      subtitle: 'Explore a simulated sequence of evidence events and illustrative review decisions.',
      icon: Workflow, stats: [['RECORDED EVENTS', '8,492'], ['TRACE COVERAGE', '99.2%'], ['REVIEW QUEUE', '016']],
    },
  }

  const page = pageInfo[activeTab] || pageInfo['Entity Network']
  const PageIcon = page.icon

  return (
    <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <section className="relative overflow-hidden border-y border-red-500/15 bg-[var(--panel)] px-5 py-8 md:px-9 md:py-12">
        <Eyebrow icon={PageIcon}>{page.eyebrow}</Eyebrow>
        <h3 className="font-tech text-2xl tracking-tight md:text-4xl">{page.title}</h3>
        <p className="mt-4 max-w-2xl text-sm leading-6">{page.subtitle}</p>
        <div className="mt-8 grid grid-cols-1 border border-red-500/15 sm:grid-cols-3">
          {page.stats.map(([label, value], i) => (
            <div key={label} className={`border-red-500/10 p-4 md:p-5 ${i !== 2 ? 'border-b sm:border-b-0 sm:border-r' : ''}`}>
              <p className="font-mono-data text-[9px] tracking-wider">{label}</p>
              <p className="mt-3 font-tech text-2xl md:text-3xl">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section>
          <SectionTitle number="01" title="ENTITY CONFIDENCE MATRIX" subtitle="Illustrative synthetic values" />
          <div className="hud-frame space-y-5 p-5">
            {entities.map((entity) => <TelemetryBar key={entity.name} label={entity.name} value={entity.score} percent={Number.parseFloat(entity.score)} color={entity.color} />)}
          </div>
        </section>
        <IntelligenceFeed onViewAll={onViewAll} />
      </div>

      <section>
        <SectionTitle number="02" title="INTELLIGENCE CORE" subtitle="Interactive 3D evidence topology" />
        <div className="border-y border-red-500/15 bg-[var(--panel)]"><IntelligenceCore height={520} /></div>
      </section>
      <TelemetryConsole />
    </motion.div>
  )
}

export default function App() {
  const [activeTab, setActiveTab] = useState('Command Center')
  const [clock, setClock] = useState('--:--:--')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [bootComplete, setBootComplete] = useState(false)
  const [showAllEvents, setShowAllEvents] = useState(false)
  const [theme, setTheme] = useState('dark')

  const completeBoot = useCallback(() => setBootComplete(true), [])

  useEffect(() => {
    const updateClock = () => {
      setClock(new Date().toLocaleTimeString('en-GB', {
        hour12: false,
        timeZone: 'Asia/Kolkata',
      }))
    }
    updateClock()
    const timer = window.setInterval(updateClock, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const handleKeys = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((current) => !current)
      }
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setShowAllEvents(false)
      }
    }
    window.addEventListener('keydown', handleKeys)
    return () => window.removeEventListener('keydown', handleKeys)
  }, [])

  useEffect(() => {
    document.documentElement.style.backgroundColor = theme === 'light' ? '#fff' : '#000'
    document.body.style.backgroundColor = theme === 'light' ? '#fff' : '#000'
  }, [theme])

  function navigate(label) {
    setActiveTab(label)
    setSearchOpen(false)
    setSearchValue('')
    setShowAllEvents(false)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className={`trustline-app min-h-screen ${theme === 'light' ? 'trustline-light' : 'trustline-dark'}`}>
      <style>{`
        .trustline-app {
  --panel: #000;
  --page: #000;
  min-height: 100vh;
  background: var(--page) !important;
  color: #ff3030 !important;
  color-scheme: dark;
  transition: background-color .2s ease;
}

.trustline-light {
  --panel: #fff;
  --page: #fff;
  color-scheme: light;
}

.trustline-dark {
  --panel: #000;
  --page: #000;
  color-scheme: dark;
}

/* Red typography throughout the prototype */
.trustline-app,
.trustline-app * {
  color: #ff3030 !important;
}

/* Theme-aware primary layout surfaces */
.trustline-app header,
.trustline-app [class*="bg-[var(--panel)]"] {
  background-color: var(--panel) !important;
}

/* Dashboard cards follow the active theme */
.trustline-dark .hud-frame {
  background-color: #000000 !important;
}

.trustline-light .hud-frame {
  background-color: #ffffff !important;
}


/* DARK MODE: keep dashboard cards black */
.trustline-dark .hud-frame,
.trustline-dark [class~="bg-white"],
.trustline-dark [class*="bg-white/"],
.trustline-dark [class*="bg-gray-"],
.trustline-dark [class*="bg-slate-"],
.trustline-dark [class*="bg-zinc-"],
.trustline-dark [class*="bg-neutral-"],
.trustline-dark [class*="bg-[#"] {
  background-color: #000000 !important;
}

/* LIGHT MODE: keep dashboard cards white */
.trustline-light .hud-frame,
.trustline-light [class~="bg-black"],
.trustline-light [class*="bg-black/"],
.trustline-light [class*="bg-gray-"],
.trustline-light [class*="bg-slate-"],
.trustline-light [class*="bg-zinc-"],
.trustline-light [class*="bg-neutral-"],
.trustline-light [class*="bg-[#"] {
  background-color: #FFFFFF !important;
}


/* Hologram background only — leave its internals untouched */
.trustline-dark .hero-hologram-container {
  background: radial-gradient(
    ellipse at 50% 45%,
    #080808 0%,
    #030303 56%,
    #000000 100%
  ) !important;
}

.trustline-light .hero-hologram-container {
  background: radial-gradient(
    ellipse at 50% 45%,
    #FFFFFF 0%,
    #FCF9FA 56%,
    #F7F2F4 100%
  ) !important;
}

/* Theme-aware input fields */
.trustline-app input {
  background-color: var(--panel) !important;
  color: #ff3030 !important;
  caret-color: #ff3030;
}

.trustline-app input::placeholder {
  color: #ff7070 !important;
}

/* Normalize non-red accent borders */
.trustline-app [class*="border-cyan-"],
.trustline-app [class*="border-violet-"],
.trustline-app [class*="border-white/"],
.trustline-app [class*="border-emerald-"],
.trustline-app [class*="border-amber-"],
.trustline-app [class*="border-rose-"] {
  border-color: color-mix(in srgb, #ff3030, transparent 65%) !important;
}

.trustline-app .trustline-theme-button {
  color: #ff3030 !important;
  border: 1px solid #ff3030 !important;
  background: transparent !important;
}

.trustline-app .trustline-theme-button:hover {
  background: #ff30301a !important;
}

.trustline-app button {
  transition: background-color .2s ease, border-color .2s ease;
}
  /* FORCE DASHBOARD CARD BACKGROUNDS */
.trustline-app.trustline-dark .hud-frame {
  background: #000000 !important;
  background-color: #000000 !important;
}

.trustline-app.trustline-light .hud-frame {
  background: #ffffff !important;
  background-color: #ffffff !important;
}

/* Intelligence Stream card */
.trustline-app.trustline-dark section .hud-frame {
  background: #000000 !important;
}

/* Evidence Matrix card */
.trustline-app.trustline-dark .space-y-4.hud-frame {
  background: #000000 !important;
}

      `}</style>

      {!bootComplete && <BootSequence onComplete={completeBoot} />}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {theme === 'dark' && (
          <>
            <div className="absolute -left-48 top-[25%] h-[500px] w-[500px] rounded-full bg-red-500/[0.035] blur-[130px]" />
            <div className="absolute -right-48 top-[45%] h-[500px] w-[500px] rounded-full bg-red-500/[0.035] blur-[140px]" />
          </>
        )}
      </div>

      <div className="relative z-10">
        <header className="sticky top-0 z-40 border-b border-red-500/15 backdrop-blur-2xl">
          <div className="flex min-h-[66px] items-center justify-between gap-3 px-4 sm:px-6 xl:px-9">
            <button onClick={() => navigate('Command Center')} className="group flex shrink-0 items-center gap-3 text-left">
              <div className="relative flex h-9 w-9 items-center justify-center border border-red-500/30 bg-red-500/5">
                <Command size={19} />
                <span className="absolute -bottom-px -right-px h-2 w-2 border-b border-r border-red-500" />
              </div>
              <div>
                <div className="font-tech text-sm font-bold tracking-[0.16em]">TRUSTLINE</div>
                <div className="mt-1 font-mono-data text-[8px] tracking-[0.2em]">EVIDENCE INTELLIGENCE</div>
              </div>
            </button>

            <nav className="hidden items-center gap-0.5 xl:flex">
              {navItems.map(({ label, icon: Icon }) => (
                <button key={label} onClick={() => navigate(label)} className={`relative flex items-center gap-2 px-2.5 py-3 text-[10px] transition ${activeTab === label ? 'bg-red-500/5' : 'opacity-65 hover:opacity-100'}`}>
                  <Icon size={13} />
                  {label}
                  {activeTab === label && <motion.span layoutId="nav-line" className="absolute inset-x-2 bottom-0 h-[2px] bg-red-500" />}
                </button>
              ))}
            </nav>
            <button
              onClick={() => setMobileMenuOpen((current) => !current)}
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-red-500/25 transition hover:bg-red-500/10 xl:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
                className="trustline-theme-button flex h-9 items-center gap-2 px-3 text-[10px]"
                title="Toggle light and dark mode"
                aria-label="Toggle light and dark mode"
              >
                {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                {theme === 'dark' ? 'LIGHT' : 'DARK'}
              </button>

              <div className="hidden text-right md:block">
                <p className="font-mono-data text-[11px]">{clock}</p>
                <p className="mt-1 font-mono-data text-[8px] tracking-widest">IST / UTC+5:30</p>
              </div>

              <span className="mx-1 hidden h-7 w-px bg-red-500/20 md:block" />

              <button onClick={() => setSearchOpen(true)} title="Quick navigation" className="flex h-9 items-center gap-2 border border-red-500/20 px-2.5 transition hover:bg-red-500/5">
                <Command size={13} /><span className="hidden text-[10px] sm:inline">Navigate</span>
              </button>

              <button onClick={() => setShowAllEvents(true)} title="View notifications" className="relative flex h-9 w-9 items-center justify-center border border-red-500/20 transition hover:bg-red-500/5">
                <Bell size={14} /><span className="absolute right-2 top-2 h-1.5 w-1.5 bg-red-500" />
              </button>
            </div>
          </div>
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: 'easeInOut' }}
                className="overflow-hidden border-t border-red-500/15 xl:hidden"
              >
                <div className="space-y-1 px-4 py-3 sm:px-6">
                  <div className="mb-3 flex items-center justify-between font-mono-data text-[9px] tracking-[0.2em] opacity-70">
                    <span>WORKSPACE NAVIGATION</span>
                    <span>SYS / 00—05</span>
                  </div>

                  {navItems.map(({ label, icon: Icon, code }) => (
                    <button
                      key={label}
                      onClick={() => navigate(label)}
                      className={`flex min-h-12 w-full items-center gap-3 border px-3 text-left transition ${
                        activeTab === label
                          ? 'border-red-500/35 bg-red-500/10'
                          : 'border-transparent hover:border-red-500/20 hover:bg-red-500/5'
                      }`}
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-red-500/20 bg-red-500/5">
                        <Icon size={15} />
                      </div>

                      <span className="min-w-0 flex-1 text-xs">
                        {label}
                      </span>

                      <span className="font-mono-data text-[9px] opacity-60">
                        {code}
                      </span>

                      {activeTab === label && (
                        <span className="h-1.5 w-1.5 shrink-0 bg-red-500" />
                      )}
                    </button>
                  ))}

                  <div className="border-t border-red-500/10 pt-3 font-mono-data text-[8px] tracking-wider opacity-60">
                    TRUSTLINE / EVIDENCE INTELLIGENCE
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="energy-line opacity-70" />
          <div className="flex items-center justify-between gap-3 overflow-hidden border-t border-red-500/10 px-4 py-2 sm:px-6 xl:px-9">
            <div className="flex min-w-0 items-center gap-2 overflow-hidden font-mono-data text-[8px] tracking-[0.14em] sm:text-[9px]">
              <span className="status-dot animate-pulse-cyan" />
              <span className="shrink-0">LOCAL SIMULATION</span>
              <ChevronRight size={10} />
              <span className="truncate">{descriptions[activeTab]}</span>
            </div>
            <div className="hidden shrink-0 items-center gap-3 font-mono-data text-[8px] sm:flex">
              <span className="flex items-center gap-1.5"><Globe2 size={10} /> SYNTHETIC DATA</span>
              <span>SYS.NOMINAL</span>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1900px] space-y-5 px-3 py-5 sm:px-5 sm:py-6 lg:px-8 xl:px-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2 font-mono-data text-[9px] tracking-[0.19em]">
                <span>TRUSTLINE</span><ChevronRight size={11} />WORKSPACE / 001<ChevronRight size={11} /><span>{activeTab.toUpperCase()}</span>
              </div>
              <h2 className="font-tech text-xl font-medium tracking-tight sm:text-2xl">
                {activeTab === 'Command Center' ? 'Intelligence Theatre' : activeTab}
              </h2>
              <p className="mt-1.5 text-[11px]">
                {activeTab === 'Command Center' ? 'From documents to defensible decisions.' : descriptions[activeTab]}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Status>PROTOTYPE MODE</Status>
              <Status><span className="status-dot" /> OPERATIONAL</Status>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-red-500/10 py-2.5 font-mono-data text-[8px] tracking-wider sm:text-[9px]">
            <span className="flex items-center gap-2"><Activity size={11} /> EVIDENCE ENGINE</span>
            <span className="flex items-center gap-2"><Binary size={11} /> MOCK DATASET / V1.4</span>
            <span className="flex items-center gap-2"><Signal size={11} /> CONNECTION STABLE</span>
            <span className="flex items-center gap-2"><Zap size={11} /> MULTI-LAYER ANALYSIS</span>
          </div>

          <Workspace
            activeTab={activeTab}
            onViewAll={() => setShowAllEvents(true)}
            onNavigate={navigate}
            theme={theme}
          />

          <footer className="flex flex-col gap-2 border-t border-red-500/10 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 font-mono-data text-[8px] tracking-[0.13em] sm:text-[9px]">
              <span>TRUSTLINE</span><span>/</span>EVIDENCE INTELLIGENCE LAYER<span>/</span>PROTOTYPE · SYNTHETIC DATA
            </div>
            <div className="font-mono-data text-[8px]">BUILD 0.1.0 · ALL METRICS ILLUSTRATIVE</div>
          </footer>
        </main>
      </div>

      <div className="fixed bottom-3 left-3 z-30 hidden items-center gap-2 border border-red-500/15 bg-[var(--panel)] px-3 py-2 font-mono-data text-[8px] tracking-widest xl:flex">
        <span className="status-dot animate-pulse-cyan" /> CORE SIGNAL NOMINAL
      </div>
      <div className="fixed bottom-3 right-3 z-30 hidden items-center gap-2 border border-red-500/15 bg-[var(--panel)] px-3 py-2 font-mono-data text-[8px] tracking-widest xl:flex">
        <LockKeyhole size={10} /> LOCAL PROTOTYPE
      </div>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-start justify-center bg-black/75 px-4 pt-[14vh] backdrop-blur-md"
            onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false) }}
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full max-w-lg border border-red-500/25 bg-[var(--panel)] shadow-[0_20px_100px_rgba(0,0,0,.4)]"
            >
              <div className="flex items-center gap-3 border-b border-red-500/15 px-4">
                <Terminal size={16} />
                <input
                  autoFocus
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Navigate to a workspace..."
                  className="h-14 min-w-0 flex-1 bg-transparent font-mono-data text-xs outline-none"
                />
                <button onClick={() => setSearchOpen(false)} className="border border-red-500/20 px-2 py-1 font-mono-data text-[9px]">ESC</button>
              </div>
              <div className="p-2">
                <p className="px-3 py-2 font-mono-data text-[9px] tracking-widest">SYSTEM WORKSPACES</p>
                {navItems.filter((item) => item.label.toLowerCase().includes(searchValue.toLowerCase())).map(({ label, icon: Icon, code }) => (
                  <button key={label} onClick={() => navigate(label)} className="flex w-full items-center gap-3 px-3 py-3 text-left text-xs transition hover:bg-red-500/5">
                    <Icon size={15} /><span className="flex-1">{label}</span><span className="font-mono-data text-[9px]">{code}</span><ArrowUpRight size={12} />
                  </button>
                ))}
                {navItems.filter((item) => item.label.toLowerCase().includes(searchValue.toLowerCase())).length === 0 && (
                  <p className="px-3 py-6 text-center text-xs">No matching workspace.</p>
                )}
              </div>
              <div className="border-t border-red-500/10 px-4 py-2.5 font-mono-data text-[8px] tracking-wider">
                TRUSTLINE QUICK NAVIGATION / SYNTHETIC PROTOTYPE
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAllEvents && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 px-4 py-8 backdrop-blur-md"
            onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAllEvents(false) }}
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="max-h-[80vh] w-full max-w-xl overflow-y-auto border border-red-500/20 bg-[var(--panel)] p-5 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Eyebrow icon={Activity}>EVENT INSPECTOR / MOCK DATA</Eyebrow>
                  <h3 className="font-tech text-lg">Intelligence Stream</h3>
                  <p className="mt-2 text-xs">Illustrative events for prototype demonstration only.</p>
                </div>
                <button onClick={() => setShowAllEvents(false)} className="border border-red-500/20 px-3 py-2 font-mono-data text-[9px]">CLOSE ×</button>
              </div>
              <div className="mt-5 border-y border-red-500/10 px-3">
                {events.map((event, index) => <EventLine key={event.id} event={event} index={index} />)}
              </div>
              <div className="mt-4 flex items-center gap-2 font-mono-data text-[9px]">
                <CheckCircle2 size={12} /> SYNTHETIC EVENTS / NO LIVE VERIFICATION
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}