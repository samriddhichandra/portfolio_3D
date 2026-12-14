import { memo, useEffect, useMemo, useRef, useState } from 'react'
import resumePdfUrl from './assets/Samriddhi_chandra_resume.pdf'
import {
  ACTIVITY_LABEL, CITY, DEMOS, EXPERIENCE, JOURNEY, PROFILE, PROJECTS, PROJECT_FILTERS, RESUME, SKILLS,
  activityAt, fmtTime, nowHours, phaseAt,
} from './portfolioData'

/* ---------- modal shell ---------- */
function Modal({ title, onClose, className = '', children }) {
  const closeBtn = useRef(null)
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    closeBtn.current?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className={`panel ${className}`} role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button ref={closeBtn} className="close" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="body">{children}<nav className="modal-socials" aria-label="Social links"><a href="https://github.com/samriddhichandra" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://www.linkedin.com/in/samriddhi-chandra-b25a732bb/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></nav></div>
      </section>
    </div>
  )
}

const Tags = ({ items }) => items.length > 0 && <ul className="tags">{items.map((t) => <li key={t}>{t}</li>)}</ul>

const MemoTimeBar = memo(function TimeBar({ timeRef, playing, setPlaying }) {
  const [t, setT] = useState(timeRef.current)
  const set = (value) => { timeRef.current = value; setT(value) }
  useEffect(() => {
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = (now - last) / 1000
      last = now
      if (playing) { timeRef.current = (timeRef.current + dt * 0.125) % 24; setT(timeRef.current) }
    }, 100)
    return () => window.clearInterval(id)
  }, [playing, timeRef])
  const act = activityAt(t)
  return (
    <div className="timebar">
      <button className="play" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause time' : 'Play time'}>
        {playing ? <svg width="14" height="14" viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor" /></svg> : <svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>}
      </button>
      <div className="readout"><span className="city">{CITY.name}</span><span className="clock">{fmtTime(t)}</span><span className="phase">{phaseAt(t)}, {ACTIVITY_LABEL[act]}</span></div>
      <ArcSlider t={t} onChange={set} />
      <button className="now" aria-label="Set room time to now" onClick={() => set(nowHours())}>Now</button>
      <div className="camera-presets" aria-label="Camera presets">{['Overview', 'Desk', 'Sofa'].map((name) => {
        const preset = {
          Overview: { target: [0, 1.6, 0], offset: [10, 9, 10] },
          Desk: { target: [-1.35, 1.5, -1.55], offset: [7.5, 5.5, 7.5] },
          Sofa: { target: [1.5, 1.15, -1.45], offset: [7, 5.2, 7] },
        }[name]
        return <button key={name} aria-label={'Show ' + name + ' camera view'} onClick={() => window.dispatchEvent(new CustomEvent('room-camera-preset', { detail: preset }))}>{name}</button>
      })}</div>
    </div>
  )
})

/* ---------- panels ---------- */
function Projects() {
  const [f, setF] = useState('All')
  const list = PROJECTS.filter((p) => f === 'All' || p.cat === f)
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {PROJECT_FILTERS.map((x) => (
          <button key={x} aria-label={'Filter projects: ' + x} aria-pressed={f === x} onClick={() => setF(x)}>{x}</button>
        ))}
      </div>
      {list.length === 0 && <p className="muted">Nothing here yet.</p>}
      {list.map((p) => (
        <article key={p.id} className={`entry cat-${p.cat.replace(/\s/g, '').toLowerCase()} ${p.placeholder ? 'placeholder' : ''}`}>
          <p className="cat">{p.cat}</p>
          <h3>{p.title}</h3>
          <p>{p.blurb}</p>
          <Tags items={p.tags} />
          {p.github && <a className="repo-link" href={p.github} target="_blank" rel="noopener noreferrer">View GitHub repo ↗</a>}
        </article>
      ))}
    </>
  )
}

const BOOK = ['#f4acb7', '#cdb4db', '#b7d3c0', '#ffcba4', '#bde0fe']
function Skills() {
  return SKILLS.map((g, gi) => (
    <section key={g.group} className="skillgroup">
      <h3>{g.group}</h3>
      <ul className="chips">
        {g.items.map((s, i) => <li key={s} style={{ '--c': BOOK[(gi + i) % BOOK.length] }}>{s}</li>)}
      </ul>
    </section>
  ))
}

function Experience() {
  return (
    <>
      <ol className="timeline">
        {EXPERIENCE.map((e) => (
          <li key={e.org}>
            <h3>{e.org}</h3>
            <p className="role">{e.role}</p>
            <p className="muted">{e.period} · {e.location}</p>
            <ul>{e.points.map((x) => <li key={x}>{x}</li>)}</ul>
          </li>
        ))}
      </ol>
      <h3 className="sub">What I'm working on now</h3>
      <ul className="plain">{JOURNEY.map((x) => <li key={x}>{x}</li>)}</ul>
    </>
  )
}

function Demos() {
  return (
    <ul className="demos">
      {DEMOS.map((d) => (
        <li key={d.title}>
          <div><h3>{d.title}</h3><p>{d.note}</p></div>
          <span className="status">{d.status}</span>
        </li>
      ))}
    </ul>
  )
}

function About() {
  return (
    <div className="about-content">
      <p className="lede">{PROFILE.name}</p>
      <p className="about-title">{PROFILE.title}</p>
      <div className="about-summary">
        {PROFILE.about.map((t) => <p key={t}>{t}</p>)}
      </div>
      <ul className="tags" aria-label="Profile highlights">{PROFILE.facts.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  )
}

function resumeText() {
  return [
    RESUME.name, RESUME.title, RESUME.contact.join('  |  '), ...RESUME.links.map((link) => `${link.label}: ${link.url}`), '', 'SUMMARY', RESUME.summary, '',
    'SKILLS', ...SKILLS.map((g) => `${g.group}: ${g.items.join(', ')}`), '',
    'EXPERIENCE', ...EXPERIENCE.flatMap((e) => [`${e.org}, ${e.role}`, ...e.points.map((p) => `  - ${p}`)]), '',
    'EDUCATION', RESUME.education, '', 'CERTIFICATIONS', ...RESUME.certifications, '', 'LANGUAGES', RESUME.languages.join(', '), '',
    'PROJECTS', ...RESUME.projects.flatMap((p) => [`${p.title} | ${p.stack}`, ...p.points.map((point) => `  - ${point}`)]),
  ].join('\n')
}

function CV() {
  const download = () => {
    const url = URL.createObjectURL(new Blob([resumeText()], { type: 'text/plain' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `${RESUME.name.replace(/\s+/g, '_')}_CV.txt` })
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <>
      <div className="actions">
        <a className="primary" href={resumePdfUrl} target="_blank" rel="noopener noreferrer">Open original PDF</a>
        <button className="primary" aria-label="Print or save CV as PDF" onClick={() => window.print()}>Save as PDF</button>
        <button aria-label="Download CV as text" onClick={download}>Download text</button>
      </div>
      <article className="resume-paper">
        <h1>{RESUME.name}</h1>
        <p className="role">{RESUME.title}</p>
        <p className="contact">{RESUME.contact.join('   ')}</p>
        <nav className="resume-links" aria-label="Resume links">{RESUME.links.map((link) => <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}</nav>
        <h3>Summary</h3><p>{RESUME.summary}</p>
        <h3>Education</h3><p>{RESUME.education}</p>
        <h3>Certifications & Languages</h3><p><b>Certifications:</b> {RESUME.certifications.join(' · ')}</p><p><b>Languages:</b> {RESUME.languages.join(', ')}</p>
        <h3>Skills</h3>
        {SKILLS.map((g) => <p key={g.group}><b>{g.group}:</b> {g.items.join(', ')}</p>)}
        <h3>Experience</h3>
        {EXPERIENCE.map((e) => (
          <div key={e.org}><p><b>{e.org}</b>, {e.role} · {e.period} · {e.location}</p><ul>{e.points.map((x) => <li key={x}>{x}</li>)}</ul></div>
        ))}
        <h3>Projects</h3>
        {RESUME.projects.map((p) => <section key={p.title}><p><b>{p.title}</b><br /><span className="muted">{p.stack}</span></p><ul>{p.points.map((point) => <li key={point}>{point}</li>)}</ul><a href={p.url} target="_blank" rel="noopener noreferrer">GitHub ↗</a></section>)}
      </article>
    </>
  )
}

const PANELS = {
  projects: ['Projects', Projects], skills: ['Skills and stack', Skills], experience: ['Experience and journey', Experience],
  demos: ['Live demos and featured work', Demos], about: ['About me', About], cv: ['CV', CV],
}

/* ---------- sun / moon arc scrubber ---------- */
const AW = 250, AH = 62, X0 = 16, X1 = AW - 16, BASE = 50, AMP = 38
const elev = (t) => Math.abs(Math.sin((Math.PI * (t - 6)) / 12))
const ax = (t) => X0 + (t / 24) * (X1 - X0)
const ay = (t) => BASE - elev(t) * AMP
const arcPath = (a, b) => {
  const x0 = ax(a), x1 = ax(b), mid = (a + b) / 2
  const y0 = ay(a), y1 = ay(b), ym = ay(mid)
  const cx = (x0 + x1) / 2
  const cy = 2 * ym - (y0 + y1) / 2
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`
}

function ArcSlider({ t, onChange }) {
  const day = t >= 6 && t < 18
  return (
    <div className="arc">
      <svg viewBox={`0 0 ${AW} ${AH}`} width={AW} height={AH} aria-hidden="true">
        <defs>
          <mask id="crescent"><rect x="0" y="0" width={AW} height={AH} fill="#fff" /><circle cx={ax(t) + 3.5} cy={ay(t) - 2} r="5.5" fill="#000" /></mask>
        </defs>
        <line x1="6" x2={AW - 6} y1={BASE + 6} y2={BASE + 6} stroke="rgba(255,255,255,.22)" strokeWidth="1" />
        <path d={arcPath(0, 6)} className="arc-night" /><path d={arcPath(18, 24)} className="arc-night" />
        <path d={arcPath(6, 18)} className="arc-day" />
        {day ? (
          <g>
            <circle cx={ax(t)} cy={ay(t)} r="11" fill="#ffd9a8" opacity=".35" />
            <circle cx={ax(t)} cy={ay(t)} r="6.5" fill="#ffe08a" />
          </g>
        ) : (
          <circle cx={ax(t)} cy={ay(t)} r="7" fill="#fff6ee" mask="url(#crescent)" />
        )}
      </svg>
      <input type="range" min="0" max="24" step="0.05" value={t} onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label="Time of day" aria-valuetext={fmtTime(t)} />
    </div>
  )
}

/* ---------- HUD ---------- */
export default function Hud({ timeRef, playing, setPlaying, modal, setModal, toast, pets }) {
  const close = useMemo(() => () => setModal(null), [setModal])
  const Panel = modal && PANELS[modal]

  return (
    <>
      <header className="brand">
        <h1>{PROFILE.name}</h1>
        <p>Drag to look around. Click the pink rings. Scrub the clock. Pet the dog.</p>
        <p className="pets" aria-live="polite">♡ {pets} {pets === 1 ? 'pat' : 'pats'}</p>
        <nav className="social-pills" aria-label="Social and portfolio links"><a href="https://github.com/samriddhichandra" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://www.linkedin.com/in/samriddhi-chandra-b25a732bb/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="https://portfolio-updated-plum-phi.vercel.app/" target="_blank" rel="noopener noreferrer">Live Portfolio ↗</a></nav>
      </header>

      <button className="cv-pill" aria-label="Open CV" onClick={() => setModal('cv')}>CV</button>

      {toast && <div key={toast.id} className="toast" role="status">{toast.msg}</div>}

      <MemoTimeBar timeRef={timeRef} playing={playing} setPlaying={setPlaying} />

      {Panel && (
        <Modal title={Panel[0]} onClose={close} className={modal === 'cv' ? 'cv' : ''}>
          {(() => { const C = Panel[1]; return <C /> })()}
        </Modal>
      )}
    </>
  )
}
