
import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  Database,
  FileCheck2,
  FileSearch,
  FileText,
  Fingerprint,
  Filter,
  Hash,
  LockKeyhole,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'


const DOCUMENTS = [
  {
    id: 'DOC-0001',
    name: 'Institution Registration Certificate',
    filename: 'institution_registration.pdf',
    category: 'Certificate',
    entity: 'Institution Alpha',
    date: '18 Oct 2026',
    size: '2.4 MB',
    status: 'Verified',
    risk: 'Low',
    score: 98.6,
    issuer: 'National Registry Authority',
    reference: 'REG-2026-008421',
    hash: '8fa2c91e7d4b62a0',
    description: 'Primary registration record submitted as evidence of institutional identity.',
    claims: [
      { label: 'Institution name', value: 'Institution Alpha', result: 'Match' },
      { label: 'Registration reference', value: 'REG-2026-008421', result: 'Match' },
      { label: 'Issue date', value: '12 Jan 2024', result: 'Match' },
      { label: 'Issuing authority', value: 'National Registry Authority', result: 'Match' },
    ],
    findings: [
      'Required metadata fields are present in this illustrative record.',
      'No simulated cross-document discrepancies detected.',
    ],
  },
  {
    id: 'DOC-0002',
    name: 'Accreditation Status Declaration',
    filename: 'accreditation_declaration.pdf',
    category: 'Declaration',
    entity: 'Institution Alpha',
    date: '19 Oct 2026',
    size: '1.8 MB',
    status: 'Review Required',
    risk: 'High',
    score: 63.2,
    issuer: 'Institution Alpha',
    reference: 'DEC-2026-001783',
    hash: '2be74a90c13fd681',
    description: 'Institutional declaration containing accreditation and compliance claims.',
    claims: [
      { label: 'Institution name', value: 'Institution Alpha', result: 'Match' },
      { label: 'Accreditation status', value: 'Active', result: 'Conflict' },
      { label: 'Reference number', value: 'ACC-2024-117', result: 'Review' },
      { label: 'Declaration date', value: '19 Oct 2026', result: 'Match' },
    ],
    findings: [
      'Illustrative accreditation status conflicts with a linked registry record.',
      'The reference number requires manual review before a decision.',
    ],
  },
  {
    id: 'DOC-0003',
    name: 'Authorized Signatory Identity Record',
    filename: 'signatory_identity.pdf',
    category: 'Identity',
    entity: 'Applicant Record 08',
    date: '20 Oct 2026',
    size: '956 KB',
    status: 'Verified',
    risk: 'Low',
    score: 96.1,
    issuer: 'Identity Verification Unit',
    reference: 'IDV-2026-009124',
    hash: '61c8bd320ef4a972',
    description: 'Illustrative identity record associated with an authorized signatory.',
    claims: [
      { label: 'Record identifier', value: 'IDV-2026-009124', result: 'Match' },
      { label: 'Signatory reference', value: 'SIG-0084', result: 'Match' },
      { label: 'Document class', value: 'Identity', result: 'Match' },
      { label: 'Registry association', value: 'Linked', result: 'Match' },
    ],
    findings: [
      'Illustrative identity references are internally consistent.',
      'Linked entity reference is available in the mock dataset.',
    ],
  },
  {
    id: 'DOC-0004',
    name: 'Financial Compliance Statement',
    filename: 'financial_compliance.pdf',
    category: 'Financial',
    entity: 'Institution Alpha',
    date: '21 Oct 2026',
    size: '3.1 MB',
    status: 'Processing',
    risk: 'Medium',
    score: 81.4,
    issuer: 'External Audit Office',
    reference: 'FIN-2026-004291',
    hash: 'd71b8f25c9a3406e',
    description: 'Supporting financial compliance statement for institutional review.',
    claims: [
      { label: 'Institution name', value: 'Institution Alpha', result: 'Match' },
      { label: 'Statement period', value: 'FY 2025–26', result: 'Match' },
      { label: 'Audit reference', value: 'FIN-2026-004291', result: 'Review' },
      { label: 'Authorized signature', value: 'Pending review', result: 'Review' },
    ],
    findings: [
      'The signature review is marked as pending in this synthetic record.',
      'The audit reference is awaiting an illustrative secondary check.',
    ],
  },
  {
    id: 'DOC-0005',
    name: 'Institutional Address Declaration',
    filename: 'address_declaration.pdf',
    category: 'Declaration',
    entity: 'Institution Alpha',
    date: '22 Oct 2026',
    size: '742 KB',
    status: 'Review Required',
    risk: 'Medium',
    score: 76.8,
    issuer: 'Institution Alpha',
    reference: 'ADR-2026-000392',
    hash: '4a0dbe71c28395f6',
    description: 'Address declaration compared against the illustrative registry profile.',
    claims: [
      { label: 'Institution name', value: 'Institution Alpha', result: 'Match' },
      { label: 'Address reference', value: 'ADDR-BLK-014', result: 'Conflict' },
      { label: 'Registry record', value: 'REG-2026-008421', result: 'Match' },
      { label: 'Declaration date', value: '22 Oct 2026', result: 'Match' },
    ],
    findings: [
      'A mock address identifier differs from a linked registry entry.',
      'Confirm the discrepancy with the source record before making a determination.',
    ],
  },
  {
    id: 'DOC-0006',
    name: 'Board Authorization Resolution',
    filename: 'board_authorization.pdf',
    category: 'Legal',
    entity: 'Institution Alpha',
    date: '23 Oct 2026',
    size: '1.2 MB',
    status: 'Verified',
    risk: 'Low',
    score: 97.3,
    issuer: 'Institutional Board',
    reference: 'BRD-2026-000184',
    hash: '93d05af71b6e248c',
    description: 'Illustrative board resolution authorizing an institutional filing.',
    claims: [
      { label: 'Resolution reference', value: 'BRD-2026-000184', result: 'Match' },
      { label: 'Institution name', value: 'Institution Alpha', result: 'Match' },
      { label: 'Document category', value: 'Legal', result: 'Match' },
      { label: 'Authorization field', value: 'Present', result: 'Match' },
    ],
    findings: [
      'The required mock authorization fields are present.',
      'No simulated reference conflicts were attached to this record.',
    ],
  },
]

const CATEGORIES = ['All types', 'Certificate', 'Declaration', 'Identity', 'Financial', 'Legal']
const STATUSES = ['All statuses', 'Verified', 'Review Required', 'Processing']

function statusTone(status) {
  if (status === 'Verified') return 'green'
  if (status === 'Review Required') return 'red'
  return 'amber'
}

function riskTone(risk) {
  if (risk === 'Low') return 'text-emerald-300'
  if (risk === 'High') return 'text-rose-300'
  return 'text-amber-300'
}

function DocumentStatus({ status }) {
  const tone = statusTone(status)
  const Icon = status === 'Verified' ? ShieldCheck : status === 'Processing' ? Clock3 : AlertTriangle
  const styles = {
    green: 'border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-200',
    red: 'border-rose-300/20 bg-rose-300/[0.06] text-rose-200',
    amber: 'border-amber-300/20 bg-amber-300/[0.06] text-amber-200',
  }

  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono-data text-[8px] ${styles[tone]}`}>
      <Icon size={11} />
      {status.toUpperCase()}
    </span>
  )
}

function DocumentArtwork({ document, large = false }) {
  const isRisky = document.risk === 'High'

  return (
    <div className={`relative flex flex-col overflow-hidden border border-cyan-300/[0.18] bg-[#050e1b] ${large ? 'min-h-[360px] p-6 sm:p-9' : 'min-h-[190px] p-5'}`}>
      <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: 'linear-gradient(rgba(85,246,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(85,246,255,.12) 1px,transparent 1px)', backgroundSize: '24px 24px' }} />
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-cyan-400/[0.08] blur-3xl" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center border border-cyan-300/25 bg-cyan-300/[0.06] text-cyan-200">
          <FileText size={large ? 21 : 18} />
        </div>
        <div className="text-right">
          <p className="font-mono-data text-[8px] tracking-[0.15em] text-slate-500">TRUSTLINE / EVIDENCE</p>
          <p className="mt-1 font-mono-data text-[8px] text-slate-600">{document.id}</p>
        </div>
      </div>

      <div className={`relative mt-7 ${large ? 'max-w-md' : ''}`}>
        <div className="mb-2 font-mono-data text-[8px] tracking-[0.18em] text-cyan-300/80">
          {document.category.toUpperCase()} RECORD
        </div>
        <h4 className={`font-tech leading-relaxed text-slate-100 ${large ? 'text-lg sm:text-xl' : 'text-sm'}`}>
          {document.name}
        </h4>
        <p className="mt-2 break-all font-mono-data text-[9px] text-slate-500">{document.filename}</p>
      </div>

      <div className="relative mt-6 space-y-2.5">
        {[0, 1, 2, 3].slice(0, large ? 4 : 3).map((line) => (
          <div key={line} className="h-[3px] overflow-hidden bg-white/[0.06]" style={{ width: `${[92, 76, 86, 54][line]}%` }}>
            <div className="h-full bg-cyan-100/[0.2]" style={{ width: `${[100, 86, 72, 95][line]}%` }} />
          </div>
        ))}
      </div>

      <div className="relative mt-auto flex flex-wrap items-end justify-between gap-3 pt-7">
        <div>
          <p className="font-mono-data text-[8px] tracking-widest text-slate-600">ILLUSTRATIVE INTEGRITY</p>
          <p className={`mt-1 font-tech text-2xl ${isRisky ? 'text-amber-200' : 'text-cyan-100'}`}>{document.score.toFixed(1)}<span className="text-sm">%</span></p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/20" style={{ background: `conic-gradient(#55f6ff ${document.score}%, #142233 0)` }}>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#050e1b]">
            {isRisky ? <AlertTriangle size={16} className="text-amber-300" /> : <BadgeCheck size={16} className="text-cyan-200" />}
          </div>
        </div>
      </div>
    </div>
  )
}

function ClaimResult({ result }) {
  const match = result === 'Match'
  const conflict = result === 'Conflict'

  const className = match
    ? 'text-emerald-300'
    : conflict
      ? 'text-rose-300'
      : 'text-amber-300'

  const Icon = match ? Check : conflict ? X : Clock3

  return (
    <span className={`inline-flex items-center gap-1.5 font-mono-data text-[9px] ${className}`}>
      <Icon size={11} />
      {result.toUpperCase()}
    </span>
  )
}

function DetailPanel({ document, onClose }) {
  const [tab, setTab] = useState('Claims')
  const tabs = ['Claims', 'Findings', 'Provenance']

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex justify-end bg-black/75 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 250 }}
        className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-cyan-300/20 bg-[#040a14] shadow-[-30px_0_100px_rgba(0,0,0,.5)]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-cyan-300/[0.12] bg-[#040a14]/95 px-5 py-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border border-cyan-300/20 text-cyan-200">
              <FileSearch size={17} />
            </div>
            <div>
              <p className="font-mono-data text-[9px] tracking-[0.15em] text-cyan-300">DOCUMENT INSPECTOR</p>
              <p className="mt-1 font-mono-data text-[9px] text-slate-500">{document.id}</p>
            </div>
          </div>

          <button onClick={onClose} className="flex h-9 w-9 items-center justify-center border border-white/10 text-slate-400 transition hover:border-cyan-300/30 hover:text-white" aria-label="Close inspector">
            <X size={17} />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="max-w-md">
              <p className="font-mono-data text-[9px] tracking-widest text-slate-500">{document.category.toUpperCase()} / EVIDENCE RECORD</p>
              <h2 className="mt-2 font-tech text-xl leading-relaxed text-white sm:text-2xl">{document.name}</h2>
              <p className="mt-2 break-all font-mono-data text-[10px] text-slate-500">{document.filename}</p>
            </div>
            <DocumentStatus status={document.status} />
          </div>

          <DocumentArtwork document={document} large />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ['INTEGRITY SCORE', `${document.score.toFixed(1)}%`],
              ['RISK LEVEL', document.risk.toUpperCase()],
              ['CLAIMS CHECKED', String(document.claims.length).padStart(2, '0')],
              ['FINDINGS', String(document.findings.length).padStart(2, '0')],
            ].map(([label, value]) => (
              <div key={label} className="border border-white/[0.08] bg-white/[0.02] p-3">
                <p className="font-mono-data text-[8px] tracking-wider text-slate-600">{label}</p>
                <p className={`mt-2 font-tech text-sm ${label === 'RISK LEVEL' ? riskTone(document.risk) : 'text-slate-200'}`}>{value}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-1 border-b border-white/[0.09]">
            {tabs.map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`relative px-4 py-3 font-mono-data text-[9px] tracking-wider transition ${tab === item ? 'text-cyan-200' : 'text-slate-500 hover:text-slate-200'}`}
              >
                {item.toUpperCase()}
                {tab === item && <motion.span layoutId="inspector-tab" className="absolute inset-x-2 bottom-0 h-[2px] bg-cyan-300" />}
              </button>
            ))}
          </div>

          {tab === 'Claims' && (
            <div className="space-y-0">
              {document.claims.map((claim, index) => (
                <motion.div key={claim.label} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-white/[0.06] py-3">
                  <div className="min-w-0">
                    <p className="font-mono-data text-[9px] text-slate-500">{claim.label}</p>
                    <p className="mt-1.5 break-words text-xs text-slate-200">{claim.value}</p>
                  </div>
                  <div className="pt-2"><ClaimResult result={claim.result} /></div>
                </motion.div>
              ))}
            </div>
          )}

          {tab === 'Findings' && (
            <div className="space-y-3">
              {document.findings.map((finding, index) => (
                <div key={finding} className="flex gap-3 border border-white/[0.07] bg-white/[0.02] p-4">
                  {document.risk === 'High' ? <CircleAlert size={15} className="mt-0.5 shrink-0 text-rose-300" /> : <Sparkles size={15} className="mt-0.5 shrink-0 text-cyan-300" />}
                  <div>
                    <p className="font-mono-data text-[9px] text-slate-500">FINDING / {String(index + 1).padStart(2, '0')}</p>
                    <p className="mt-2 text-xs leading-5 text-slate-300">{finding}</p>
                  </div>
                </div>
              ))}
              <p className="text-[10px] leading-5 text-slate-600">These findings are predefined demonstration content, not the output of a real verification service.</p>
            </div>
          )}

          {tab === 'Provenance' && (
            <div className="space-y-3">
              {[
                { label: 'SUBMITTING ENTITY', value: document.entity, icon: Building2 },
                { label: 'ISSUING AUTHORITY', value: document.issuer, icon: BadgeCheck },
                { label: 'REFERENCE ID', value: document.reference, icon: Hash },
                { label: 'RECORD DATE', value: document.date, icon: CalendarDays },
                { label: 'FILE SIZE', value: document.size, icon: FileText },
                { label: 'MOCK FINGERPRINT', value: document.hash, icon: Fingerprint },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-start gap-3 border-b border-white/[0.07] py-3">
                  <Icon size={14} className="mt-0.5 shrink-0 text-cyan-300/80" />
                  <div className="min-w-0">
                    <p className="font-mono-data text-[8px] tracking-widest text-slate-600">{label}</p>
                    <p className="mt-1.5 break-all text-xs text-slate-300">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-start gap-2 border border-amber-300/15 bg-amber-300/[0.035] p-3">
            <LockKeyhole size={13} className="mt-0.5 shrink-0 text-amber-300" />
            <p className="text-[10px] leading-5 text-slate-500">
              Demo environment. All documents, hashes, entities, scores and verification findings are synthetic. No actual document is being authenticated.
            </p>
          </div>
        </div>
      </motion.aside>
    </motion.div>
  )
}

export default function EvidenceVault() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All types')
  const [status, setStatus] = useState('All statuses')
  const [selected, setSelected] = useState(null)

  const filteredDocuments = useMemo(() => {
    const term = search.trim().toLowerCase()

    return DOCUMENTS.filter((document) => {
      const matchesSearch = !term || [
        document.id,
        document.name,
        document.filename,
        document.entity,
        document.reference,
      ].some((value) => value.toLowerCase().includes(term))

      const matchesCategory = category === 'All types' || document.category === category
      const matchesStatus = status === 'All statuses' || document.status === status

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [search, category, status])

  const verified = DOCUMENTS.filter((document) => document.status === 'Verified').length
  const review = DOCUMENTS.filter((document) => document.status === 'Review Required').length
  const flagged = DOCUMENTS.filter((document) => document.risk === 'High' || document.risk === 'Medium').length

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <section className="relative overflow-hidden border-y border-cyan-300/15 bg-[#030914]/80 px-5 py-7 sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-cyan-400/[0.07] blur-[100px]" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 font-mono-data text-[9px] tracking-[0.2em] text-cyan-300/80">
              <FileSearch size={13} /> EVIDENCE INTELLIGENCE / MODULE 02
            </div>
            <h2 className="font-tech text-2xl tracking-tight text-white sm:text-4xl">Evidence Vault</h2>
            <p className="mt-3 max-w-2xl text-xs leading-6 text-slate-400 sm:text-sm">
              A unified evidence registry for document-level inspection, cross-record claims and provenance review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 border border-emerald-300/20 bg-emerald-300/[0.04] px-3 py-2 font-mono-data text-[9px] text-emerald-200">
              <span className="status-dot" /> LOCAL DATASET
            </span>
            <span className="border border-white/10 px-3 py-2 font-mono-data text-[9px] text-slate-400">
              {DOCUMENTS.length.toString().padStart(3, '0')} RECORDS
            </span>
          </div>
        </div>

        <div className="relative mt-7 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { label: 'VERIFIED RECORDS', value: verified.toString().padStart(2, '0'), color: 'text-emerald-300', icon: ShieldCheck },
            { label: 'REVIEW REQUIRED', value: review.toString().padStart(2, '0'), color: 'text-rose-300', icon: AlertTriangle },
            { label: 'ELEVATED RISK', value: flagged.toString().padStart(2, '0'), color: 'text-amber-300', icon: CircleAlert },
          ].map(({ label, value, color, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between border border-white/[0.08] bg-black/20 p-4">
              <div>
                <p className="font-mono-data text-[9px] tracking-wider text-slate-500">{label}</p>
                <p className={`mt-2 font-tech text-2xl ${color}`}>{value}</p>
              </div>
              <Icon size={19} className={color} />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono-data text-[9px] tracking-[0.16em] text-cyan-300/80">
              <Database size={12} /> DOCUMENT REGISTRY
            </div>
            <p className="mt-1.5 text-[10px] text-slate-600">Select any record to inspect its illustrative claims and provenance.</p>
          </div>
          <span className="font-mono-data text-[9px] text-slate-500">
            SHOWING {String(filteredDocuments.length).padStart(2, '0')} / {String(DOCUMENTS.length).padStart(2, '0')}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="flex h-11 items-center gap-3 border border-white/[0.1] bg-[#050b16] px-3 focus-within:border-cyan-300/40">
            <Search size={14} className="shrink-0 text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search document, entity, reference..."
              className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-600"
            />
            {search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={13} className="text-slate-500" /></button>}
          </div>

          <div className="flex h-11 items-center gap-2 border border-white/[0.1] bg-[#050b16] px-3">
            <Filter size={13} className="shrink-0 text-cyan-300/70" />
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full bg-transparent text-[10px] text-slate-300 outline-none sm:w-auto">
              {CATEGORIES.map((item) => <option key={item} value={item} className="bg-[#050b16]">{item}</option>)}
            </select>
          </div>

          <div className="flex h-11 items-center gap-2 border border-white/[0.1] bg-[#050b16] px-3">
            <ShieldCheck size={13} className="shrink-0 text-cyan-300/70" />
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="w-full bg-transparent text-[10px] text-slate-300 outline-none sm:w-auto">
              {STATUSES.map((item) => <option key={item} value={item} className="bg-[#050b16]">{item}</option>)}
            </select>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {filteredDocuments.length > 0 ? (
            <motion.div key={`${category}-${status}-${search}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {filteredDocuments.map((document, index) => (
                <motion.button
                  key={document.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.045 }}
                  onClick={() => setSelected(document)}
                  className="group min-w-0 border border-white/[0.08] bg-[#040a14] text-left transition duration-300 hover:-translate-y-0.5 hover:border-cyan-300/35 hover:bg-[#06101d]"
                >
                  <div className="p-3 pb-0">
                    <DocumentArtwork document={document} />
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <DocumentStatus status={document.status} />
                      <span className={`font-mono-data text-[8px] tracking-wider ${riskTone(document.risk)}`}>
                        {document.risk.toUpperCase()} RISK
                      </span>
                    </div>

                    <div>
                      <h3 className="line-clamp-2 min-h-[40px] text-sm leading-5 text-slate-100 transition group-hover:text-cyan-100">{document.name}</h3>
                      <p className="mt-1 break-all font-mono-data text-[9px] text-slate-600">{document.filename}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                      <span className="font-mono-data text-[9px] text-slate-500">{document.id}</span>
                      <span className="flex items-center gap-1.5 font-mono-data text-[9px] text-cyan-200/80">
                        INSPECT RECORD <ArrowUpRight size={12} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex min-h-64 flex-col items-center justify-center border border-dashed border-white/10 bg-white/[0.015] p-8 text-center">
              <Search size={25} className="text-slate-600" />
              <h3 className="mt-4 font-tech text-base text-slate-300">No matching records</h3>
              <p className="mt-2 text-xs text-slate-600">Try a different search term or clear the active filters.</p>
              <button onClick={() => { setSearch(''); setCategory('All types'); setStatus('All statuses') }} className="mt-4 border border-cyan-300/20 px-4 py-2 font-mono-data text-[9px] text-cyan-200 hover:bg-cyan-300/[0.05]">
                RESET FILTERS
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="flex flex-col gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 font-mono-data text-[9px] text-slate-600">
          <LockKeyhole size={11} /> LOCAL SYNTHETIC DATASET · NO BACKEND CONNECTED
        </p>
        <p className="font-mono-data text-[9px] text-slate-700">TRUSTLINE EVIDENCE ENGINE / MOCK BUILD 01</p>
      </div>

      <AnimatePresence>
        {selected && <DetailPanel document={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </motion.div>
  )
}
