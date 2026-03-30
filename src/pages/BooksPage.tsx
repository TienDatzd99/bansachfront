import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams, Link } from 'react-router-dom'
import { bookApi, categoryApi } from '../services/api'
import Header from '../components/Header'
import { SlidersHorizontal, ChevronRight } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

interface Book { id: number; title: string; price: number; mrp?: number; discount_percent?: number; stock_quantity?: number; image_url?: string; luot_ban?: number; author?: { name: string }; category?: { id: number; name: string } }
interface Category { id: number; name: string }

function BookCard({ book }: { book: Book }) {
  const img = book.image_url || `https://picsum.photos/seed/book${book.id}/200/267`
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="book-card-img">
        <img src={img} alt={book.title} onError={e => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/book${book.id}/200/267` }} />
        {book.discount_percent && book.discount_percent > 0 && (
          <span className="book-card-badge sale">-{book.discount_percent}%</span>
        )}
        {book.stock_quantity === 0 && <span className="book-card-badge" style={{ background: '#888', top: 'auto', left: 0, bottom: 0, borderRadius: 0, width: '100%', textAlign: 'center' }}>Hết hàng</span>}
      </div>
      <div className="book-card-body">
        <div className="book-card-title">{book.title}</div>
        {book.author?.name && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{book.author.name}</div>}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className="book-card-price-new">{formatPrice(book.price)}</span>
          {book.discount_percent && book.discount_percent > 0 && (
            <span className="book-card-discount">-{book.discount_percent}%</span>
          )}
        </div>
        {book.mrp && book.mrp > book.price && <span className="book-card-price-old">{formatPrice(book.mrp)}</span>}
      </div>
    </Link>
  )
}

const SORT_OPTIONS = [
  { value: '', label: 'Mặc định' },
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'newest', label: 'Mới nhất' },
  { value: 'bestseller', label: 'Bán chạy nhất' },
]

export default function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [priceMax, setPriceMax] = useState(1000000)
  const [sort, setSort] = useState('')

  const query = searchParams.get('q') || ''
  const catId = searchParams.get('category') || ''

  const { data: books, isLoading } = useQuery({ queryKey: ['books'], queryFn: () => bookApi.findAll().then(r => r.data) })
  const { data: categories } = useQuery({ queryKey: ['categories-public'], queryFn: () => categoryApi.findAll().then(r => r.data) })

  const allBooks: Book[] = Array.isArray(books) ? books : []
  const catList: Category[] = Array.isArray(categories) ? categories : []

  // Filter + sort
  let filtered = allBooks.filter(b => {
    if (query && !(b.title.toLowerCase().includes(query.toLowerCase()))) return false
    if (catId && String(b.category?.id) !== catId) return false
    if (b.price > priceMax) return false
    return true
  })

  if (sort === 'price_asc') filtered = [...filtered].sort((a, b) => a.price - b.price)
  else if (sort === 'price_desc') filtered = [...filtered].sort((a, b) => b.price - a.price)
  else if (sort === 'bestseller') filtered = [...filtered].sort((a, b) => (b.luot_ban || 0) - (a.luot_ban || 0))

  const activeCategory = catList.find(c => String(c.id) === catId)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header />

      <div className="container" style={{ padding: '16px 15px' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, background: '#fff', padding: '10px 16px', borderRadius: 'var(--radius-sm)' }}>
          <Link to="/" style={{ color: 'var(--primary)' }}>Trang chủ</Link>
          <ChevronRight size={12} />
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            {activeCategory ? activeCategory.name : query ? `Kết quả: "${query}"` : 'Tất cả sách'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 16, alignItems: 'start' }}>
          {/* ── SIDEBAR ── */}
          <aside>
            {/* Categories */}
            <div className="section-card" style={{ marginBottom: 12 }}>
              <div style={{ padding: '12px 16px', borderBottom: '2px solid var(--primary)' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--primary)', textTransform: 'uppercase' }}>Danh Mục</span>
              </div>
              <div style={{ padding: '8px 0' }}>
                <button
                  onClick={() => setSearchParams(p => { const n = new URLSearchParams(p); n.delete('category'); return n })}
                  style={{ width: '100%', textAlign: 'left', padding: '8px 16px', background: !catId ? 'var(--primary-ultra-light)' : 'none', border: 'none', fontWeight: !catId ? 700 : 400, color: !catId ? 'var(--primary)' : 'var(--text-primary)', cursor: 'pointer', fontSize: 13 }}>
                  Tất cả
                </button>
                {catList.map(c => (
                  <button key={c.id}
                    onClick={() => setSearchParams({ category: String(c.id) })}
                    style={{ width: '100%', textAlign: 'left', padding: '8px 16px', background: catId === String(c.id) ? 'var(--primary-ultra-light)' : 'none', border: 'none', fontWeight: catId === String(c.id) ? 700 : 400, color: catId === String(c.id) ? 'var(--primary)' : 'var(--text-primary)', cursor: 'pointer', fontSize: 13 }}>
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price filter */}
            <div className="section-card" style={{ marginBottom: 12 }}>
              <div style={{ padding: '12px 16px', borderBottom: '2px solid var(--primary)' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--primary)', textTransform: 'uppercase' }}>Giá Tối Đa</span>
              </div>
              <div style={{ padding: 16 }}>
                <input type="range" min={10000} max={1000000} step={10000} value={priceMax} onChange={e => setPriceMax(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                  <span>0đ</span><span style={{ fontWeight: 700, color: 'var(--primary)' }}>{formatPrice(priceMax)}</span>
                </div>
              </div>
            </div>

            {/* Quick filters */}
            <div className="section-card">
              <div style={{ padding: '12px 16px', borderBottom: '2px solid var(--primary)' }}>
                <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--primary)', textTransform: 'uppercase' }}>Lọc Nhanh</span>
              </div>
              <div style={{ padding: '8px 0' }}>
                {[{ label: '🔥 Đang giảm giá', cb: () => {} }, { label: '⭐ Bán chạy', cb: () => setSort('bestseller') }, { label: '🆕 Mới nhất', cb: () => setSort('newest') }].map(it => (
                  <button key={it.label} onClick={it.cb}
                    style={{ width: '100%', textAlign: 'left', padding: '8px 16px', background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', fontSize: 13 }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-ultra-light)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}>
                    {it.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* ── MAIN BOOKS AREA ── */}
          <div>
            {/* Sort bar */}
            <div style={{ background: '#fff', padding: '10px 16px', borderRadius: 'var(--radius-sm)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', fontSize: 13, flex: 1 }}>
                <SlidersHorizontal size={14} />
                <span>Hiển thị <b>{filtered.length}</b> sản phẩm {activeCategory && `trong "${activeCategory.name}"`}{query && `cho "${query}"`}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Sắp xếp:</span>
                {SORT_OPTIONS.map(o => (
                  <button key={o.value} onClick={() => setSort(o.value)}
                    style={{ padding: '5px 12px', border: `1.5px solid ${sort === o.value ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 4, background: sort === o.value ? 'var(--primary)' : '#fff', color: sort === o.value ? '#fff' : 'var(--text-secondary)', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid */}
            {isLoading ? (
              <div className="books-grid">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} style={{ background: '#fff', borderRadius: 'var(--radius-sm)', height: 300, animation: 'pulse 1.5s ease infinite' }} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state" style={{ background: '#fff', borderRadius: 'var(--radius-md)', padding: '60px 0' }}>
                <span style={{ fontSize: 48 }}>📚</span>
                <h3>Không tìm thấy sách</h3>
                <p>Thử thay đổi bộ lọc hoặc từ khoá tìm kiếm.</p>
                <button className="btn btn-primary" onClick={() => { setSearchParams({}); setSort('') }}>Xoá bộ lọc</button>
              </div>
            ) : (
              <>
                <div className="books-grid">
                  {filtered.map(b => <BookCard key={b.id} book={b} />)}
                </div>
                {filtered.length >= 20 && (
                  <div style={{ textAlign: 'center', marginTop: 20 }}>
                    <button className="btn btn-outline" style={{ padding: '10px 40px', fontWeight: 700 }}>Xem Thêm</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
