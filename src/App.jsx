import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Search, BookOpen, ArrowLeft, ArrowRight, Menu, Globe, AlertCircle, 
  Cat, PawPrint, ChevronLeft, ChevronRight, Heart, History, PlayCircle, 
  RefreshCw, ImageOff, ExternalLink, List, SortAsc, Home, Library, Compass, Zap
} from 'lucide-react';

/**
 * KONFIGURASI API & CONSTANTS
 */
const BASE_URL = 'https://api.mangadex.org';
const COVER_BASE_URL = 'https://uploads.mangadex.org/covers';
const ITEMS_PER_PAGE = 24;

// --- DATA CADANGAN (MOCK DATA) ---
const MOCK_MANGA_LIST = [
  { id: 'mock-1', title: 'The Cat Return', description: 'Haru menyelamatkan seekor kucing yang ternyata adalah pangeran.', cover: 'https://upload.wikimedia.org/wikipedia/en/8/8e/Cat_Returns.jpg', status: 'completed', year: 2002 },
  { id: 'mock-2', title: 'Natsume Yuujinchou', description: 'Natsume dapat melihat roh dan ditemani oleh Nyanko-sensei.', cover: 'https://upload.wikimedia.org/wikipedia/en/8/85/Natsume_Yuujinchou_Volume_1.jpg', status: 'ongoing', year: 2005 },
  { id: 'mock-3', title: 'Chi\'s Sweet Home', description: 'Kisah kehidupan sehari-hari anak kucing lucu bernama Chi.', cover: 'https://upload.wikimedia.org/wikipedia/en/a/a4/Chi%27s_Sweet_Home_volume_1_cover.jpg', status: 'completed', year: 2004 },
  { id: 'mock-4', title: 'Solo Leveling', description: 'Sung Jin-Woo bangkit menjadi pemburu terkuat.', cover: 'https://upload.wikimedia.org/wikipedia/en/9/9d/Solo_Leveling_Webtoon_Vol_1.jpg', status: 'completed', year: 2018 },
  { id: 'mock-5', title: 'Doraemon', description: 'Robot kucing dari masa depan.', cover: 'https://upload.wikimedia.org/wikipedia/en/c/c8/Doraemon_volume_1_cover.jpg', status: 'ongoing', year: 1969 }
];

const MOCK_CHAPTERS = Array.from({ length: 10 }, (_, i) => ({
  id: `mock-ch-${i + 1}`,
  chapNum: i + 1,
  title: `Chapter ${i + 1} Demo`,
  lang: 'id',
  group: 'CatKuy Scans',
  publishDate: '2024-01-01'
}));

const MOCK_PAGES = [
  'https://via.placeholder.com/800x1200/1a1a1a/ffffff?text=Gambar+Gagal+Dimuat+1',
  'https://via.placeholder.com/800x1200/1a1a1a/ffffff?text=Gambar+Gagal+Dimuat+2',
  'https://via.placeholder.com/800x1200/1a1a1a/ffffff?text=Gambar+Gagal+Dimuat+3',
];

// --- KOMPONEN IKLAN (ADSTERRA & PARTNERS) ---
const AdSpace = ({ type, size }) => {
  const adContainerRef = useRef(null);

  useEffect(() => {
    if (!adContainerRef.current) return;
    
    // Bersihkan container sebelum render ulang
    adContainerRef.current.innerHTML = ''; 

    if (size === 'banner') {
        // --- 3. LEADERBOARD 728x90 ---
        const configScript = document.createElement('script');
        configScript.type = 'text/javascript';
        configScript.innerHTML = `
            atOptions = {
                'key' : '7dfb903a393b40b7cb12945765eabcce',
                'format' : 'iframe',
                'height' : 90,
                'width' : 728,
                'params' : {}
            };
        `;
        const script = document.createElement('script');
        script.type = 'text/javascript';
        script.src = '//www.highperformanceformat.com/7dfb903a393b40b7cb12945765eabcce/invoke.js';
        
        adContainerRef.current.appendChild(configScript);
        adContainerRef.current.appendChild(script);

    } else if (type === 'native') {
        // --- 2. NATIVE BANNER ---
        // Membuat div container spesifik yang diminta script
        const nativeContainer = document.createElement('div');
        nativeContainer.id = "container-b552a99866fc5bc73b733a6aa6fc8ded";
        adContainerRef.current.appendChild(nativeContainer);

        const script = document.createElement('script');
        script.async = true;
        script.setAttribute('data-cfasync', 'false');
        script.src = '//pl28389449.effectivegatecpm.com/b552a99866fc5bc73b733a6aa6fc8ded/invoke.js';
        
        adContainerRef.current.appendChild(script);
    }
  }, [type, size]);

  return (
    <div 
      ref={adContainerRef} 
      className={`my-6 w-full flex justify-center items-center bg-[#161616] border-2 border-dashed border-[#333] rounded-2xl overflow-hidden relative group hover:border-yellow-500/30 transition-colors ${size === 'banner' ? 'h-28' : 'min-h-[250px] h-auto'}`}
    >
      {/* Placeholder Visual jika iklan belum muncul */}
      <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30 group-hover:opacity-50 pointer-events-none -z-10">
          <Zap size={32} className="mb-2 text-yellow-500 animate-pulse" />
          <p className="text-gray-500 text-xs text-center px-4 font-mono">
              Memuat Iklan...
          </p>
      </div>
    </div>
  );
};

const Pagination = ({ currentPage, onPageChange }) => {
    const getPageNumbers = () => {
        let pages = [];
        const maxVisible = 5;
        let start = Math.max(1, currentPage - 2);
        let end = start + maxVisible - 1;
        if (start > 1) pages.push(1);
        if (start > 2) pages.push('...');
        for (let i = start; i <= end; i++) pages.push(i);
        return pages;
    };

    return (
        <div className="flex justify-center items-center gap-2 mt-12 mb-8">
            <button onClick={() => onPageChange(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-2 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-yellow-500/50 disabled:opacity-50 transition"><ChevronLeft size={20} /></button>
            {getPageNumbers().map((p, idx) => (
                <button key={idx} onClick={() => typeof p === 'number' && onPageChange(p)} className={`min-w-[40px] h-10 rounded-lg font-bold transition ${p === currentPage ? 'bg-yellow-500 text-black shadow-lg' : 'bg-[#18181b] border border-[#27272a] hover:border-yellow-500/50'}`} disabled={typeof p !== 'number'}>{p}</button>
            ))}
            <button onClick={() => onPageChange(currentPage + 1)} className="p-2 rounded-lg bg-[#18181b] border border-[#27272a] hover:border-yellow-500/50 transition"><ChevronRight size={20} /></button>
        </div>
    );
};

// --- KOMPONEN GAMBAR SUPER PINTAR (5 LAYER PROXY) ---
const ProxyImage = ({ src, alt }) => {
    const strategies = [
        (url) => `https://wsrv.nl/?url=${encodeURIComponent(url)}&output=webp&q=80&n=${Math.random()}`, 
        (url) => `https://images1-focus-opensocial.googleusercontent.com/gadgets/proxy?container=focus&refresh=2592000&url=${encodeURIComponent(url)}`,
        (url) => `https://i0.wp.com/${url.replace(/^https?:\/\//, '')}`,
        (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
        (url) => url 
    ];

    const [currentStrategyIndex, setCurrentStrategyIndex] = useState(0);
    const [imgSrc, setImgSrc] = useState(strategies[0](src));
    const [hasError, setHasError] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        setCurrentStrategyIndex(0);
        setImgSrc(strategies[0](src));
        setHasError(false);
        setRetryCount(0);
    }, [src]);

    const handleError = () => {
        const nextIndex = currentStrategyIndex + 1;
        if (nextIndex < strategies.length) {
            setCurrentStrategyIndex(nextIndex);
            setImgSrc(strategies[nextIndex](src));
        } else {
            setHasError(true);
        }
    };

    const handleRetry = () => {
        setHasError(false);
        setCurrentStrategyIndex(0);
        setRetryCount(prev => prev + 1);
        setImgSrc(`https://wsrv.nl/?url=${encodeURIComponent(src)}&t=${Date.now()}`);
    };

    if (hasError) {
        return (
            <div className="w-full py-32 bg-[#1a1a1a] flex flex-col items-center justify-center text-gray-500 border border-[#333] rounded-lg my-2">
                <ImageOff size={48} className="mb-4 opacity-50" />
                <p className="text-sm font-medium mb-4 text-center px-4">
                    Gambar tidak dapat dimuat (Blokir ISP).
                </p>
                <div className="flex gap-3">
                    <button onClick={handleRetry} className="px-5 py-2 bg-[#333] hover:bg-[#444] rounded-full text-xs font-bold transition flex items-center gap-2">
                        <RefreshCw size={14} /> Reload
                    </button>
                    <a href={src} target="_blank" rel="noreferrer" className="px-5 py-2 bg-yellow-600 hover:bg-yellow-500 text-black rounded-full text-xs font-bold transition flex items-center gap-2">
                        <ExternalLink size={14} /> Buka Link
                    </a>
                </div>
            </div>
        );
    }

    return (
        <img 
            src={imgSrc} 
            alt={alt} 
            className="w-full h-auto block min-h-[200px] bg-[#111]" 
            loading="lazy" 
            referrerPolicy="no-referrer"
            onError={handleError}
        />
    );
};

export default function App() {
  // --- STATE ---
  const [view, setView] = useState('home'); 
  const [mangaList, setMangaList] = useState([]);
  const [selectedManga, setSelectedManga] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [currentChapter, setCurrentChapter] = useState(null);
  const [pages, setPages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usingMockData, setUsingMockData] = useState(false);

  // Features
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedType, setSelectedType] = useState('all'); 
  const [bookmarks, setBookmarks] = useState([]); 
  const [history, setHistory] = useState({}); 

  // --- INTEGRASI GLOBAL (GOOGLE, IKLAN, DLL) ---
  useEffect(() => {
      // Load LocalStorage
      const savedBookmarks = JSON.parse(localStorage.getItem('catkuy_bookmarks') || '[]');
      const savedHistory = JSON.parse(localStorage.getItem('catkuy_history') || '{}');
      setBookmarks(savedBookmarks);
      setHistory(savedHistory);

      // --- 0. GOOGLE SITE VERIFICATION ---
      // Menyuntikkan meta tag ke dalam <head>
      const meta = document.createElement('meta');
      meta.name = "google-site-verification";
      meta.content = "CpmEco7qhJ4DQwH-O9SCVn9OeVq20wAThf9DU4L-zRk";
      document.head.appendChild(meta);

      // --- 1. PASANG SOCIAL BAR ---
      const socialBarScript = document.createElement('script');
      socialBarScript.src = '//pl28389447.effectivegatecpm.com/5d/77/12/5d771284761234a25dbe5a311f6ed0a9.js';
      socialBarScript.async = true;
      document.body.appendChild(socialBarScript);

      // --- 4. PASANG POPUNDER ---
      const popunderScript = document.createElement('script');
      popunderScript.src = '//pl28388818.effectivegatecpm.com/14/6c/42/146c427c6088beb9f9645f841587fca6.js';
      popunderScript.async = true;
      document.body.appendChild(popunderScript);

      // Cleanup
      return () => {
          if(document.body.contains(socialBarScript)) document.body.removeChild(socialBarScript);
          if(document.body.contains(popunderScript)) document.body.removeChild(popunderScript);
          // Opsional: Hapus meta tag saat unmount jika perlu, tapi untuk verifikasi biarkan saja
          if(document.head.contains(meta)) document.head.removeChild(meta);
      };
  }, []);

  // --- API HELPER (Fetch Data) ---
  const fetchWithFallback = async (url) => {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
      throw new Error('Direct fetch failed');
    } catch (directErr) {
      try {
        const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
        const resProxy = await fetch(proxyUrl);
        if (!resProxy.ok) throw new Error('Proxy 2 failed');
        const data = await resProxy.json();
        return JSON.parse(data.contents); 
      } catch (proxyErr1) {
         try {
            const proxyUrl2 = `https://corsproxy.io/?${encodeURIComponent(url)}`;
            const resProxy2 = await fetch(proxyUrl2);
            if (!resProxy2.ok) throw new Error('Proxy 1 failed');
            return await resProxy2.json();
         } catch (proxyErr2) {
            return null;
         }
      }
    }
  };

  const getCoverFileName = (relationships) => {
    const coverRel = relationships.find(rel => rel.type === 'cover_art');
    return coverRel?.attributes?.fileName || '';
  };

  const getTitle = (attributes) => {
    return attributes.title.en || attributes.title.ja || attributes.title['ja-ro'] || Object.values(attributes.title)[0] || 'Untitled';
  };

  // --- ACTIONS ---

  // 1. Fetch Manga
  const fetchManga = useCallback(async (isSearch = false, query = '', page = 1, type = 'all', showBookmarks = false) => {
    setLoading(true);
    setError(null);
    setUsingMockData(false);

    if (showBookmarks) {
        if (bookmarks.length === 0) {
            setMangaList([]);
            setLoading(false);
            return;
        }
        try {
            const idsQuery = bookmarks.map(id => `ids[]=${id}`).join('&');
            let url = `${BASE_URL}/manga?limit=100&${idsQuery}&includes[]=cover_art`;
            const data = await fetchWithFallback(url);
            if (data && data.result === 'ok') {
                const processedData = data.data.map(item => ({
                    id: item.id,
                    title: getTitle(item.attributes),
                    description: item.attributes.description?.en || 'Deskripsi belum tersedia.',
                    cover: item.relationships ? `${COVER_BASE_URL}/${item.id}/${getCoverFileName(item.relationships)}.256.jpg` : null,
                    status: item.attributes.status,
                    year: item.attributes.year,
                    type: item.attributes.originalLanguage === 'ja' ? 'Manga' : item.attributes.originalLanguage === 'ko' ? 'Manhwa' : 'Manhua'
                }));
                setMangaList(processedData);
            }
        } catch (e) { setError("Gagal memuat bookmark."); }
        setLoading(false);
        return;
    }

    try {
      const offset = (page - 1) * ITEMS_PER_PAGE;
      let url = `${BASE_URL}/manga?limit=${ITEMS_PER_PAGE}&offset=${offset}&includes[]=cover_art&contentRating[]=safe&contentRating[]=suggestive`;
      if (type !== 'all') {
          const langMap = { 'manga': 'ja', 'manhwa': 'ko', 'manhua': 'zh' };
          url += `&originalLanguage[]=${langMap[type]}`;
      }
      if (isSearch && query) {
        url += `&title=${encodeURIComponent(query)}`;
      } else {
        url += `&order[followedCount]=desc`;
      }

      const data = await fetchWithFallback(url);

      if (data && data.result === 'ok') {
        const processedData = data.data.map(item => ({
          id: item.id,
          title: getTitle(item.attributes),
          description: item.attributes.description?.en || 'Deskripsi belum tersedia.',
          cover: item.relationships ? `${COVER_BASE_URL}/${item.id}/${getCoverFileName(item.relationships)}.256.jpg` : null,
          status: item.attributes.status,
          year: item.attributes.year,
          type: item.attributes.originalLanguage === 'ja' ? 'Manga' : item.attributes.originalLanguage === 'ko' ? 'Manhwa' : 'Manhua'
        }));
        setMangaList(processedData);
      } else {
        throw new Error('API Unreachable');
      }
    } catch (err) {
      setUsingMockData(true);
      if (isSearch) setMangaList(MOCK_MANGA_LIST.filter(m => m.title.toLowerCase().includes(query.toLowerCase())));
      else setMangaList(MOCK_MANGA_LIST);
      setError("Koneksi internet bermasalah. Kucing membawakan data demo.");
    } finally {
      setLoading(false);
    }
  }, [bookmarks]);

  // 2. Fetch Chapters
  const fetchChapters = async (mangaId) => {
    setLoading(true);
    if (mangaId.startsWith('mock-')) {
        setTimeout(() => { setChapters(MOCK_CHAPTERS); setLoading(false); }, 500);
        return;
    }

    try {
        let allChapters = [];
        let offset = 0;
        const limit = 500; 
        let hasMore = true;

        while (hasMore) {
            const url = `${BASE_URL}/manga/${mangaId}/feed?translatedLanguage[]=id&translatedLanguage[]=en&order[chapter]=asc&limit=${limit}&offset=${offset}&includes[]=scanlation_group&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica`;
            const data = await fetchWithFallback(url);

            if (data && data.result === 'ok' && Array.isArray(data.data)) {
                allChapters = [...allChapters, ...data.data];
                if (data.data.length < limit) hasMore = false;
                else offset += limit;
            } else {
                hasMore = false;
            }
            if (offset > 5000) hasMore = false; 
        }

        if (allChapters.length > 0) {
            const chaptersMap = new Map();
            allChapters.forEach(ch => {
                const numStr = ch.attributes.chapter;
                const pages = ch.attributes.pages;
                if (!numStr || pages === 0) return;
                const num = parseFloat(numStr); 
                const lang = ch.attributes.translatedLanguage;
                const existing = chaptersMap.get(num);
                if (!existing) {
                    chaptersMap.set(num, {
                        id: ch.id, chapNum: numStr, chapVal: num, title: ch.attributes.title, lang: lang,
                        group: ch.relationships.find(r => r.type === 'scanlation_group')?.attributes?.name || 'Unknown',
                        publishDate: new Date(ch.attributes.publishAt).toLocaleDateString()
                    });
                } else if (lang === 'id' && existing.lang !== 'id') {
                     chaptersMap.set(num, {
                        id: ch.id, chapNum: numStr, chapVal: num, title: ch.attributes.title, lang: lang,
                        group: ch.relationships.find(r => r.type === 'scanlation_group')?.attributes?.name || 'Unknown',
                        publishDate: new Date(ch.attributes.publishAt).toLocaleDateString()
                    });
                }
            });
            const sortedChapters = Array.from(chaptersMap.values()).sort((a, b) => a.chapVal - b.chapVal);
            setChapters(sortedChapters);
        } else {
            setChapters(MOCK_CHAPTERS);
        }
    } catch (err) {
        setChapters(MOCK_CHAPTERS);
    } finally {
        setLoading(false);
    }
  };

  // 3. Fetch Pages
  const fetchPages = async (chapterId) => {
    setLoading(true);
    setError(null);
    setPages([]);
    
    if (chapterId.startsWith('mock-')) {
        setTimeout(() => { setPages(MOCK_PAGES); setLoading(false); }, 500);
        return;
    }

    try {
      const url = `${BASE_URL}/at-home/server/${chapterId}`;
      const data = await fetchWithFallback(url);
      if (data && data.result === 'ok') {
        const baseUrl = data.baseUrl;
        const hash = data.chapter.hash;
        const type = 'data'; 
        const files = data.chapter[type];
        const originalUrls = files.map(file => `${baseUrl}/${type}/${hash}/${file}`);
        setPages(originalUrls);
      } else { throw new Error("Failed"); }
    } catch (err) {
      setPages(MOCK_PAGES);
      setError("Gagal memuat metadata gambar.");
    } finally { setLoading(false); }
  };

  // --- HANDLERS ---
  const handleSearch = (e) => { e.preventDefault(); if (!searchQuery.trim()) return; setView('search'); setCurrentPage(1); fetchManga(true, searchQuery, 1, 'all'); };
  const handleFilterChange = (type) => { setSelectedType(type); setCurrentPage(1); setView('home'); setSearchQuery(''); };
  const handlePageChange = (page) => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const toggleBookmark = (mangaId) => {
      let newBookmarks = bookmarks.includes(mangaId) ? bookmarks.filter(id => id !== mangaId) : [...bookmarks, mangaId];
      setBookmarks(newBookmarks); localStorage.setItem('catkuy_bookmarks', JSON.stringify(newBookmarks));
  };
  const saveHistory = (mangaId, chapter) => {
      const newHistory = { ...history, [mangaId]: { chapterId: chapter.id, chapNum: chapter.chapNum, timestamp: new Date().toISOString() } };
      setHistory(newHistory); localStorage.setItem('catkuy_history', JSON.stringify(newHistory));
  };
  const handleOpenDetail = (manga) => { setSelectedManga(manga); setChapters([]); setView('detail'); fetchChapters(manga.id); };
  const handleOpenReader = (chapter) => { setCurrentChapter(chapter); setView('read'); fetchPages(chapter.id); if (selectedManga) saveHistory(selectedManga.id, chapter); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const continueReading = () => { if (selectedManga && history[selectedManga.id]) { const savedChap = history[selectedManga.id]; const chapObj = chapters.find(c => c.id === savedChap.chapterId) || { id: savedChap.chapterId, chapNum: savedChap.chapNum, title: "Lanjut Baca..." }; handleOpenReader(chapObj); } };
  const handleNextChapter = () => { if (!currentChapter || chapters.length === 0) return; const currentIndex = chapters.findIndex(c => c.id === currentChapter.id); if (currentIndex !== -1 && currentIndex < chapters.length - 1) handleOpenReader(chapters[currentIndex + 1]); };
  const handlePrevChapter = () => { if (!currentChapter || chapters.length === 0) return; const currentIndex = chapters.findIndex(c => c.id === currentChapter.id); if (currentIndex > 0) handleOpenReader(chapters[currentIndex - 1]); };

  useEffect(() => { if (selectedType === 'saved') fetchManga(false, '', 1, 'all', true); else fetchManga(false, '', currentPage, selectedType, false); }, [fetchManga, currentPage, selectedType]);

  const hasNext = currentChapter && chapters.findIndex(c => c.id === currentChapter.id) < chapters.length - 1;
  const hasPrev = currentChapter && chapters.findIndex(c => c.id === currentChapter.id) > 0;

  return (
    <div className="cat-theme min-h-screen bg-[#09090b] text-[#e4e4e7] font-sans selection:bg-yellow-500/30 selection:text-yellow-200 pb-10 cursor-none-custom">
      <style>{`
        .cat-theme { cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="%23fbbf24" stroke="%23000" stroke-width="1.5"><path d="M12 2a3 3 0 0 0-3 3v.5a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 8a3 3 0 1 0-6 0v1.5a3 3 0 0 0 6 0V8z"/><path d="M5 8a3 3 0 1 0 6 0v1.5a3 3 0 0 0-6 0V8z"/><path d="M12 14c-4.418 0-8 3.582-8 8h16c0-4.418-3.582-8-8-8z"/></svg>') 16 16, auto; }
        button, a, .cursor-pointer { cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="%23fbbf24" stroke="%23fff" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v.5a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 8a3 3 0 1 0-6 0v1.5a3 3 0 0 0 6 0V8z"/><path d="M5 8a3 3 0 1 0 6 0v1.5a3 3 0 0 0-6 0V8z"/><path d="M12 14c-4.418 0-8 3.582-8 8h16c0-4.418-3.582-8-8-8z"/></svg>') 16 16, pointer; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #18181b; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #fbbf24; }
        .animate-fade-in { animation: fadeIn 0.5s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-[#09090b]/90 backdrop-blur-md border-b border-[#27272a] shadow-lg shadow-black/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { setView('home'); setSearchQuery(''); setSelectedType('all'); setCurrentPage(1); }}>
            <div className="bg-yellow-500 text-black p-1.5 rounded-lg group-hover:rotate-12 transition-transform duration-300 shadow-lg shadow-yellow-500/20"><Cat size={24} strokeWidth={2.5} /></div>
            <span className="text-2xl font-black tracking-tight text-white font-serif">Cat<span className="text-yellow-500">Kuy</span></span>
          </div>
          <form onSubmit={handleSearch} className="hidden md:flex relative w-1/3 group transition-all duration-300 focus-within:w-1/2">
            <input type="text" placeholder="Cari komik (meow)..." className="w-full bg-[#18181b] text-gray-200 pl-5 pr-10 py-2.5 rounded-full border border-[#27272a] focus:border-yellow-500 focus:outline-none transition-all placeholder:text-gray-600 text-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            <button type="submit" className="absolute right-3 top-2.5 text-gray-500 group-hover:text-yellow-500 transition"><Search className="w-5 h-5" /></button>
          </form>
          <div className="md:hidden text-gray-300"><Menu /></div>
        </div>
      </nav>

      <main className="container mx-auto px-4 max-w-6xl mt-8">
        {/* IKLAN BANNER ATAS (LEADERBOARD) */}
        <AdSpace network="Adsterra" type="banner" size="banner" />
        
        {error && <div className="bg-red-900/20 border border-red-900/50 text-red-400 p-4 rounded-xl flex items-center justify-center gap-3 mb-8 text-sm animate-fade-in shadow-lg shadow-red-900/10"><AlertCircle size={20} /> <span className="font-medium">{error}</span></div>}

        {(view === 'home' || view === 'search') && (
          <div className="animate-fade-in">
            {/* Header + Filter Tabs */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 overflow-x-auto">
              <h2 className="text-3xl font-bold text-white flex items-center gap-3 font-serif whitespace-nowrap">
                {view === 'home' ? (<> <PawPrint className="text-yellow-500 rotate-12" /> {selectedType === 'saved' ? 'Koleksi Tersimpan' : (usingMockData ? 'Koleksi Demo' : 'Populer')} </>) : (<> <Search className="text-yellow-500" /> Hasil: "{searchQuery}" </>)}
              </h2>
              
              {view === 'home' && !usingMockData && (
                  <div className="flex bg-[#18181b] p-1 rounded-xl border border-[#27272a] shrink-0">
                      {['all', 'manga', 'manhwa', 'manhua', 'saved'].map((type) => (
                          <button key={type} onClick={() => handleFilterChange(type)} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${selectedType === type ? 'bg-yellow-500 text-black shadow-md' : 'text-gray-400 hover:text-white'}`}>
                            {type === 'saved' && <Heart size={14} className={selectedType === 'saved' ? 'fill-black' : ''} />}
                            {type === 'all' ? 'Semua' : type === 'saved' ? 'Tersimpan' : type.charAt(0).toUpperCase() + type.slice(1)}
                          </button>
                      ))}
                  </div>
              )}
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 text-yellow-600">
                    <Cat size={64} className="animate-bounce mb-4" /><p className="text-sm font-serif tracking-widest uppercase">Sedang Mencari Ikan...</p>
                </div>
            ) : (
              <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-5 gap-y-10">
                    {mangaList.length > 0 ? mangaList.map((manga) => (
                      <div key={manga.id} className="group cursor-pointer flex flex-col gap-2" onClick={() => handleOpenDetail(manga)}>
                        <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-black shadow-lg border border-[#27272a] group-hover:border-yellow-500/50 transition-colors">
                          <img src={manga.cover || 'https://via.placeholder.com/300x450?text=No+Image'} alt={manga.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                            <span className="w-full text-center text-xs font-bold text-black bg-yellow-500 px-3 py-2 rounded-lg shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform">BACA</span>
                          </div>
                          {history[manga.id] && (
                             <div className="absolute top-2 left-2 text-[10px] font-bold px-2 py-1 rounded-md bg-yellow-600 text-white shadow-lg flex items-center gap-1">
                                 <History size={10} /> Ch. {history[manga.id].chapNum}
                             </div>
                          )}
                          <div className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-1 rounded-md bg-black/80 backdrop-blur-md border border-white/10 uppercase ${manga.type === 'Manhwa' ? 'text-purple-400' : manga.type === 'Manhua' ? 'text-red-400' : 'text-yellow-500'}`}>{manga.type || 'Manga'}</div>
                        </div>
                        <h3 className="text-gray-200 font-bold text-sm line-clamp-2 leading-tight group-hover:text-yellow-500 transition-colors font-serif">{manga.title}</h3>
                      </div>
                    )) : (
                        <div className="col-span-full flex flex-col items-center py-20 text-gray-500">
                            <Cat size={48} className="mb-2 text-gray-700"/><p>Maaf meow, komik tidak ditemukan.</p>
                            {selectedType === 'saved' && <p className="text-xs mt-2">Klik tombol Love di halaman detail komik untuk menyimpannya.</p>}
                        </div>
                    )}
                  </div>
                  {!usingMockData && view === 'home' && selectedType !== 'saved' && (
                      <Pagination currentPage={currentPage} onPageChange={handlePageChange} />
                  )}
              </>
            )}
            
            {/* IKLAN NATIVE BANNER DI BAGIAN BAWAH HOME */}
            {!loading && <AdSpace type="native" size="rect" />}
          </div>
        )}

        {view === 'detail' && selectedManga && (
          <div className="animate-fade-in">
            <button onClick={() => { setView('home'); }} className="flex items-center gap-2 text-gray-400 hover:text-yellow-500 mb-6 transition group"><ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Kembali</button>
            <div className="bg-[#121212] rounded-2xl overflow-hidden border border-[#27272a] shadow-2xl relative">
              <div className="md:flex relative z-10">
                 <div className="absolute inset-0 opacity-10 blur-3xl bg-cover bg-center z-0 pointer-events-none grayscale" style={{ backgroundImage: `url(${selectedManga.cover})` }}></div>
                 <div className="relative z-10 md:w-1/4 p-6 md:p-8 flex justify-center md:block"><img src={selectedManga.cover} alt={selectedManga.title} className="w-56 md:w-full rounded-lg shadow-2xl border-2 border-[#27272a]" /></div>
                 <div className="relative z-10 md:w-3/4 p-6 md:p-8 md:pl-0 flex flex-col items-start">
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-3 font-serif leading-tight">{selectedManga.title}</h1>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-400 mb-6">
                        <span className="bg-[#27272a] text-yellow-500 font-bold px-3 py-1 rounded-full border border-yellow-500/20">{selectedManga.year || '?'}</span>
                        <span className="bg-[#27272a] px-3 py-1 rounded-full uppercase tracking-wide">{selectedManga.status || 'Unknown'}</span>
                        <span className={`px-3 py-1 rounded-full uppercase tracking-wide border border-white/5 font-bold ${selectedManga.type === 'Manhwa' ? 'bg-purple-900/30 text-purple-400' : 'bg-yellow-900/30 text-yellow-400'}`}>{selectedManga.type || 'Manga'}</span>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-4 mb-6">
                        <button onClick={() => toggleBookmark(selectedManga.id)} className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold transition-all border ${bookmarks.includes(selectedManga.id) ? 'bg-red-600 border-red-600 text-white shadow-lg shadow-red-900/40' : 'bg-[#18181b] border-[#333] hover:border-red-500 text-gray-300 hover:text-red-500'}`}>
                           <Heart size={20} className={bookmarks.includes(selectedManga.id) ? 'fill-white' : ''} /> {bookmarks.includes(selectedManga.id) ? 'Tersimpan' : 'Simpan'}
                        </button>
                        {history[selectedManga.id] && (
                             <button onClick={continueReading} className="flex items-center gap-2 px-6 py-2.5 rounded-full font-bold bg-yellow-500 text-black border border-yellow-500 hover:bg-yellow-400 transition-all shadow-lg shadow-yellow-500/20">
                                <PlayCircle size={20} className="fill-black text-yellow-500" /> Lanjut Ch. {history[selectedManga.id].chapNum}
                             </button>
                        )}
                    </div>

                    <p className="text-gray-300 text-sm leading-relaxed mb-8 line-clamp-6 md:line-clamp-none font-light">{selectedManga.description}</p>
                    {/* IKLAN BANNER LEADERBOARD DI DETAIL */}
                    <AdSpace network="Adsterra" type="banner" size="banner" />
                 </div>
              </div>
              <div className="border-t border-[#27272a] bg-[#0c0c0e]">
                <div className="p-4 border-b border-[#27272a] flex justify-between items-center sticky top-0 bg-[#0c0c0e]/95 backdrop-blur z-20">
                   <h3 className="font-bold text-xl text-white flex items-center gap-2 font-serif"><BookOpen size={20} className="text-yellow-500"/> Chapter List</h3>
                   <div className="flex items-center gap-3">
                       <span className="text-xs text-gray-500 flex items-center gap-1"><SortAsc size={12}/> Urut: Lama ke Baru</span>
                       <span className="text-xs font-bold text-black bg-yellow-500 px-2 py-1 rounded-md">{chapters.length} Eps</span>
                   </div>
                </div>
                <div className="max-h-[500px] overflow-y-auto custom-scrollbar p-3">
                   {loading ? <div className="text-center py-10 text-yellow-600 animate-pulse">Menyiapkan Chapter (Mungkin Memakan Waktu)...</div> : (
                     chapters.length > 0 ? (
                       <div className="grid gap-2">{chapters.map(ch => (
                           <button key={ch.id} onClick={() => handleOpenReader(ch)} className={`flex items-center justify-between p-4 rounded-xl transition-all group text-left border ${history[selectedManga.id]?.chapterId === ch.id ? 'bg-yellow-900/20 border-yellow-500/50' : 'bg-[#18181b] border-[#27272a] hover:bg-[#27272a] hover:border-yellow-500/50'}`}>
                              <div className="flex flex-col gap-1">
                                  <span className={`font-bold transition-colors ${history[selectedManga.id]?.chapterId === ch.id ? 'text-yellow-500' : 'text-gray-200 group-hover:text-yellow-500'}`}>Chapter {ch.chapNum} {history[selectedManga.id]?.chapterId === ch.id && '(Terakhir Dibaca)'}</span>
                                  <span className="text-xs text-gray-500 flex items-center gap-2"><Globe size={12} /> {ch.lang === 'id' ? 'Indonesia' : 'English'} <span className="text-gray-700">•</span> {ch.group}</span>
                              </div>
                              <div className="text-xs text-gray-600 font-mono">{ch.publishDate}</div>
                           </button>
                         ))}</div>
                     ) : <div className="text-center py-10 text-gray-500 italic">
                         <Cat size={40} className="mx-auto mb-2 opacity-50"/>
                         <p>Belum ada chapter Bahasa Indonesia/Inggris meow.</p>
                     </div>
                   )}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'read' && currentChapter && (
          <div className="flex flex-col items-center min-h-screen">
             <div className="fixed top-0 left-0 w-full bg-[#09090b]/95 backdrop-blur border-b border-[#27272a] z-50 px-4 py-3 flex items-center justify-between shadow-2xl">
                <button onClick={() => setView('detail')} className="flex items-center gap-2 text-sm font-bold text-gray-300 hover:text-yellow-500 transition"><ArrowLeft size={18} /> <span className="hidden sm:inline">Info</span></button>
                <div className="text-center"><p className="text-[10px] text-gray-500 uppercase tracking-widest truncate max-w-[150px]">{selectedManga?.title}</p><p className="font-bold text-white text-sm">Chapter {currentChapter.chapNum}</p></div><div className="w-[60px]"></div> 
             </div>
             <div className="mt-20 w-full max-w-4xl px-0 md:px-4">
                {loading ? <div className="flex justify-center py-20 text-yellow-500"><PawPrint className="animate-bounce" /></div> : (
                  <div className="flex flex-col gap-0 bg-black min-h-screen shadow-2xl md:rounded-xl overflow-hidden border-x border-[#27272a]">
                    {pages.map((url, idx) => (
                      <React.Fragment key={idx}>
                        <ProxyImage src={url} alt={`Page ${idx + 1}`} />
                      </React.Fragment>
                    ))}
                    {pages.length > 0 && (
                        <div className="p-8 md:p-12 text-center bg-[#0c0c0e] text-gray-400 border-t border-[#27272a]">
                            <Cat size={40} className="mx-auto mb-4 text-gray-700" />
                            <p className="mb-6 font-serif text-lg">Selesai Membaca Chapter {currentChapter.chapNum}</p>
                            
                            <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
                                <button onClick={handlePrevChapter} disabled={!hasPrev} className="w-full md:w-auto px-6 py-3 rounded-full font-bold border border-[#333] hover:border-yellow-500/50 hover:text-yellow-500 disabled:opacity-30 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"><ChevronLeft size={18}/> Prev</button>
                                <button onClick={() => setView('detail')} className="w-full md:w-auto px-6 py-3 bg-[#18181b] hover:bg-[#222] rounded-full font-bold transition flex items-center justify-center gap-2"><List size={18}/> List</button>
                                <button onClick={handleNextChapter} disabled={!hasNext} className="w-full md:w-auto px-8 py-3 bg-yellow-600 text-black font-bold rounded-full hover:bg-yellow-500 hover:scale-105 transition-all shadow-lg shadow-yellow-900/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed">Next <ChevronRight size={18}/></button>
                            </div>
                        </div>
                    )}
                  </div>
                )}
             </div>
          </div>
        )}
      </main>
      <footer className="mt-20 py-10 bg-[#050505] border-t border-[#18181b] text-center text-gray-600 text-xs font-serif"><div className="flex justify-center mb-4 text-yellow-900/50"><PawPrint size={24} /></div><p>Powered by MangaDex API. Images are property of their respective owners.</p><p className="mt-2 text-yellow-500/50">CatKuy Project &copy; 2025 • Made with Purr</p></footer>
    </div>
  );
}
