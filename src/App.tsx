import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Play, Search, Plus, Heart, Home, Folder, X, ExternalLink, Trash2 } from 'lucide-react'

type Video = { id: string; title: string; category: string; note: string; favorite: boolean; addedAt: number }

const STORAGE_KEY = 'myvideo-library-v1'
const readVideos = (): Video[] => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as Video[] }
  catch { return [] }
}
function extractId(raw: string): string | null {
  const value = raw.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value
  try {
    const url = new URL(value)
    if (url.hostname.endsWith('youtu.be')) return url.pathname.slice(1).split('/')[0] || null
    if (url.hostname.includes('youtube.com')) {
      if (url.pathname === '/watch') return url.searchParams.get('v')
      const parts = url.pathname.split('/').filter(Boolean)
      if (['embed', 'shorts', 'live'].includes(parts[0])) return parts[1] || null
    }
  } catch { return null }
  return null
}
const categories = ['Tất cả', 'Công nghệ', 'Giải trí', 'Âm nhạc', 'Học tập', 'Khác']

export default function App() {
  const [videos, setVideos] = useState<Video[]>(readVideos)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Tất cả')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [selected, setSelected] = useState<Video | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [newCategory, setNewCategory] = useState('Khác')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const save = (next: Video[]) => {
    setVideos(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }
  const visible = useMemo(() => videos.filter(v =>
    (category === 'Tất cả' || v.category === category) &&
    (!favoritesOnly || v.favorite) &&
    `${v.title} ${v.note} ${v.category}`.toLowerCase().includes(query.toLowerCase())
  ), [videos, category, favoritesOnly, query])

  const addVideo = (e: FormEvent) => {
    e.preventDefault()
    const id = extractId(url)
    if (!id) { setError('Không nhận diện được URL hoặc Video ID. Hãy dán link YouTube hợp lệ.'); return }
    if (!title.trim()) { setError('Hãy nhập tiêu đề video.'); return }
    if (videos.some(v => v.id === id)) { setError('Video này đã có trong thư viện.'); return }
    save([{ id, title: title.trim(), category: newCategory, note: note.trim(), favorite: false, addedAt: Date.now() }, ...videos])
    setUrl(''); setTitle(''); setNote(''); setNewCategory('Khác'); setError(''); setShowAdd(false)
  }
  const toggleFavorite = (id: string) => {
    const next = videos.map(v => v.id === id ? { ...v, favorite: !v.favorite } : v)
    save(next)
    if (selected?.id === id) setSelected({ ...selected, favorite: !selected.favorite })
  }
  const removeVideo = (id: string) => {
    if (!confirm('Xóa video khỏi thư viện cá nhân?')) return
    save(videos.filter(v => v.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Play size={18} fill="currentColor" /></span><span>MyVideo</span></div>
      <div className="side-label">THƯ VIỆN CỦA BẠN</div>
      <button className={`nav-item ${!favoritesOnly ? 'active' : ''}`} onClick={() => setFavoritesOnly(false)}><Home size={18}/> Tất cả video</button>
      <button className={`nav-item ${favoritesOnly ? 'active' : ''}`} onClick={() => setFavoritesOnly(true)}><Heart size={18}/> Yêu thích</button>
      <div className="side-label category-label">DANH MỤC</div>
      {categories.slice(1).map(c => <button key={c} className={`nav-item ${category === c ? 'active' : ''}`} onClick={() => setCategory(category === c ? 'Tất cả' : c)}><Folder size={17}/> {c}</button>)}
      <div className="sidebar-bottom"><span className="youtube-credit"><Play size={15}/> Video được phát bởi YouTube</span><p>Thư viện cá nhân • Dữ liệu lưu trên trình duyệt này</p></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="mobile-brand"><span className="brand-mark"><Play size={16} fill="currentColor"/></span> MyVideo</div>
        <div className="search-wrap"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Tìm trong thư viện của bạn..." /></div>
        <button className="add-button" onClick={() => setShowAdd(true)}><Plus size={18}/> <span>Thêm video</span></button>
      </header>

      <section className="hero">
        <div><div className="eyebrow">KHÔNG GIAN VIDEO CỦA RIÊNG BẠN</div><h1>Khám phá theo<br/><span>cách của bạn.</span></h1><p>Một thư viện gọn gàng để lưu và xem những video YouTube bạn yêu thích.</p>
          <button className="hero-button" onClick={() => setShowAdd(true)}><Plus size={17}/> Thêm video đầu tiên</button>
        </div>
        <div className="hero-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-play"><Play size={38} fill="currentColor"/></div><span className="art-caption">YOUR PERSONAL<br/>VIDEO SPACE</span></div>
      </section>

      <section className="library-section">
        <div className="section-head"><div><div className="eyebrow">THƯ VIỆN</div><h2>{favoritesOnly ? 'Video yêu thích' : category === 'Tất cả' ? 'Video của bạn' : category}</h2><p>{visible.length} video trong danh sách</p></div>
          <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Lọc danh mục">{categories.map(c => <option key={c}>{c}</option>)}</select>
        </div>
        {visible.length === 0 ? <div className="empty"><div className="empty-icon"><Play size={25}/></div><h3>{videos.length === 0 ? 'Thư viện đang trống' : 'Không tìm thấy video'}</h3><p>{videos.length === 0 ? 'Dán một đường link YouTube để thêm video vào bộ sưu tập cá nhân.' : 'Thử từ khóa hoặc danh mục khác.'}</p>{videos.length === 0 && <button className="add-button" onClick={() => setShowAdd(true)}><Plus size={17}/> Thêm video</button>}</div> :
          <div className="video-grid">{visible.map(v => <article className="video-card" key={v.id}>
            <button className="thumb" onClick={() => setSelected(v)} aria-label={`Phát ${v.title}`}><img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={`Thumbnail YouTube: ${v.title}`} /><span className="thumb-play"><Play size={20} fill="currentColor"/></span></button>
            <div className="card-info"><div className="card-title-row"><button className="card-title" onClick={() => setSelected(v)}>{v.title}</button><button className={`icon-button ${v.favorite ? 'liked' : ''}`} onClick={() => toggleFavorite(v.id)} aria-label="Yêu thích"><Heart size={17} fill={v.favorite ? 'currentColor' : 'none'}/></button></div>
              <div className="card-meta"><span>{v.category}</span><span className="dot"/> <span>YouTube</span></div>{v.note && <p className="card-note">{v.note}</p>}
            </div>
          </article>)}</div>}
      </section>
      <footer className="footer"><span>MyVideo là thư viện cá nhân độc lập.</span><a href="https://www.youtube.com/" target="_blank" rel="noreferrer">YouTube <ExternalLink size={12}/></a><span>Video, player và nội dung thuộc về YouTube / chủ sở hữu tương ứng.</span></footer>
    </main>

    {showAdd && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowAdd(false)}><form className="modal" onSubmit={addVideo}>
      <div className="modal-head"><div><div className="eyebrow">THƯ VIỆN CÁ NHÂN</div><h2>Thêm video</h2></div><button type="button" className="icon-button" onClick={() => setShowAdd(false)}><X/></button></div>
      <label>Đường link YouTube hoặc Video ID<input autoFocus value={url} onChange={e => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." /></label>
      <label>Tiêu đề video<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Nhập tiêu đề video" /></label>
      <label>Danh mục<select value={newCategory} onChange={e => setNewCategory(e.target.value)}>{categories.slice(1).map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Ghi chú cá nhân (không bắt buộc)<textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Vì sao bạn lưu video này?" rows={3}/></label>
      {error && <p className="error">{error}</p>}
      <div className="policy-hint"><Play size={16}/> Video sẽ phát bằng trình phát nhúng chính thức của YouTube. Quảng cáo và các chức năng tiêu chuẩn của player được giữ nguyên.</div>
      <button className="add-button submit-button" type="submit"><Plus size={17}/> Lưu vào thư viện</button>
    </form></div>}

    {selected && <div className="modal-backdrop player-backdrop" onMouseDown={e => e.target === e.currentTarget && setSelected(null)}><div className="player-modal">
      <div className="player-head"><div><div className="eyebrow">ĐANG XEM • YOUTUBE</div><h2>{selected.title}</h2></div><button className="icon-button" onClick={() => setSelected(null)}><X/></button></div>
      <div className="player-frame"><iframe src={`https://www.youtube.com/embed/${selected.id}?enablejsapi=1`} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
      <div className="player-actions"><span><Play size={16}/> Phát bởi YouTube</span><a href={`https://www.youtube.com/watch?v=${selected.id}`} target="_blank" rel="noreferrer">Mở trên YouTube <ExternalLink size={14}/></a><button className="remove-button" onClick={() => removeVideo(selected.id)}><Trash2 size={14}/> Xóa khỏi thư viện</button></div>
      {selected.note && <p className="player-note">Ghi chú của bạn: {selected.note}</p>}
    </div></div>}
  </div>
}
