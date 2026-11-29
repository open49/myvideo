export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({error:'Method not allowed'});
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(503).json({error:'Chưa cấu hình YOUTUBE_API_KEY'});
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0,120) : '';
  const category = typeof req.query.category === 'string' && /^(10|20|24|17|28|27)$/.test(req.query.category) ? req.query.category : '';
  const page = typeof req.query.page === 'string' ? req.query.page.slice(0,200) : '';
  async function get(path, params) {
    const r = await fetch('https://www.googleapis.com/youtube/v3/'+path+'?'+new URLSearchParams({...params,key}), {signal:AbortSignal.timeout(10000)});
    if (!r.ok) throw new Error('YouTube API: HTTP '+r.status);
    return r.json();
  }
  try {
    const common = {part:'snippet',maxResults:'24',regionCode:'VN',...(category?{videoCategoryId:category}:{}),...(page?{pageToken:page}:{})};
    const result = q ? await get('search',{...common,q,type:'video',videoEmbeddable:'true',videoSyndicated:'true'}) : await get('videos',{...common,part:'snippet,statistics,status',chart:'mostPopular'});
    const items = q && result.items.length ? (await get('videos',{part:'snippet,statistics,status',id:result.items.map(x=>x.id.videoId).join(',')})).items : q ? [] : result.items;
    const videos = items.filter(x=>x.status?.embeddable && x.status?.privacyStatus==='public').map(x=>({id:x.id,title:x.snippet.title,channel:x.snippet.channelTitle,thumbnail:x.snippet.thumbnails?.high?.url || x.snippet.thumbnails?.medium?.url,views:x.statistics?.viewCount,category:x.snippet.categoryId}));
    res.setHeader('Cache-Control',q?'public, s-maxage=300':'public, s-maxage=900, stale-while-revalidate=300');
    return res.status(200).json({videos,nextPageToken:result.nextPageToken || ''});
  } catch(e) { return res.status(502).json({error:e.message.startsWith('YouTube API:')?e.message:'Không thể kết nối YouTube API'}); }
}
