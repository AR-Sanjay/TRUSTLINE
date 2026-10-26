import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle, ArrowUpRight, CheckCircle2, FileText, Loader2,
  RotateCcw, ShieldAlert, Upload,
} from 'lucide-react'

const STEPS = [
  'Reading file',
  'OCR extraction',
  'Claim normalisation',
  'Entity matching',
  'Classification and integrity scoring',
]

const TYPES = [
  {
    label: 'Institution Registration Certificate', category: 'CERTIFICATE RECORD',
    keywords: ['regist', 'certificate'],
    fields: [['Institution', 'Institution Alpha'], ['Registration No.', 'REG-48210'], ['Issued', '12 Mar 2019'], ['Authority', 'State Registrar']],
    links: ['Accreditation Status Declaration', 'Board Authorization Resolution'],
    ok: ['Issuer seal pattern is consistent', 'Registration number format is valid'],
    flag: 'Issue date does not match the date cited in the Accreditation Declaration',
  },
  {
    label: 'Accreditation Status Declaration', category: 'DECLARATION RECORD',
    keywords: ['accredit'],
    fields: [['Institution', 'Institution Alpha'], ['Status', 'Accredited'], ['Valid till', '30 Jun 2027'], ['Body', 'National Board']],
    links: ['Institution Registration Certificate', 'Financial Compliance Statement'],
    ok: ['Declaration is signed and dated', 'Institution name matches registry'],
    flag: 'Validity period conflicts with the Registration Certificate',
  },
  {
    label: 'Authorized Signatory Identity Record', category: 'IDENTITY RECORD',
    keywords: ['signator', 'identity', 'id_card'],
    fields: [['Name', 'A. Kumar'], ['Designation', 'Registrar'], ['ID Type', 'Government ID'], ['ID No.', 'XXXX-4417']],
    links: ['Board Authorization Resolution', 'Institutional Address Declaration'],
    ok: ['Name matches the board resolution', 'ID format is valid'],
    flag: 'Signatory appears here but is missing from the Board Resolution',
  },
  {
    label: 'Financial Compliance Statement', category: 'FINANCIAL RECORD',
    keywords: ['financ', 'compliance', 'statement', 'balance'],
    fields: [['Institution', 'Institution Alpha'], ['Period', 'FY 2024-25'], ['Auditor', 'M/S Rao & Co.'], ['Opinion', 'Unqualified']],
    links: ['Accreditation Status Declaration', 'Institutional Address Declaration'],
    ok: ['Totals add up across schedules', 'Auditor details are present'],
    flag: 'Reported figures differ from the amount cited in another record',
  },
  {
    label: 'Institutional Address Declaration', category: 'DECLARATION RECORD',
    keywords: ['address'],
    fields: [['Institution', 'Institution Alpha'], ['Address', '14 Mount Road'], ['City', 'Chennai'], ['PIN', '600002']],
    links: ['Institution Registration Certificate', 'Financial Compliance Statement'],
    ok: ['Address format is valid', 'PIN code matches city'],
    flag: 'Address differs from the one in the Registration Certificate',
  },
  {
    label: 'Board Authorization Resolution', category: 'LEGAL RECORD',
    keywords: ['board', 'resolution', 'authoriz'],
    fields: [['Resolution No.', 'BR-2025-07'], ['Date', '04 Jan 2025'], ['Authorizes', 'A. Kumar'], ['Quorum', 'Met']],
    links: ['Authorized Signatory Identity Record', 'Institution Registration Certificate'],
    ok: ['Quorum is recorded', 'Resolution number is sequential'],
    flag: 'Authorised person does not match the Signatory Identity Record',
  },
]

const SAMPLES = [
  'institution_registration.pdf', 'accreditation_declaration.pdf', 'signatory_identity.pdf',
  'financial_compliance.pdf', 'address_declaration.pdf', 'board_authorization.pdf',
]

const STATUS = {
  verified: { label: 'VERIFIED', Icon: CheckCircle2 },
  review: { label: 'REVIEW REQUIRED', Icon: AlertTriangle },
  risk: { label: 'ELEVATED RISK', Icon: ShieldAlert },
}

function hash(str) {
  let h = 7
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h
}

// Simulated: only the file NAME is used. The file itself is never read or uploaded.
function analyse(file) {
  const lower = file.name.toLowerCase()
  const h = hash(lower)
  const type = TYPES.find((t) => t.keywords.some((k) => lower.includes(k))) || TYPES[h % TYPES.length]
  const score = 55 + (h % 44) // 55 to 98, stable for the same file name
  const status = score >= 90 ? 'verified' : score >= 75 ? 'review' : 'risk'
  const findings = status === 'verified' ? type.ok : [type.ok[0], type.flag]
  const confidence = 90 + (h % 9)
  return { file, type, score, status, findings, confidence }
}

const fmtSize = (b) => (b ? `${Math.max(1, Math.round(b / 1024))} KB` : '-')

function Label({ children }) {
  return <p className="font-mono-data text-[9px] tracking-[0.17em] opacity-70">{children}</p>
}

export default function UploadWorkspace({ onViewCore }) {
  const [phase, setPhase] = useState('idle') // idle | scanning | done
  const [step, setStep] = useState(0)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [drag, setDrag] = useState(false)
  const inputRef = useRef(null)

  const start = useCallback((f) => {
    setResult(analyse({ name: f.name, size: f.size }))
    setStep(0)
    setPhase('scanning')
  }, [])

  useEffect(() => {
    if (phase !== 'scanning') return undefined
    const delay = step >= STEPS.length ? 350 : 750
    const t = setTimeout(() => {
      if (step >= STEPS.length) {
        setPhase('done')
        setHistory((h) => [result, ...h].slice(0, 5))
      } else {
        setStep((s) => s + 1)
      }
    }, delay)
    return () => clearTimeout(t)
  }, [phase, step, result])

  const reset = () => { setPhase('idle'); setStep(0); setResult(null) }

  const onDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    const f = e.dataTransfer.files && e.dataTransfer.files[0]
    if (f) start(f)
  }

  const st = result ? STATUS[result.status] : null
  const progress = phase === 'done' ? 100 : Math.min(100, (step / STEPS.length) * 100)

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <section className="relative overflow-hidden border-y border-red-500/15 bg-[var(--panel)] px-5 py-8 md:px-9 md:py-10">
        <div className="mb-3 flex items-center gap-2 font-mono-data text-[9px] tracking-[0.19em]">
          <Upload size={12} /> EVIDENCE INTELLIGENCE / INTAKE
        </div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-tech text-2xl tracking-tight md:text-4xl">Document Intake</h3>
            <p className="mt-4 max-w-2xl text-sm leading-6">
              Drop a document. TRUSTLINE reads it, classifies it, scores it and links it to the rest of the evidence.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 border border-red-500/30 bg-red-500/5 px-2 py-1 font-mono-data text-[8px] tracking-wider">
            SIMULATED ANALYSIS
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* LEFT: dropzone and pipeline */}
        <section className="hud-frame p-5">
          {phase === 'idle' && (
            <>
              <div
                onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current && inputRef.current.click()}
                className={`cursor-pointer border border-dashed p-10 text-center transition-colors ${drag ? 'border-red-500 bg-red-500/10' : 'border-red-500/40 hover:bg-red-500/5'}`}
              >
                <Upload className="mx-auto mb-3" size={34} />
                <p className="text-sm">Drag and drop a document here</p>
                <p className="mt-1 text-[11px] opacity-70">or click to browse (any file)</p>
                <input
                  ref={inputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files && e.target.files[0]
                    if (f) start(f)
                    e.target.value = ''
                  }}
                />
              </div>

              <div className="mt-6">
                <Label>OR TRY A SAMPLE DOCUMENT</Label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SAMPLES.map((n) => (
                    <button
                      key={n}
                      onClick={() => start({ name: n, size: 184320 })}
                      className="border border-red-500/30 px-2.5 py-1.5 font-mono-data text-[10px] transition hover:border-red-500 hover:bg-red-500/10"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {phase !== 'idle' && result && (
            <>
              <div className="flex items-center gap-3">
                <FileText size={26} />
                <div className="min-w-0">
                  <p className="truncate text-sm">{result.file.name}</p>
                  <p className="font-mono-data text-[10px] opacity-70">{fmtSize(result.file.size)}</p>
                </div>
              </div>

              <div className="relative mx-auto my-6 h-40 w-32 overflow-hidden border border-red-500/30 bg-red-500/5">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <div key={i} className="mx-3 mt-3 h-1 bg-red-500/30" style={{ width: `${82 - (i % 3) * 16}%` }} />
                ))}
                {phase === 'scanning' && (
                  <motion.div
                    className="absolute inset-x-0 h-0.5 bg-red-500 shadow-[0_0_12px_#ff3030]"
                    animate={{ top: ['0%', '100%'] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                  />
                )}
              </div>

              <div className="mb-5 h-[3px] overflow-hidden bg-red-500/10">
                <motion.div className="h-full bg-red-500" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
              </div>

              <ul className="space-y-3">
                {STEPS.map((s, i) => {
                  const done = i < step || phase === 'done'
                  const active = i === step && phase === 'scanning'
                  return (
                    <li key={s} className={`flex items-center gap-3 text-sm transition-opacity ${done || active ? 'opacity-100' : 'opacity-30'}`}>
                      {done ? <CheckCircle2 size={16} /> : active ? <Loader2 size={16} className="animate-spin" /> : <span className="inline-block h-4 w-4 rounded-full border border-red-500/60" />}
                      {s}
                    </li>
                  )
                })}
              </ul>

              {phase === 'done' && (
                <button onClick={reset} className="mt-6 inline-flex items-center gap-2 border border-red-500/40 px-3 py-2 font-mono-data text-[10px] transition hover:bg-red-500/10">
                  <RotateCcw size={13} /> ANALYSE ANOTHER DOCUMENT
                </button>
              )}
            </>
          )}
        </section>

        {/* RIGHT: result */}
        <section className="hud-frame min-h-[340px] p-5">
          {phase !== 'done' && (
            <div className="flex h-full min-h-[300px] items-center justify-center text-center text-sm opacity-40">
              {phase === 'scanning' ? 'Analysing...' : 'Results will appear here'}
            </div>
          )}

          <AnimatePresence>
            {phase === 'done' && result && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Label>CLASSIFIED AS</Label>
                <h3 className="mt-2 font-tech text-xl leading-snug">{result.type.label}</h3>
                <p className="mt-1 font-mono-data text-[10px] opacity-70">
                  {result.type.category} / CLASSIFIER CONFIDENCE {result.confidence}%
                </p>

                <div className="mt-6 flex flex-wrap items-end gap-5">
                  <div>
                    <Label>INTEGRITY</Label>
                    <p className="mt-1 font-tech text-5xl leading-none">{result.score}<span className="text-lg">%</span></p>
                  </div>
                  <span className="inline-flex items-center gap-2 border border-red-500/50 bg-red-500/5 px-2.5 py-1.5 font-mono-data text-[10px] tracking-widest">
                    <st.Icon size={14} /> {st.label}
                  </span>
                </div>

                <div className="mt-6">
                  <Label>EXTRACTED FIELDS</Label>
                  <div className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                    {result.type.fields.map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-3 border-b border-red-500/10 py-1.5 text-xs">
                        <span className="opacity-60">{k}</span>
                        <span>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <Label>FINDINGS</Label>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {result.findings.map((f, i) => {
                      const flagged = result.status !== 'verified' && i === result.findings.length - 1
                      return (
                        <li key={f} className="flex gap-2">
                          <span className="font-mono-data">{flagged ? '[!]' : '[+]'}</span>
                          <span className={flagged ? 'font-bold' : ''}>{f}</span>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <div className="mt-6">
                  <Label>LINKED TO</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {result.type.links.map((l) => (
                      <span key={l} className="border border-red-500/30 px-2 py-1 text-[11px]">{l}</span>
                    ))}
                  </div>
                </div>

                {onViewCore && (
                  <button onClick={onViewCore} className="mt-6 inline-flex items-center gap-2 border border-red-500/60 px-3 py-2 font-mono-data text-[10px] tracking-wider transition hover:bg-red-500/10">
                    VIEW IN TRUST CORE <ArrowUpRight size={13} />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      {history.length > 0 && (
        <section className="hud-frame p-5">
          <Label>THIS SESSION</Label>
          <ul className="mt-3 space-y-2 text-xs">
            {history.map((h, i) => (
              <li key={`${h.file.name}-${i}`} className="flex flex-wrap justify-between gap-3 border-b border-red-500/10 pb-2 last:border-0">
                <span className="min-w-0 truncate">
                  {h.file.name} <span className="opacity-50">/ {h.type.label}</span>
                </span>
                <span className="font-mono-data text-[10px]">{h.score}% {STATUS[h.status].label}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="font-mono-data text-[9px] tracking-wider opacity-60">
        SIMULATED ANALYSIS / THE FILE IS NOT UPLOADED OR READ / NO BACKEND CONNECTED
      </p>
    </motion.div>
  )
}