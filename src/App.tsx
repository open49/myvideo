import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Play, Search, Plus, Heart, Home, Folder, X, ExternalLink, Trash2 } from 'lucide-react'

type Video = { id: string; title: string; category: string; note: string; favorite: boolean; addedAt: number }

type OnlineVideo = {id:string; title:string; channel:string; thumbnail?:string; views?:string; category:string}
const topics = [{name:'Tất cả',id:''},{name:'Âm nhạc',id:'10'},{name:'Gaming',id:'20'},{name:'Giải trí',id:'24'},{name:'Thể thao',id:'17'},{name:'Công nghệ',id:'28'},{name:'Học tập',id:'27'}]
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
  const [mode, setMode] = useState<'home'|'library'|'favorites'>('home')
  const [topic, setTopic] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [online, setOnline] = useState<OnlineVideo[]>([])
  const [page, setPage] = useState('')
  const [nextPage, setNextPage] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    if (mode !== 'home') return
    const controller = new AbortController()
    setLoading(true); setApiError('')
    if (!page) setOnline([])
    fetch('/api/videos?' + new URLSearchParams({q:submitted,category:topic,page}), {signal:controller.signal})
      .then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error || 'API lỗi'); return data })
      .then(data => { if (!controller.signal.aborted) { setOnline(old => page ? [...old,...data.videos.filter((v:OnlineVideo)=>!old.some(x=>x.id===v.id))] : data.videos); setNextPage(data.nextPageToken) } })
      .catch(e => { if (!controller.signal.aborted) setApiError(e.message) })
      .finally(()=> { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [mode,topic,submitted,page,retry])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Tất cả')
  const favoritesOnly = mode === 'favorites'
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

  const navigate = (next: 'home'|'library'|'favorites') => { setMode(next); setQuery(''); setSubmitted(''); setPage(''); setTopic(''); setCategory('Tất cả'); setNextPage('') }
  const asVideo = (v:OnlineVideo):Video => ({id:v.id,title:v.title,category:topics.find(t=>t.id===v.category && categories.includes(t.name))?.name || 'Khác',note:'',favorite:false,addedAt:Date.now()})
  const favoriteOnline = (v:OnlineVideo) => { if (videos.some(x=>x.id===v.id)) toggleFavorite(v.id); else save([{...asVideo(v),favorite:true},...videos]) }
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
      <button className={`nav-item ${mode === 'home' ? 'active' : ''}`} onClick={() => navigate('home')}><Home size={18}/> Trang chủ</button>
      <button className={`nav-item ${mode === 'library' ? 'active' : ''}`} onClick={() => navigate('library')}><Folder size={18}/> Thư viện</button>
      <button className={`nav-item ${favoritesOnly ? 'active' : ''}`} onClick={() => navigate('favorites')}><Heart size={18}/> Yêu thích</button>
      <div className="side-label category-label">DANH MỤC</div>
      {categories.slice(1).map(c => <button key={c} className={`nav-item ${category === c ? 'active' : ''}`} onClick={() => {navigate('library'); setCategory(c)}}><Folder size={17}/> {c}</button>)}
      <div className="sidebar-bottom"><span className="youtube-credit"><Play size={15}/> Video được phát bởi YouTube</span><p>Thư viện cá nhân • Dữ liệu lưu trên trình duyệt này</p></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="mobile-brand"><span className="brand-mark"><Play size={16} fill="currentColor"/></span> MyVideo</div>
        <form className="search-wrap" onSubmit={e=>{e.preventDefault(); if(mode==='home'){setSubmitted(query.trim());setPage('');setNextPage('')}}}><input value={query} onChange={e => setQuery(e.target.value)} placeholder={mode==='home'?'Tìm video YouTube...':'Tìm trong thư viện...'} /><button className="icon-button" type="submit" aria-label="Tìm kiếm"><Search size={18}/></button></form>
        <button className="add-button" onClick={() => setShowAdd(true)}><Plus size={18}/> <span>Thêm video</span></button>
      </header>

      <nav className="mobile-nav">{(['home','library','favorites'] as const).map((m,i)=><button key={m} className={mode===m?'active':''} onClick={()=>navigate(m)}>{['Trang chủ','Thư viện','Yêu thích'][i]}</button>)}</nav>
      {mode==='home' ? <section className="discovery">
        <div className="chips">{topics.map(t=><button key={t.id} className={topic===t.id?'active':''} onClick={()=>{setTopic(t.id);setPage('');setNextPage('')}}>{t.name}</button>)}</div>
        <div className="section-head"><div><div className="eyebrow">YOUTUBE • VIỆT NAM</div><h2>{submitted ? `Kết quả: ${submitted}` : 'Video phổ biến'}</h2><p>Khám phá video từ YouTube</p></div></div>
        {apiError && <div className="empty"><p>{apiError}</p><button className="add-button" onClick={()=>setRetry(x=>x+1)}>Thử lại</button></div>}
        <div className="video-grid">{online.map(v=><article className="video-card" key={v.id}><button className="thumb" onClick={()=>setSelected(videos.find(x=>x.id===v.id)||asVideo(v))}><img loading="lazy" src={v.thumbnail || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={v.title}/></button><div className="card-info"><div className="card-title-row"><button className="card-title" onClick={()=>setSelected(videos.find(x=>x.id===v.id)||asVideo(v))}>{v.title}</button><button className={`icon-button ${videos.some(x=>x.id===v.id&&x.favorite)?'liked':''}`} onClick={()=>favoriteOnline(v)} aria-label="Yêu thích"><Heart size={19} fill={videos.some(x=>x.id===v.id&&x.favorite)?'currentColor':'none'}/></button></div><div className="online-meta">{v.channel}<br/>{v.views ? `${Number(v.views).toLocaleString('vi-VN')} lượt xem` : ''}</div></div></article>)}</div>
        {loading && <p role="status" className="loading">Đang tải video…</p>}{!loading&&!apiError&&!online.length&&<div className="empty">Không tìm thấy video.</div>}
        {!loading&&!apiError&&nextPage&&<button className="add-button more" onClick={()=>setPage(nextPage)}>Xem thêm</button>}
      </section> :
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
      </section>}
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
      <div className="player-actions"><span><Play size={16}/> Phát bởi YouTube</span><a href={`https://www.youtube.com/watch?v=${selected.id}`} target="_blank" rel="noreferrer">Mở trên YouTube <ExternalLink size={14}/></a>{videos.some(v=>v.id===selected.id)?<button className="remove-button" onClick={() => removeVideo(selected.id)}><Trash2 size={14}/> Xóa khỏi thư viện</button>:<button className="add-button" onClick={()=>save([{...selected,addedAt:Date.now()},...videos])}><Plus size={14}/> Lưu vào thư viện</button>}</div>
      {selected.note && <p className="player-note">Ghi chú của bạn: {selected.note}</p>}
    </div></div>}
  </div>
}
