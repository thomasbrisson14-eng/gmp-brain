import { useState, useEffect, useRef, useCallback } from 'react'
import Head from 'next/head'
import { INDEX, FULL_TEXTS } from '../lib/data'

// ─── Constants ────────────────────────────────────────────────────────────────

const COLOR_MAP = {
  teal: '#1D9E75', blue: '#378ADD', purple: '#7F77DD',
  amber: '#BA7517', coral: '#D85A30', pink: '#D4537E',
  red: '#E24B4A', green: '#639922', gray: '#888780',
}

const DOMAIN_COLOR = {
  'Accounting & ESG': 'teal', 'Finance & Valuation': 'blue',
  'Strategy & Geopolitics': 'purple', 'Innovation & Operations': 'amber',
  'Leadership': 'coral', 'Marketing & Sales': 'pink',
  'Ethics & Governance': 'red', 'Macroeconomics': 'green',
  'Negotiations': 'blue', 'Talent & Leadership': 'coral',
  'AI & Technology': 'purple', 'Participant Summaries': 'gray',
  'Personal Leadership': 'gray', 'Organizational Behavior': 'teal',
  'Guest Speaker': 'gray',
}

const TYPE_LABELS = {
  case: 'Case', faculty_slides: 'Slides', supplemental: 'Reading',
  coaching: 'Coaching', guest_speaker: 'Guest', participant_summary: 'Summary',
}

const DOMAINS = [
  'Accounting & ESG', 'Finance & Valuation', 'Strategy & Geopolitics',
  'Innovation & Operations', 'Leadership', 'Marketing & Sales',
  'Ethics & Governance', 'Macroeconomics', 'Negotiations',
  'Talent & Leadership', 'AI & Technology',
]

const QUICK_QUESTIONS = [
  'How do you build a sustainable competitive moat?',
  'What is the Fraud Triangle and how to prevent misconduct?',
  'How to value a company using DCF and WACC?',
  'How to lead organizational change effectively?',
  "What are Porter's Five Forces and how to apply them?",
  'How to build a culture of experimentation?',
  'What negotiation tactics does Leslie John teach?',
  'How do leaders build and use their networks?',
  'What drives ROE — explain the DuPont decomposition',
  'How did Booking.com build an experimentation culture?',
]

// ─── Scoring ──────────────────────────────────────────────────────────────────

function scoreDoc(doc, query) {
  if (!query) return 0
  const q = query.toLowerCase()
  let s = 0
  if (doc.title.toLowerCase().includes(q)) s += 15
  if (doc.professor.toLowerCase().includes(q)) s += 8
  ;(doc.keywords || []).forEach(k => {
    if (q.includes(k.toLowerCase()) || k.toLowerCase().includes(q.split(' ')[0])) s += 3
  })
  if ((doc.preview || '').toLowerCase().includes(q.split(' ')[0])) s += 4
  q.split(' ').filter(w => w.length > 3).forEach(w => {
    if ((doc.keywords || []).some(k => k.toLowerCase().includes(w))) s += 2
    if ((doc.preview || '').toLowerCase().includes(w)) s += 1
    if (doc.title.toLowerCase().includes(w)) s += 3
  })
  return s
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Dot({ domain, size = 8 }) {
  const color = COLOR_MAP[DOMAIN_COLOR[domain]] || '#888780'
  return (
    <span style={{
      display: 'inline-block', width: size, height: size,
      borderRadius: '50%', background: color, flexShrink: 0,
    }} />
  )
}

function Tag({ children, color }) {
  return (
    <span style={{
      fontSize: 10, padding: '2px 7px', borderRadius: 12,
      background: color || 'rgba(255,255,255,0.07)',
      color: color ? 'rgba(255,255,255,0.9)' : '#8a8782',
      whiteSpace: 'nowrap',
    }}>
      {children}
    </span>
  )
}

function DocCard({ doc, rank, onClick }) {
  const isHighlighted = rank >= 0
  const accentColor = COLOR_MAP[DOMAIN_COLOR[doc.domain]] || '#888780'
  return (
    <div onClick={() => onClick(doc)} style={{
      background: isHighlighted ? 'rgba(201,169,110,0.04)' : 'rgba(255,255,255,0.03)',
      border: `0.5px solid ${isHighlighted ? 'rgba(201,169,110,0.4)' : 'rgba(255,255,255,0.08)'}`,
      borderRadius: 10, padding: '11px 13px', cursor: 'pointer',
      transition: 'border-color 0.15s, background 0.15s',
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = isHighlighted ? 'rgba(201,169,110,0.6)' : 'rgba(255,255,255,0.15)' }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = isHighlighted ? 'rgba(201,169,110,0.4)' : 'rgba(255,255,255,0.08)' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7, marginBottom: 5 }}>
        <Dot domain={doc.domain} size={8} />
        <div style={{ fontSize: 12, fontWeight: 500, color: '#f0ede8', lineHeight: 1.4, flex: 1 }}>
          {doc.title}
          {isHighlighted && rank < 5 && (
            <span style={{ fontSize: 9, color: '#c9a96e', marginLeft: 5 }}>#{rank + 1}</span>
          )}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 5, marginBottom: doc.preview ? 5 : 0, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11, color: '#8a8782' }}>{doc.professor}</span>
        <Tag>{TYPE_LABELS[doc.docType] || doc.docType}</Tag>
      </div>
      {doc.preview && (
        <div style={{
          fontSize: 11, color: '#6a6866', lineHeight: 1.5,
          overflow: 'hidden', display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        }}>
          {doc.preview.replace(/[\x00-\x1f]/g, ' ').substring(0, 140)}
        </div>
      )}
    </div>
  )
}

function SidebarFilter({ label, value, current, onClick, dot }) {
  const active = current === value
  return (
    <div onClick={() => onClick(value)} style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '5px 8px', borderRadius: 6, cursor: 'pointer',
      fontSize: 12,
      color: active ? '#f0ede8' : '#8a8782',
      background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
      fontWeight: active ? 500 : 400,
      transition: 'all 0.12s',
    }}
    onMouseEnter={e => { if (!active) e.currentTarget.style.color = '#c8c5c0' }}
    onMouseLeave={e => { if (!active) e.currentTarget.style.color = '#8a8782' }}
    >
      {dot && <Dot domain={value} size={7} />}
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
    </div>
  )
}

function AnswerBox({ answer, onSourceClick }) {
  const html = answer.text
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#e8c98a;font-weight:500">$1</strong>')
    .replace(
      /📌 Sources:/g,
      '<div style="margin-top:10px;padding-top:10px;border-top:0.5px solid rgba(255,255,255,0.08);font-size:11px;color:#8a8782;font-weight:500;letter-spacing:0.04em">📌 SOURCES</div>'
    )
    .split('\n')
    .join('<br/>')

  return (
    <div style={{
      margin: '10px 0 14px',
      border: '0.5px solid rgba(201,169,110,0.3)',
      borderRadius: 10,
      background: 'rgba(201,169,110,0.04)',
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '9px 14px', borderBottom: '0.5px solid rgba(201,169,110,0.15)',
        fontSize: 11,
      }}>
        <span style={{ color: '#c9a96e', fontSize: 14 }}>✦</span>
        <span style={{ fontWeight: 500, color: '#c9a96e', letterSpacing: '0.05em', textTransform: 'uppercase' }}>GMP Brain</span>
        <span style={{
          color: '#8a8782', fontStyle: 'italic', marginLeft: 'auto',
          maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{answer.question}</span>
      </div>

      <div
        style={{ padding: 14, fontSize: 13, lineHeight: 1.75, color: '#f0ede8' }}
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {answer.sources.length > 0 && (
        <div style={{
          padding: '6px 14px 10px',
          borderTop: '0.5px solid rgba(255,255,255,0.05)',
          display: 'flex', flexWrap: 'wrap', gap: 6,
        }}>
          {answer.sources.map(doc => (
            <div key={doc.id} onClick={() => onSourceClick(doc)}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '3px 9px',
                background: 'rgba(255,255,255,0.04)',
                border: '0.5px solid rgba(255,255,255,0.1)',
                borderRadius: 20, fontSize: 11, color: '#8a8782', cursor: 'pointer',
                transition: 'all 0.12s',
              }}
              onMouseEnter={e => { e.currentTarget.style.color = '#f0ede8'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#8a8782'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}
            >
              <Dot domain={doc.domain} size={6} />
              {doc.title.length > 36 ? doc.title.substring(0, 36) + '…' : doc.title}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function DocModal({ doc, onClose }) {
  const ft = FULL_TEXTS[String(doc.id)] || doc.preview || 'No content available.'
  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
        zIndex: 100, display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: 20,
      }}
    >
      <div style={{
        background: '#161616',
        border: '0.5px solid rgba(255,255,255,0.14)',
        borderRadius: 14, maxWidth: 640, width: '100%',
        maxHeight: '78vh', overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{
          padding: '16px 20px 12px',
          borderBottom: '0.5px solid rgba(255,255,255,0.08)',
          display: 'flex', alignItems: 'flex-start',
          justifyContent: 'space-between', gap: 12,
        }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: '#f0ede8', lineHeight: 1.3 }}>
            {doc.title}
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', color: '#8a8782',
            fontSize: 18, cursor: 'pointer', flexShrink: 0, padding: '0 2px',
          }}>✕</button>
        </div>
        <div style={{ padding: '12px 20px', borderBottom: '0.5px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <span style={{
              fontSize: 11, padding: '3px 9px', borderRadius: 20,
              background: `${COLOR_MAP[DOMAIN_COLOR[doc.domain]] || '#888'}22`,
              color: COLOR_MAP[DOMAIN_COLOR[doc.domain]] || '#888',
            }}>{doc.domain}</span>
            <Tag>{doc.professor}</Tag>
            <Tag>{TYPE_LABELS[doc.docType] || doc.docType}</Tag>
            {(doc.keywords || []).slice(0, 5).map(k => <Tag key={k}>{k}</Tag>)}
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px' }}>
          <div style={{
            fontSize: 12, lineHeight: 1.8, color: '#8a8782',
            borderLeft: '2px solid rgba(255,255,255,0.1)',
            paddingLeft: 14, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          }}>
            {ft}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Home() {
  const [domain, setDomain] = useState('')
  const [docType, setDocType] = useState('')
  const [query, setQuery] = useState('')
  const [inputVal, setInputVal] = useState('')
  const [answer, setAnswer] = useState(null)
  const [loading, setLoading] = useState(false)
  const [highlightIds, setHighlightIds] = useState([])
  const [modal, setModal] = useState(null)
  const [showQuick, setShowQuick] = useState(true)
  const scrollRef = useRef(null)

  // Filter and sort docs
  const filtered = INDEX.filter(doc => {
    if (domain && doc.domain !== domain) return false
    if (docType && doc.docType !== docType) return false
    if (query) {
      const q = query.toLowerCase()
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.professor.toLowerCase().includes(q) ||
        doc.domain.toLowerCase().includes(q) ||
        (doc.keywords || []).some(k => k.toLowerCase().includes(q)) ||
        (doc.preview || '').toLowerCase().includes(q)
      )
    }
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    const ai = highlightIds.indexOf(a.id)
    const bi = highlightIds.indexOf(b.id)
    if (ai >= 0 && bi < 0) return -1
    if (bi >= 0 && ai < 0) return 1
    if (ai >= 0 && bi >= 0) return ai - bi
    return 0
  })

  const ask = useCallback(async (q) => {
    const question = q || inputVal.trim()
    if (!question) return
    setInputVal(question)
    setLoading(true)
    setAnswer(null)
    setShowQuick(false)
    if (scrollRef.current) scrollRef.current.scrollTop = 0

    // Score and retrieve top docs
    const scored = INDEX
      .map(doc => ({ ...doc, score: scoreDoc(doc, question) }))
      .filter(d => d.score > 0)
      .sort((a, b) => b.score - a.score)

    const topDocs = scored.slice(0, 7)
    setHighlightIds(topDocs.slice(0, 5).map(d => d.id))

    const context = topDocs
      .map(d => {
        const ft = FULL_TEXTS[String(d.id)] || d.preview || ''
        return `=== "${d.title}" (Prof. ${d.professor}, ${d.domain}) ===\n${ft.substring(0, 900)}`
      })
      .join('\n\n')

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, context }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setAnswer({ text: data.answer, question, sources: topDocs.slice(0, 6) })
    } catch (err) {
      setAnswer({ text: null, question, sources: topDocs.slice(0, 5), error: err.message })
    }

    setLoading(false)
  }, [inputVal])

  return (
    <>
      <Head>
        <title>GMP Brain — HBS Knowledge Base</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

        {/* ── Sidebar ── */}
        <aside style={{
          width: 210, flexShrink: 0,
          background: '#111',
          borderRight: '0.5px solid rgba(255,255,255,0.07)',
          overflowY: 'auto', padding: '14px 8px',
          display: 'flex', flexDirection: 'column', gap: 2,
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: '#555', textTransform: 'uppercase', padding: '2px 8px 4px' }}>
            Domain
          </div>
          <SidebarFilter label={`All — ${INDEX.length}`} value="" current={domain} onClick={setDomain} />
          {DOMAINS.map(d => (
            <SidebarFilter key={d} label={d} value={d} current={domain} onClick={setDomain} dot />
          ))}

          <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '8px 0' }} />

          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: '#555', textTransform: 'uppercase', padding: '2px 8px 4px' }}>
            Type
          </div>
          {[
            ['All types', ''],
            ['Case studies', 'case'],
            ['Faculty slides', 'faculty_slides'],
            ['Supplemental', 'supplemental'],
            ['Coaching', 'coaching'],
            ['Guest speakers', 'guest_speaker'],
            ['Participant summaries', 'participant_summary'],
          ].map(([label, val]) => (
            <SidebarFilter key={val} label={label} value={val} current={docType} onClick={setDocType} />
          ))}
        </aside>

        {/* ── Main ── */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

          {/* Header */}
          <div style={{
            padding: '14px 24px 12px',
            borderBottom: '0.5px solid rgba(255,255,255,0.07)',
            background: '#0f0f0f', flexShrink: 0,
          }}>
            <div style={{ fontSize: 15, fontWeight: 500, color: '#c9a96e', marginBottom: 10 }}>
              ✦ GMP Brain{' '}
              <span style={{ fontWeight: 400, fontSize: 12, color: '#555', marginLeft: 6 }}>
                Harvard Business School · General Management Program · Cohort 40 · {INDEX.length} documents
              </span>
            </div>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                color: '#555', fontSize: 16, pointerEvents: 'none',
              }}>⌕</span>
              <input
                value={inputVal}
                onChange={e => { setInputVal(e.target.value); setQuery(e.target.value) }}
                onKeyDown={e => e.key === 'Enter' && ask()}
                placeholder="Ask anything — strategy, finance, leadership, operations, negotiations…"
                style={{
                  width: '100%', padding: '10px 110px 10px 36px',
                  background: '#1e1e1e', border: '0.5px solid rgba(255,255,255,0.12)',
                  borderRadius: 8, color: '#f0ede8', fontSize: 14, outline: 'none',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => { e.target.style.borderColor = 'rgba(201,169,110,0.5)' }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.12)' }}
              />
              <button
                onClick={() => ask()}
                disabled={loading || !inputVal.trim()}
                style={{
                  position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)',
                  padding: '6px 14px', background: '#c9a96e',
                  border: 'none', borderRadius: 6, color: '#1a1400',
                  fontSize: 12, fontWeight: 600,
                  cursor: loading ? 'default' : 'pointer',
                  opacity: loading || !inputVal.trim() ? 0.45 : 1,
                  transition: 'opacity 0.15s',
                }}
              >
                {loading ? '…' : 'Ask AI ↗'}
              </button>
            </div>
          </div>

          {/* Quick questions */}
          {showQuick && (
            <div style={{
              display: 'flex', flexWrap: 'wrap', gap: 6,
              padding: '8px 24px 6px', flexShrink: 0,
            }}>
              {QUICK_QUESTIONS.map(q => (
                <button key={q} onClick={() => ask(q)} style={{
                  padding: '4px 10px',
                  border: '0.5px solid rgba(255,255,255,0.1)',
                  borderRadius: 20, fontSize: 11, color: '#8a8782',
                  background: 'transparent', transition: 'all 0.12s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#c9a96e'; e.currentTarget.style.color = '#c9a96e' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#8a8782' }}
                >
                  {q.length > 42 ? q.substring(0, 42) + '…' : q}
                </button>
              ))}
            </div>
          )}

          {/* Scroll area */}
          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '0 24px 24px' }}>

            {/* Loading */}
            {loading && (
              <div style={{
                margin: '12px 0',
                padding: '14px 16px',
                border: '0.5px solid rgba(201,169,110,0.25)',
                borderRadius: 10, background: 'rgba(201,169,110,0.04)',
                fontSize: 13, color: '#8a8782',
              }}>
                ✦ Searching {INDEX.length} GMP documents…
              </div>
            )}

            {/* Answer */}
            {answer && !loading && (
              answer.text ? (
                <AnswerBox answer={answer} onSourceClick={setModal} />
              ) : (
                <div style={{
                  margin: '12px 0',
                  border: '0.5px solid rgba(255,255,255,0.1)',
                  borderRadius: 10, background: '#161616', overflow: 'hidden',
                }}>
                  <div style={{ padding: '10px 14px', borderBottom: '0.5px solid rgba(255,255,255,0.07)', fontSize: 11, fontWeight: 500, color: '#f0ede8' }}>
                    ✦ Most relevant documents
                  </div>
                  <div style={{ padding: 14 }}>
                    {answer.sources.map(doc => (
                      <div key={doc.id} style={{ marginBottom: 14 }}>
                        <div style={{ fontWeight: 500, fontSize: 13, color: '#f0ede8', marginBottom: 3, cursor: 'pointer' }} onClick={() => setModal(doc)}>
                          {doc.title}
                        </div>
                        <div style={{ fontSize: 11, color: '#8a8782', marginBottom: 4 }}>
                          {doc.professor} · {doc.domain}
                        </div>
                        <div style={{ fontSize: 12, color: '#6a6866', lineHeight: 1.6 }}>
                          {(FULL_TEXTS[String(doc.id)] || doc.preview || '').substring(0, 280)}…
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}

            {/* Doc count */}
            <div style={{ fontSize: 11, color: '#555', padding: '6px 0 10px' }}>
              {sorted.length} document{sorted.length !== 1 ? 's' : ''}
              {domain && ` · ${domain}`}
              {docType && ` · ${TYPE_LABELS[docType] || docType}`}
            </div>

            {/* Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 10,
            }}>
              {sorted.map(doc => (
                <DocCard
                  key={doc.id}
                  doc={doc}
                  rank={highlightIds.indexOf(doc.id)}
                  onClick={setModal}
                />
              ))}
            </div>
          </div>
        </main>
      </div>

      {modal && <DocModal doc={modal} onClose={() => setModal(null)} />}
    </>
  )
}
