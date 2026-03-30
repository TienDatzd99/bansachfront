import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { bookApi, categoryApi } from '../services/api'
import Header from '../components/Header'
import { ChevronRight, ChevronLeft, Zap, Search, Eye, ShoppingCart } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

// ── Quick View Modal ──────────────────────────────────────
interface QuickViewProps { book: Book | null; onClose: () => void }
function QuickViewModal({ book, onClose }: QuickViewProps) {
  const [currentImgIdx, setCurrentImgIdx] = useState(0)
  const [qty, setQty] = useState(1)
  if (!book) return null

  const images = [
    book.image_url || `https://picsum.photos/seed/book${book.id}/400/500`,
    `https://picsum.photos/seed/book${book.id}2/400/500`,
    `https://picsum.photos/seed/book${book.id}3/400/500`,
    `https://picsum.photos/seed/book${book.id}4/400/500`,
  ]
  const mainImg = images[currentImgIdx]

  const handleAddToCart = () => {
    alert(`Đã thêm ${qty} cuốn "${book.title}" vào giỏ hàng!`)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content qv-modal-main" onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="qv-modal-header">
          <h4 className="qv-modal-title">Thông tin sản phẩm</h4>
          <button className="qv-modal-close" onClick={onClose}>×</button>
        </div>

        {/* Modal Body */}
        <div className="qv-modal-body">
          <div className="qv-container-fluid">
            <div className="qv-row">
              {/* Left: Images */}
              <div className="qv-col-left">
                <div className="qv-image-main">
                  <img src={mainImg} alt={book.title} />
                </div>
                <div className="qv-thumbnails-wrap">
                  {images.map((img, idx) => (
                    <div
                      key={idx}
                      className={`qv-thumb-item ${idx === currentImgIdx ? 'active' : ''}`}
                      onClick={() => setCurrentImgIdx(idx)}
                    >
                      <img src={img} alt={`thumb-${idx}`} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Info */}
              <div className="qv-col-right">
                <div className="qv-form-input">
                  <div className="qv-product-title">
                    <h1>Sách: {book.title}</h1>
                  </div>
                  <div className="qv-product-price">
                    <span className="qv-price-new">{formatPrice(book.price)}</span>
                    {book.mrp && book.mrp > book.price && (
                      <del className="qv-price-old">{formatPrice(book.mrp)}</del>
                    )}
                  </div>
                </div>

                <div className="qv-form-des">
                  <p>Tìm hiểu thêm về cuốn sách này. Được tuyển chọn kỹ lưỡng từ các nhà cung cấp uy tín. Cuốn sách cung cấp những kiến thức bổ ích và giúp bạn phát triển kỹ năng. Đây là sản phẩm bán chạy trên thị trường và được yêu thích bởi nhiều độc giả. Thông qua cuốn sách này, bạn sẽ nhận biết và có xu hướng học hỏi những điều hay lẽ phải. Ngoài ra, cuốn sách được trình bày rõ ràng giúp nâng cao khả năng hiểu biết.</p>
                </div>

                <div className="qv-form-vid">
                  <div className="qv-m-vendor">
                    <span>Nhà cung cấp: </span>NXB Phụ nữ Việt Nam
                  </div>
                  <div className="qv-m-sku">
                    <span>Mã sản phẩm: </span>BS{String(book.id).padStart(10, '0')}
                  </div>
                </div>

                <div className="qv-form-qty">
                  <label>Số lượng</label>
                  <input 
                    type="number" 
                    min="1" 
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                    max={book.stock_quantity || 100}
                  />
                </div>

                <div className="qv-form-actions">
                  <button className="qv-btn-addcart" onClick={handleAddToCart}>Thêm vào giỏ</button>
                  <div className="qv-readmore">
                    <span>hoặc </span>
                    <Link to={`/books/${book.id}`} className="qv-read-more" onClick={onClose}>Xem chi tiết</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Image Gallery Modal ───────────────────────────────────
interface ImageGalleryProps { book: Book | null; onClose: () => void }
function ImageGalleryModal({ book, onClose }: ImageGalleryProps) {
  const [currentIdx, setCurrentIdx] = useState(0)
  if (!book) return null
  
  const images = [
    book.image_url || `https://picsum.photos/seed/book${book.id}/600/750`,
    `https://picsum.photos/seed/book${book.id}2/600/750`,
    `https://picsum.photos/seed/book${book.id}3/600/750`,
    `https://picsum.photos/seed/book${book.id}4/600/750`,
  ]
  
  const handlePrev = () => setCurrentIdx(prev => (prev - 1 + images.length) % images.length)
  const handleNext = () => setCurrentIdx(prev => (prev + 1) % images.length)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
        {/* Modal Header */}
        <div className="modal-header">
          <h4 className="modal-title">Xem Hình Ảnh</h4>
          <button type="button" className="close" onClick={onClose} aria-label="Close">
            <span aria-hidden="true">×</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          <div className="container-fluid">
            <div className="row">
              {/* Left: Images */}
              <div className="col-lg-5 col-md-6">
                <div className="image-zoom" style={{ position: 'relative', marginBottom: '12px' }}>
                  <img 
                    className="p-product-image-feature" 
                    src={images[currentIdx]} 
                    alt={book.title}
                    style={{ width: '100%', height: 'auto', borderRadius: 'var(--radius-sm)' }}
                  />
                  {images.length > 1 && (
                    <>
                      <button 
                        className="gallery-arrow prev" 
                        onClick={handlePrev}
                        style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)' }}
                      >
                        <ChevronLeft size={28} />
                      </button>
                      <button 
                        className="gallery-arrow next" 
                        onClick={handleNext}
                        style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)' }}
                      >
                        <ChevronRight size={28} />
                      </button>
                    </>
                  )}
                </div>
                
                {/* Thumbnails */}
                <div className="p-sliderproduct" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {images.map((img, idx) => (
                    <div
                      key={idx}
                      className={`product-thumb ${idx === currentIdx ? 'active' : ''}`}
                      onClick={() => setCurrentIdx(idx)}
                      style={{
                        flex: '0 0 calc(25% - 6px)',
                        cursor: 'pointer',
                        border: idx === currentIdx ? '2px solid var(--primary)' : '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                      }}
                    >
                      <img src={img} alt={`thumb-${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Info */}
              <div className="col-lg-7 col-md-6">
                <div className="form-input">
                  <div className="product-title p-title">
                    <h1 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>Sách: {book.title}</h1>
                  </div>
                  <div className="product-price">
                    <span className="p-price" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--primary)', marginRight: '8px' }}>
                      {formatPrice(book.price)}
                    </span>
                    {book.mrp && book.mrp > book.price && (
                      <del style={{ fontSize: '14px', color: '#999' }}>{formatPrice(book.mrp)}</del>
                    )}
                  </div>
                </div>

                <div className="form-des" style={{ fontSize: '13px', lineHeight: 1.6, color: '#666', marginBottom: '12px', maxHeight: '200px', overflowY: 'auto' }}>
                  <p>Tìm hiểu thêm về cuốn sách này. Được tuyển chọn kỹ lưỡng từ các nhà cung cấp uy tín. Cuốn sách cung cấp những kiến thức bổ ích và giúp bạn phát triển kỹ năng. Đây là sản phẩm bán chạy trên thị trường và được yêu thích bởi nhiều độc giả.</p>
                </div>

                <div className="form-input vid" style={{ fontSize: '13px', color: '#666', marginBottom: '12px' }}>
                  <div className="m-vendor" style={{ marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600 }}>Nhà cung cấp: </span>NXB Phụ nữ Việt Nam
                  </div>
                  <div className="m-sku">
                    <span style={{ fontWeight: 600 }}>Mã sản phẩm: </span>BS{String(book.id).padStart(10, '0')}
                  </div>
                </div>

                <div className="form-input" style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>Số lượng</label>
                  <input 
                    type="number" 
                    min="1" 
                    value="1"
                    max={book.stock_quantity || 100}
                    style={{ width: '60px', padding: '6px 8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                  />
                </div>

                <div className="form-input" style={{ width: '100%' }}>
                  <button 
                    type="button" 
                    className="btn-addcart"
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '10px 16px',
                      background: 'var(--primary)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginBottom: '8px',
                    }}
                    onClick={() => alert('Đã thêm vào giỏ hàng!')}
                  >
                    Thêm vào giỏ
                  </button>
                  <div className="qv-readmore" style={{ textAlign: 'center', fontSize: '13px' }}>
                    <span>hoặc </span>
                    <Link 
                      to={`/books/${book.id}`} 
                      className="read-more p-url"
                      onClick={onClose}
                      style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Countdown Timer ──────────────────────────────────────
function useCountdown(targetHour = 23) {
  const [time, setTime] = useState({ h: 0, m: 0, s: 0 })
  useEffect(() => {
    const calc = () => {
      const now = new Date()
      const target = new Date(); target.setHours(targetHour, 59, 59, 999)
      let diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000))
      setTime({ h: Math.floor(diff / 3600), m: Math.floor((diff % 3600) / 60), s: diff % 60 })
    }
    calc(); const id = setInterval(calc, 1000)
    return () => clearInterval(id)
  }, [targetHour])
  return time
}

// ── Book Card ─────────────────────────────────────────────
interface Book { id: number; title: string; price: number; mrp?: number; discount_percent?: number; stock_quantity?: number; image_url?: string; luot_ban?: number }

function BookCard({ book, showProgress = false }: { book: Book; showProgress?: boolean }) {
  const [showActions, setShowActions] = useState(false)
  const [showGallery, setShowGallery] = useState(false)
  const img = book.image_url || `https://picsum.photos/seed/book${book.id}/200/267`
  const total = book.luot_ban ? book.luot_ban + 10 : 20
  const sold = book.luot_ban || Math.floor(Math.random() * 15 + 1)
  const pct = Math.min(100, Math.round((sold / total) * 100))

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    alert(`Đã thêm "${book.title}" vào giỏ hàng!`)
  }

  return (
    <>
      <Link to={`/books/${book.id}`} className="book-card" onMouseEnter={() => setShowActions(true)} onMouseLeave={() => setShowActions(false)}>
        <div className="book-card-img">
          <img src={img} alt={book.title} onError={e => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/book${book.id}/200/267` }} />
          {book.discount_percent && book.discount_percent > 0 && (
            <span className="book-card-badge sale">-{book.discount_percent}%</span>
          )}
          {/* Action Buttons */}
          <div className={`book-card-actions ${showActions ? 'active' : ''}`}>
            <button className="action-btn" title="Xem ảnh" onClick={(e) => { e.preventDefault(); setShowGallery(true); }}>
              <Search size={16} />
            </button>
            <button className="action-btn" title="Xem chi tiết" onClick={(e) => { e.preventDefault(); }}>
              <Eye size={16} />
            </button>
            <button className="action-btn" title="Thêm vào giỏ" onClick={handleAddToCart}>
              <ShoppingCart size={16} />
            </button>
          </div>
          {/* Next Arrow */}
          <div className="book-card-arrow">
            <ChevronRight size={20} />
          </div>
        </div>
        <div className="book-card-body">
          <div className="book-card-title">{book.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
            <span className="book-card-price-new">{formatPrice(book.price)}</span>
            {book.mrp && book.mrp > book.price && (
              <span className="book-card-price-old">{formatPrice(book.mrp)}</span>
            )}
          </div>
          {book.discount_percent && book.discount_percent > 0 && (
            <span className="book-card-discount-badge">-{book.discount_percent}%</span>
          )}
          {showProgress && (
            <>
              <div className="book-card-progress" style={{ marginTop: 8 }}>
                <div className="book-card-progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="book-card-progress-label">Đã bán {sold}</div>
            </>
          )}
        </div>
      </Link>
      {showGallery && <ImageGalleryModal book={book} onClose={() => setShowGallery(false)} />}
    </>
  )
}

// ── Hero Slider ───────────────────────────────────────────
const SLIDES = [
  { bg: 'linear-gradient(135deg,#C92127,#ff5f5f)', title: 'Khám Phá Kho Sách\nKhổng Lồ tại GoCart', sub: 'Hơn 10,000 đầu sách · Freeship từ 150k', cta: 'Mua ngay', ctaLink: '/books' },
  { bg: 'linear-gradient(135deg,#1a3c5e,#2980b9)', title: 'Flash Sale Mỗi Ngày\nGiảm Đến 50%', sub: 'Ưu đãi hấp dẫn chỉ trong hôm nay', cta: 'Xem Flash Sale', ctaLink: '/books' },
  { bg: 'linear-gradient(135deg,#16a085,#1abc9c)', title: 'Sách Ngoại Văn\nChính Hãng', sub: 'Hàng nhập khẩu, giá tốt nhất thị trường', cta: 'Khám phá', ctaLink: '/books' },
]

function HeroSlider() {
  const [cur, setCur] = useState(0)
  useEffect(() => { const id = setInterval(() => setCur(v => (v + 1) % SLIDES.length), 4000); return () => clearInterval(id) }, [])
  const slide = SLIDES[cur]
  return (
    <div className="hero-main" style={{ background: slide.bg, transition: 'background 0.5s ease' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', height: '100%', padding: '28px 40px', color: '#fff' }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'pre-line', marginBottom: 12, textShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>{slide.title}</h1>
        <p style={{ opacity: 0.9, marginBottom: 22, fontSize: 15 }}>{slide.sub}</p>
        <Link to={slide.ctaLink} className="btn" style={{ background: '#fff', color: 'var(--primary)', fontWeight: 800, fontSize: 15, padding: '10px 28px' }}>{slide.cta} →</Link>
      </div>
      {/* Dots */}
      <div style={{ position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => setCur(i)} style={{ width: i === cur ? 20 : 8, height: 8, borderRadius: 4, background: i === cur ? '#fff' : 'rgba(255,255,255,0.5)', border: 'none', transition: 'all 0.3s', cursor: 'pointer', padding: 0 }} />
        ))}
      </div>
      {/* Arrows */}
      <button onClick={() => setCur(v => (v - 1 + SLIDES.length) % SLIDES.length)} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.3)', border: 'none', color: '#fff', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ChevronLeft size={18} /></button>
      <button onClick={() => setCur(v => (v + 1) % SLIDES.length)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.3)', border: 'none', color: '#fff', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ChevronRight size={18} /></button>
    </div>
  )
}

// ── Section with scrollable book row ─────────────────────
function BookScrollSection({ title, books, Icon, accent = 'var(--primary)', showProgress = false }: { title: string; books: Book[]; Icon: React.ElementType; accent?: string; showProgress?: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null)
  const scroll = (d: number) => rowRef.current?.scrollBy({ left: d * 200, behavior: 'smooth' })
  return (
    <div className="section-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '2px solid ' + accent }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon size={18} color={accent} />
          <span style={{ fontWeight: 800, fontSize: 15, color: accent, textTransform: 'uppercase' }}>{title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => scroll(-1)} style={{ background: '#f5f5f5', border: '1px solid var(--border)', borderRadius: 4, padding: '4px 8px', cursor: 'pointer' }}><ChevronLeft size={16} /></button>
          <button onClick={() => scroll(1)} style={{ background: '#f5f5f5', border: '1px solid var(--border)', borderRadius: 4, padding: '4px 8px', cursor: 'pointer' }}><ChevronRight size={16} /></button>
          <Link to="/books" className="section-viewall">Xem tất cả <ChevronRight size={14} /></Link>
        </div>
      </div>
      <div ref={rowRef} className="scroll-row">
        {books.map(b => <BookCard key={b.id} book={b} showProgress={showProgress} />)}
        {books.length === 0 && [1,2,3,4,5].map(k => (
          <div key={k} style={{ flex: '0 0 188px', background: '#f5f5f5', borderRadius: 'var(--radius-sm)', height: 300, animation: 'pulse 1.5s ease infinite' }} />
        ))}
      </div>
    </div>
  )
}

// ── Category Icons Row ────────────────────────────────────
interface Category { id: number; name: string }

const CAT_ICONS: Record<string, string> = {
  'Văn học': '📚', 'Kinh tế': '💼', 'Kỹ năng': '🎯', 'Thiếu nhi': '🧸', 'Giáo khoa': '📐',
  'Ngoại văn': '🌏', 'Manga': '🎌', 'Tâm lý': '🧠', 'Lịch sử': '🏛️', 'Khoa học': '🔬',
}

// ── MAIN COMPONENT ────────────────────────────────────────
export default function HomePage() {
  const countdown = useCountdown(23)
  const pad = (n: number) => String(n).padStart(2, '0')

  const { data: books } = useQuery({ queryKey: ['books'], queryFn: () => bookApi.findAll().then(r => r.data) })
  const { data: categories } = useQuery({ queryKey: ['categories-public'], queryFn: () => categoryApi.findAll().then(r => r.data) })

  const allBooks: Book[] = Array.isArray(books) ? books : []
  const catList: Category[] = Array.isArray(categories) ? categories : []
  const saleBooks = allBooks.filter(b => b.discount_percent && b.discount_percent > 0).slice(0, 10)
  const newBooks = allBooks.slice(0, 10)
  const bestSellers = [...allBooks].sort((a, b) => (b.luot_ban || 0) - (a.luot_ban || 0)).slice(0, 10)

  return (
    <div className="home-root" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header />

      <div className="container" style={{ padding: '16px 15px 0' }}>
        {/* ── HERO ── */}
        <div className="hero-wrapper">
          <HeroSlider />
          <div className="hero-side">
            <div className="hero-side-banner" style={{ background: 'linear-gradient(135deg,#e67e22,#f39c12)' }}>
              <div style={{ padding: 20, color: '#fff', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.85, marginBottom: 4 }}>🎁 ƯU ĐÃI ĐẶC BIỆT</div>
                <div style={{ fontSize: 20, fontWeight: 900, lineHeight: 1.2, marginBottom: 8 }}>Freeship<br/>Toàn Quốc</div>
                <div style={{ fontSize: 12 }}>Đơn từ 150.000đ</div>
              </div>
            </div>
            <div className="hero-side-banner" style={{ background: 'linear-gradient(135deg,#8e44ad,#9b59b6)' }}>
              <div style={{ padding: 20, color: '#fff', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.85, marginBottom: 4 }}>🔥 ĐỔI TRẢ DỄ DÀNG</div>
                <div style={{ fontSize: 20, fontWeight: 900, lineHeight: 1.2, marginBottom: 8 }}>7 Ngày<br/>Đổi Trả</div>
                <div style={{ fontSize: 12 }}>Miễn phí đổi trả</div>
              </div>
            </div>
          </div>
        </div>

        {/* ── CATEGORY ICONS ── */}
        {catList.length > 0 && (
          <div className="category-icons-row">
            {catList.slice(0, 10).map(c => (
              <Link key={c.id} to={`/books?category=${c.id}`} className="category-icon-item">
                <div className="category-icon-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--primary-ultra-light)', fontSize: 26 }}>
                  {CAT_ICONS[c.name] || '📖'}
                </div>
                <span className="category-icon-label">{c.name}</span>
              </Link>
            ))}
          </div>
        )}

        {/* ── FLASH SALE ── */}
        <div className="flash-sale-section">
          <div className="flash-sale-header">
            <div className="flash-sale-title">
              <Zap size={20} fill="#FFD700" color="#FFD700" />
              <span>Fl</span><span className="lightning">A</span><span>SH SALE</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontSize: 13 }}>
              <span style={{ opacity: 0.85 }}>Kết thúc trong</span>
              <span className="countdown-box">{pad(countdown.h)}</span>
              <span style={{ fontWeight: 900, fontSize: 18 }}>:</span>
              <span className="countdown-box">{pad(countdown.m)}</span>
              <span style={{ fontWeight: 900, fontSize: 18 }}>:</span>
              <span className="countdown-box">{pad(countdown.s)}</span>
            </div>
            <Link to="/books" style={{ marginLeft: 'auto', color: '#fff', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, opacity: 0.9 }}>
              Xem tất cả <ChevronRight size={14} />
            </Link>
          </div>
          {saleBooks.length > 0 ? (
            <div className="scroll-row">
              {saleBooks.map(b => <BookCard key={b.id} book={b} showProgress />)}
            </div>
          ) : (
            <div className="scroll-row">
              {allBooks.slice(0, 5).map(b => <BookCard key={b.id} book={b} showProgress />)}
              {allBooks.length === 0 && [1,2,3,4,5].map(k => (
                <div key={k} style={{ flex: '0 0 188px', background: '#f5f5f5', borderRadius: 'var(--radius-sm)', height: 280 }} />
              ))}
            </div>
          )}
        </div>

        {/* ── PROMO BANNERS ── */}
        <div className="promo-grid-4">
          {[
            { bg: 'linear-gradient(135deg,#27ae60,#2ecc71)', icon: '📚', title: 'Sách Văn Học', sub: 'Giảm đến 30%', to: '/books' },
            { bg: 'linear-gradient(135deg,#2980b9,#3498db)', icon: '🎓', title: 'Giáo Khoa', sub: 'Đầy đủ các cấp', to: '/books' },
            { bg: 'linear-gradient(135deg,#8e44ad,#9b59b6)', icon: '🧸', title: 'Sách Thiếu Nhi', sub: 'Phát triển trí tuệ', to: '/books' },
            { bg: 'linear-gradient(135deg,#e67e22,#f39c12)', icon: '💼', title: 'Sách Kinh Tế', sub: 'Best seller 2024', to: '/books' },
          ].map((it, i) => (
            <Link key={i} to={it.to} className="promo-banner" style={{ background: it.bg }}>
              <div style={{ padding: '20px 18px', color: '#fff', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>{it.icon}</div>
                <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 4 }}>{it.title}</div>
                <div style={{ fontSize: 13, opacity: 0.88 }}>{it.sub}</div>
                <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700, background: 'rgba(255,255,255,0.25)', borderRadius: 4, padding: '4px 12px', alignSelf: 'flex-start' }}>MUA NGAY</div>
              </div>
            </Link>
          ))}
        </div>

        {/* ── DANH MỤC SẢN PHẨM (Category grid) ── */}
        {catList.length > 0 && (
          <div className="section-card" style={{ marginBottom: 16 }}>
            <div style={{ padding: '12px 16px', borderBottom: '2px solid var(--primary)' }}>
              <span style={{ fontWeight: 800, fontSize: 15, color: 'var(--primary)', textTransform: 'uppercase' }}>🏷️ Danh Mục Sản Phẩm</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, padding: 16 }}>
              {catList.slice(0, 5).map(c => {
                const catBooks = allBooks.filter(b => (b as { category?: { id: number } }).category?.id === c.id).slice(0, 1)
                const coverImg = catBooks[0]?.image_url || `https://picsum.photos/seed/cat${c.id}/120/160`
                return (
                  <Link key={c.id} to={`/books?category=${c.id}`}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', transition: 'var(--transition)' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'var(--primary-ultra-light)' }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = '' }}>
                    <img src={coverImg} alt={c.name} style={{ width: 80, height: 107, objectFit: 'cover', borderRadius: 4 }} onError={e => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/cat${c.id}/80/107` }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', textAlign: 'center' }}>{c.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {/* ── SÁCH MỚI ── */}
        {newBooks.length > 0 && (
          <BookScrollSection title="📦 Sách Mới Nhập" books={newBooks} Icon={() => <span style={{ fontSize: 16 }}>📦</span>} accent="var(--primary)" />
        )}

        {/* ── BESTSELLERS ── */}
        {bestSellers.length > 0 && (
          <BookScrollSection title="🏆 Bán Chạy Nhất" books={bestSellers} Icon={() => <span style={{ fontSize: 16 }}>🏆</span>} accent="#e67e22" />
        )}

        {/* ── BOOK GRID (all) ── */}
        {allBooks.length > 0 && (
          <div className="section-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '2px solid var(--primary)' }}>
              <span style={{ fontWeight: 800, fontSize: 15, color: 'var(--primary)', textTransform: 'uppercase' }}>📚 Tất Cả Sản Phẩm</span>
              <Link to="/books" className="section-viewall">Xem tất cả <ChevronRight size={14} /></Link>
            </div>
            <div className="books-grid">
              {allBooks.slice(0, 10).map(b => <BookCard key={b.id} book={b} />)}
            </div>
            {allBooks.length > 10 && (
              <div style={{ padding: '12px 16px 20px', textAlign: 'center' }}>
                <Link to="/books" className="btn btn-outline" style={{ padding: '10px 40px', fontWeight: 700 }}>Xem Thêm</Link>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── FOOTER ── */}
      <footer className="site-footer">
        <div className="footer-newsletter">
          <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>📫 Đăng ký nhận ưu đãi:</span>
            <form style={{ display: 'flex', gap: 0, overflow: 'hidden', borderRadius: 'var(--radius-sm)' }} onSubmit={e => e.preventDefault()}>
              <input style={{ padding: '9px 16px', border: 'none', width: 280, fontSize: 14, outline: 'none' }} placeholder="Nhập email của bạn..." />
              <button className="btn btn-orange" style={{ borderRadius: 0 }}>Đăng ký</button>
            </form>
          </div>
        </div>
        <div className="container">
          <div className="footer-body">
            <div>
              <div className="footer-col-title">GoCart</div>
              <div style={{ fontSize: 13, color: '#aaa', lineHeight: 1.8 }}>Nhà sách online hàng đầu<br/>Việt Nam với hơn 10,000<br/>đầu sách chính hãng.</div>
              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                {['Facebook', 'Instagram', 'Youtube'].map(s => (
                  <div key={s} style={{ width: 32, height: 32, borderRadius: '50%', background: '#555', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#ccc', cursor: 'pointer' }}>
                    {s[0]}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="footer-col-title">Dịch vụ</div>
              {['Chính sách đổi trả', 'Chính sách bảo mật', 'Điều khoản sử dụng', 'Hướng dẫn mua hàng'].map(l => (
                <a key={l} href="#" className="footer-link">{l}</a>
              ))}
            </div>
            <div>
              <div className="footer-col-title">Hỗ trợ</div>
              {['Câu hỏi thường gặp', 'Liên hệ chúng tôi', 'Gửi phản hồi', 'Báo cáo lỗi'].map(l => (
                <a key={l} href="#" className="footer-link">{l}</a>
              ))}
            </div>
            <div>
              <div className="footer-col-title">Liên hệ</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 13, color: '#aaa' }}>
                <span>📞 1900 6035</span>
                <span>📧 gocart@gocart.vn</span>
                <span>🕐 8:00 - 22:00 mỗi ngày</span>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2024 GoCart. Tất cả quyền được bảo lưu.</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {['Visa', 'Mastercard', 'Momo', 'ZaloPay', 'COD'].map(p => (
                <span key={p} style={{ background: '#555', padding: '3px 8px', borderRadius: 4, fontSize: 11, color: '#ccc' }}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
