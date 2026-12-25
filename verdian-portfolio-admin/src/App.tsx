import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import { supabase } from './lib/supabase'

type User = { id: string; email?: string }
type Doc = {
  id: string
  title: string
  description?: string
  category?: string
  date?: string
  location?: string
  media_url?: string
  media_type?: string
  is_published: boolean
}

const tables = ['documentations', 'certifications', 'achievements', 'experiences', 'education', 'organizations', 'projects', 'profiles'] as const
const categories = ['Certificates', 'Achievements', 'Education', 'Work Experience', 'Organization', 'Events & Activities', 'Personal Documentation', 'Videos']

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const signIn = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) {
      setError('Supabase environment variables are not configured.')
      return
    }
    setLoading(true)
    setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) setError(error.message)
    else if (data.user) onLogin(data.user)
  }

  const reset = async () => {
    if (!supabase || !email) return setError('Enter your email first.')
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    setError(error?.message || 'Password reset instructions have been sent.')
  }

  return (
    <main className="login-shell">
      <form className="login-card" onSubmit={signIn}>
        <div className="login-mark">VY</div>
        <p className="eyebrow">Owner Portal</p>
        <h1>Verdian Portfolio Admin</h1>
        {!supabase && <p className="warning">Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</p>}
        <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></label>
        <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" /></label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Login'}</button>
        <button className="link-button" type="button" onClick={reset}>Forgot Password</button>
      </form>
    </main>
  )
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [menu, setMenu] = useState('Dashboard')
  const [docs, setDocs] = useState<Doc[]>([])
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [uploadOpen, setUploadOpen] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) setUser(data.session.user)
    })
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? session.user : null)
    })
    return () => subscription.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase || !user) return
    loadDocs()
  }, [user])

  const loadDocs = async () => {
    const client = supabase
    if (!client) return
    const { data, error } = await client.from('documentations').select('*').order('created_at', { ascending: false })
    if (error) setNotice(error.message)
    if (data) setDocs(data)
    const nextCounts: Record<string, number> = {}
    await Promise.all(tables.map(async (table) => {
      const { count } = await client.from(table).select('*', { count: 'exact', head: true })
      nextCounts[table] = count || 0
    }))
    setCounts(nextCounts)
  }

  const logout = async () => {
    if (supabase) await supabase.auth.signOut()
    setUser(null)
  }

  if (!user) return <Login onLogin={setUser} />

  const published = docs.filter((doc) => doc.is_published).length
  const draft = docs.length - published

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="admin-brand"><span>VY.</span><small>Portfolio Admin</small></div>
        <nav>
          {['Dashboard', 'Profile Management', 'About Management', 'Experience Management', 'Education Management', 'Certification Management', 'Achievement Management', 'Organization Management', 'Projects Management', 'Documentation Gallery', 'Media Library', 'Website Settings'].map((item) => (
            <button type="button" className={menu === item ? 'active' : ''} onClick={() => setMenu(item)} key={item}>{item}</button>
          ))}
        </nav>
        <button className="logout" type="button" onClick={logout}>Logout</button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div><p>VERDIAN PORTFOLIO</p><h1>{menu}</h1></div>
          {menu === 'Documentation Gallery' || menu === 'Dashboard' ? <button type="button" className="primary-button compact" onClick={() => setUploadOpen(true)}>+ Tambah Dokumentasi</button> : null}
        </header>

        {notice && <div className="notice">{notice}<button type="button" onClick={() => setNotice('')}>×</button></div>}

        {menu === 'Dashboard' && (
          <>
            <section className="metric-grid">
              <Metric label="Total Dokumentasi" value={counts.documentations || docs.length} />
              <Metric label="Total Foto" value={docs.filter((doc) => doc.media_type?.startsWith('image')).length} />
              <Metric label="Total Sertifikat" value={counts.certifications || 0} />
              <Metric label="Total Video" value={docs.filter((doc) => doc.media_type?.startsWith('video')).length} />
              <Metric label="Total Penghargaan" value={counts.achievements || 0} />
              <Metric label="Total Proyek" value={counts.projects || 0} />
              <Metric label="Published" value={published} />
              <Metric label="Draft" value={draft} />
            </section>
            <section className="panel">
              <h2>Aktivitas Terbaru</h2>
              {docs.length ? docs.slice(0, 6).map((doc) => <div className="activity" key={doc.id}><span>{doc.title}</span><small>{doc.is_published ? 'Published' : 'Draft'}</small></div>) : <p className="muted">No documentation uploaded yet.</p>}
            </section>
          </>
        )}

        {menu === 'Documentation Gallery' && (
          <section className="panel">
            <div className="table-head"><span>Judul</span><span>Kategori</span><span>Status</span><span>Actions</span></div>
            {docs.map((doc) => (
              <div className="doc-row" key={doc.id}>
                <strong>{doc.title}</strong><span>{doc.category || '—'}</span><span className={doc.is_published ? 'status published' : 'status'}>{doc.is_published ? 'Published' : 'Draft'}</span>
                <div className="row-actions">
                  <button type="button" onClick={async () => {
                    await supabase?.from('documentations').update({ is_published: !doc.is_published }).eq('id', doc.id)
                    loadDocs()
                  }}>{doc.is_published ? 'Unpublish' : 'Publish'}</button>
                  <button type="button" className="danger" onClick={async () => {
                    if (!confirm(`Delete "${doc.title}"?`)) return
                    await supabase?.from('documentations').delete().eq('id', doc.id)
                    loadDocs()
                  }}>Delete</button>
                </div>
              </div>
            ))}
            {!docs.length && <p className="muted">No documentation yet.</p>}
          </section>
        )}

        {!['Dashboard', 'Documentation Gallery'].includes(menu) && (
          <section className="panel">
            <h2>{menu}</h2>
            {menu === 'Profile Management' ? <ProfileManager user={user} /> : <GenericManager table={menuToTable(menu)} />}
          </section>
        )}
      </main>

      {uploadOpen && <UploadDialog onClose={() => setUploadOpen(false)} onSaved={() => { setUploadOpen(false); loadDocs(); setNotice('Documentation published or saved successfully.') }} />}

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {['Dashboard', 'Documentation Gallery', 'Media Library', 'Website Settings'].map((item) => <button type="button" className={menu === item ? 'active' : ''} onClick={() => setMenu(item)} key={item}>{item.replace(' Management', '')}</button>)}
      </nav>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return <article className="metric"><strong>{value}</strong><span>{label}</span></article>
}

function menuToTable(menu: string) {
  if (menu.includes('Experience')) return 'experiences'
  if (menu.includes('Education')) return 'education'
  if (menu.includes('Certification')) return 'certifications'
  if (menu.includes('Achievement')) return 'achievements'
  if (menu.includes('Organization')) return 'organizations'
  if (menu.includes('Project')) return 'projects'
  if (menu.includes('Media')) return 'documentations'
  if (menu.includes('Website')) return 'website_settings'
  return 'profiles'
}

function GenericManager({ table }: { table: string }) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  useEffect(() => {
    supabase?.from(table).select('*').order('display_order', { ascending: true }).then(({ data }) => setRows(data || []))
  }, [table])

  return (
    <div>
      <p className="muted">Records are loaded from the <code>{table}</code> table. Use the rows below for management, with publication controls enforced by Supabase RLS.</p>
      {rows.map((row) => (
        <div className="activity" key={String(row.id)}>
          <span>{String(row.title || row.school || row.name || 'Record')}</span>
          <small>{row.is_published ? 'Published' : 'Draft'}</small>
        </div>
      ))}
      {!rows.length && <p className="muted">No records found. Add the source data through SQL or create a record using this section.</p>}
    </div>
  )
}

function ProfileManager({ user }: { user: User }) {
  const [headline, setHeadline] = useState('')
  const [about, setAbout] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    supabase?.from('profiles').select('*').limit(1).single().then(({ data }) => {
      if (data) { setHeadline(data.headline || ''); setAbout(data.about || '') }
    })
  }, [])
  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return setNotice('Supabase is not configured.')
    const { error } = await supabase.from('profiles').update({ headline, about }).eq('id', (await supabase.from('profiles').select('id').limit(1).single()).data?.id)
    setNotice(error?.message || 'Profile changes saved.')
  }
  return (
    <form className="manager-form" onSubmit={save}>
      <label>Headline<textarea value={headline} onChange={(event) => setHeadline(event.target.value)} rows={3} /></label>
      <label>About<textarea value={about} onChange={(event) => setAbout(event.target.value)} rows={8} /></label>
      <p className="muted">Signed in as {user.email}</p>
      {notice && <p className="form-error">{notice}</p>}
      <button className="primary-button" type="submit">Save Profile</button>
    </form>
  )
}

function UploadDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [date, setDate] = useState('')
  const [location, setLocation] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [publish, setPublish] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return setError('Supabase is not configured.')
    if (!title) return setError('Title is required.')
    setLoading(true)
    setError('')
    try {
      let mediaUrl: string | undefined
      let mediaType: string | undefined
      if (files[0]) {
        const file = files[0]
        if (file.size > 50 * 1024 * 1024) throw new Error('File exceeds the 50 MB limit.')
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf', 'video/mp4', 'video/webm']
        if (!allowed.includes(file.type)) throw new Error(`Unsupported file type: ${file.type}`)
        const folder = file.type.startsWith('video') ? 'videos' : file.type === 'application/pdf' ? 'documentation' : 'documentation'
        const path = `${folder}/${crypto.randomUUID()}-${file.name}`
        const { error: uploadError } = await supabase.storage.from('portfolio-media').upload(path, file, { upsert: false })
        if (uploadError) throw uploadError
        mediaUrl = supabase.storage.from('portfolio-media').getPublicUrl(path).data.publicUrl
        mediaType = file.type
      }
      const { error: insertError } = await supabase.from('documentations').insert({
        title, description, category, date: date || null, location,
        media_url: mediaUrl, media_type: mediaType, is_published: publish,
      })
      if (insertError) throw insertError
      onSaved()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Upload failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <form className="upload-dialog" onSubmit={submit}>
        <div className="dialog-head"><h2>Tambah Dokumentasi</h2><button type="button" onClick={onClose}>×</button></div>
        <div className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); setFiles(Array.from(event.dataTransfer.files)) }}>
          <input ref={inputRef} type="file" accept="image/*,application/pdf,video/mp4,video/webm" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} />
          <strong>{files.length ? `${files.length} file selected` : 'Choose or drop media here'}</strong>
          <small>Image, PDF, MP4 or WebM · up to 50 MB</small>
        </div>
        {files.length > 0 && <div className="preview-list">{files.map((file) => <span key={file.name}>{file.name}</span>)}</div>}
        <label>Judul<input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
        <label>Deskripsi<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} /></label>
        <div className="form-grid">
          <label>Kategori<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Tanggal<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        </div>
        <label>Lokasi opsional<input value={location} onChange={(event) => setLocation(event.target.value)} /></label>
        <label className="checkbox"><input type="checkbox" checked={publish} onChange={(event) => setPublish(event.target.checked)} /> Publikasikan sekarang</label>
        {error && <p className="form-error">{error}</p>}
        <div className="dialog-actions"><button type="button" onClick={onClose}>Batal</button><button type="button" onClick={() => setPublish(false)}>Simpan Draft</button><button className="primary-button" type="submit" disabled={loading}>{loading ? 'Uploading…' : 'Publikasikan'}</button></div>
      </form>
    </div>
  )
}

export default App
