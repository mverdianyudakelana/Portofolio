import { useEffect, useState } from 'react'
import './App.css'
import { achievements, certifications, education, experience, organizations, profile } from './data'
import { supabase } from './lib/supabase'

type Documentation = {
  id: string
  title: string
  description?: string
  category?: string
  date?: string
  location?: string
  media_url?: string
  media_type?: string
  thumbnail_url?: string
}

const nav = ['About', 'Experience', 'Education', 'Certificates', 'Awards', 'Organizations', 'Journey']

function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [docs, setDocs] = useState<Documentation[]>([])
  const [category, setCategory] = useState('All Documentation')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<number>(-1)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (!supabase) return
    supabase.from('documentations').select('*').eq('is_published', true).order('display_order').then(({ data }) => {
      if (data) setDocs(data)
    })
  }, [])

  const categories = ['All Documentation', 'Certificates', 'Achievements', 'Education', 'Work Experience', 'Organization', 'Events & Activities', 'Personal Documentation', 'Videos']
  const filtered = docs.filter((doc) =>
    (category === 'All Documentation' || doc.category === category) &&
    (`${doc.title} ${doc.description ?? ''}`).toLowerCase().includes(query.toLowerCase())
  )

  const move = (direction: number) => {
    setSelected((index) => (index + direction + filtered.length) % filtered.length)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (selected < 0) return
      if (event.key === 'Escape') setSelected(-1)
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, filtered.length])

  return (
    <>
      <header className="navbar">
        <a className="brand" href="#top" aria-label="Go to top">VY.</a>
        <nav aria-label="Primary navigation">
          {nav.map((item) => <a key={item} href={`#${item.toLowerCase()}`}>{item}</a>)}
        </nav>
        <button className="icon-button" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle color theme">
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </header>

      <main id="top">
        <section className="hero section">
          <div className="hero-copy reveal">
            <p className="eyebrow">Professional Portfolio · 2026</p>
            <h1>{profile.name}<span> ({profile.pronouns})</span></h1>
            <p className="headline">{profile.headline}</p>
            <div className="meta"><span>{profile.location}</span><span>{profile.education}</span></div>
            <div className="actions">
              <a className="button primary" href="#journey">View Portfolio</a>
              <a className="button" href={`${import.meta.env.BASE_URL}Verdian_Yuda_Kelana_CV.txt`} download>Download CV</a>
              <a className="button" href="mailto:">Contact Me</a>
              <a className="button" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>
          <div className="portrait-card reveal">
            <div className="portrait-placeholder">
              <span>Professional photo</span>
              <small>Upload via Admin App</small>
            </div>
          </div>
        </section>

        <section className="section" id="about">
          <div className="section-heading"><p>01</p><h2>About Me</h2></div>
          <div className="glass about-card">
            {profile.about.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <div className="stats-grid">
            <article className="glass stat"><strong>{profile.linkedinStats.connections}</strong><span>Connections</span></article>
            <article className="glass stat wide"><strong>{profile.linkedinStats.status}</strong><span>Status</span></article>
            <article className="glass stat"><strong>{profile.linkedinStats.activity}</strong><span>Activity</span></article>
          </div>
          <p className="source-note">LinkedIn source data. Dashboard: {profile.linkedinStats.dashboard}</p>
        </section>

        <section className="section" id="experience">
          <div className="section-heading"><p>02</p><h2>Experience</h2></div>
          <article className="timeline-card glass">
            <div className="timeline-dot" />
            <div className="card-top">
              <div><h3>{experience.title}</h3><p>{experience.organization} · {experience.type}</p></div>
              <div className="period"><strong>{experience.period} · {experience.duration}</strong><span>{experience.location} · {experience.locationType}</span></div>
            </div>
            <div className="long-copy">{experience.description}</div>
            <p className="skills">Keahlian: {experience.skills}</p>
          </article>
        </section>

        <section className="section" id="education">
          <div className="section-heading"><p>03</p><h2>Education</h2></div>
          <article className="glass education-card">
            <div className="school-mark">SMK</div>
            <div><h3>{education.school}</h3><p>{education.field}</p><p>{education.period}</p><p className="skills">Keahlian: {education.skills}</p></div>
          </article>
        </section>

        <section className="section" id="certificates">
          <div className="section-heading"><p>04</p><h2>Licenses & Certifications</h2></div>
          <div className="card-grid">
            {certifications.map(([title, issuer, date, credential, skills, attachment], index) => (
              <article className="glass certificate-card" key={title}>
                <div className="certificate-preview"><span>Certificate</span><small>{index + 1}</small></div>
                <h3>{title}</h3><p>{issuer}</p><p>{date}</p>
                <p><strong>ID kredensial {credential}</strong></p>
                {skills && <p className="skills">{skills.includes('Keahlian') || skills.includes('Keterampilan') ? skills : `Keahlian: ${skills}`}</p>}
                {attachment && <p className="attachment">{attachment}</p>}
                <button type="button" className="text-button" onClick={() => alert('Certificate preview is available after upload through the Admin App.')}>View Certificate</button>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="awards">
          <div className="section-heading"><p>05</p><h2>Honors & Awards</h2></div>
          <div className="card-grid awards">
            {achievements.map((award) => (
              <article className="glass award-card" key={award.title}>
                <p className="award-date">{award.date}</p><h3>{award.title}</h3>
                <p>{award.issuer} · {award.date}</p>
                <p>Berasosiasi dengan {award.association}</p>
                {award.description && <div className="long-copy">{award.description}</div>}
                {award.attachment && <p className="attachment">{award.attachment}</p>}
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="organizations">
          <div className="section-heading"><p>06</p><h2>Organizations</h2></div>
          <div className="organization-grid">
            {organizations.map((organization) => (
              <article className="glass organization-card" key={organization.name}>
                <p className="eyebrow">{organization.role} · {organization.period}</p>
                <h3>{organization.name}</h3>
                <p>Berasosiasi dengan {organization.association}</p>
                <div className="long-copy">{organization.description}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="journey">
          <div className="section-heading"><p>07</p><h2>My Journey & Documentation</h2></div>
          <div className="gallery-tools">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search documentation" aria-label="Search documentation" />
            <div className="filters" role="list">
              {categories.map((item) => <button type="button" role="listitem" className={category === item ? 'active' : ''} onClick={() => setCategory(item)} key={item}>{item}</button>)}
            </div>
          </div>
          {filtered.length === 0 ? (
            <div className="glass empty-gallery"><strong>No published documentation yet.</strong><p>Upload media in Verdian Portfolio Admin.</p></div>
          ) : (
            <div className="masonry">
              {filtered.map((doc, index) => (
                <button type="button" className="gallery-item" onClick={() => setSelected(index)} key={doc.id}>
                  {doc.media_url ? <img src={doc.thumbnail_url || doc.media_url} alt={doc.title} loading="lazy" /> : <div className="media-placeholder">{doc.media_type || 'Media'}</div>}
                  <div><h3>{doc.title}</h3><p>{doc.category}</p></div>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      {selected >= 0 && filtered[selected] && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Documentation preview">
          <button type="button" className="lightbox-close" onClick={() => setSelected(-1)} aria-label="Close preview">×</button>
          <button type="button" className="lightbox-nav previous" onClick={() => move(-1)} aria-label="Previous">‹</button>
          <div className="lightbox-content">
            {filtered[selected].media_type?.startsWith('video') || filtered[selected].media_url?.includes('youtube') ? (
              <video src={filtered[selected].media_url} controls preload="metadata" />
            ) : filtered[selected].media_url ? (
              <img src={filtered[selected].media_url} alt={filtered[selected].title} />
            ) : <div className="media-placeholder">Media preview unavailable</div>}
            <div><h3>{filtered[selected].title}</h3><p>{filtered[selected].description}</p></div>
          </div>
          <button type="button" className="lightbox-nav next" onClick={() => move(1)} aria-label="Next">›</button>
        </div>
      )}
    </>
  )
}

export default App
