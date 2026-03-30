import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookApi, cartApi } from '../services/api'
import Header from '../components/Header'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { ShoppingCart, Star, Package, BookOpen, ChevronRight, Minus, Plus } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} className={`star ${i <= rating ? '' : 'star-empty'}`}>★</span>
      ))}
    </div>
  )
}

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [qty, setQty] = useState(1)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [showReviewForm, setShowReviewForm] = useState(false)

  const { data: book, isLoading } = useQuery({ queryKey: ['book', id], queryFn: () => bookApi.findOne(Number(id)).then(r => r.data) })
  const { data: reviews } = useQuery({ queryKey: ['reviews', id], queryFn: () => bookApi.getReviews(Number(id)).then(r => r.data) })
  const { data: summary } = useQuery({ queryKey: ['review-summary', id], queryFn: () => bookApi.getReviewSummary(Number(id)).then(r => r.data) })

  const addMutation = useMutation({
    mutationFn: () => cartApi.addItem({ book_id: Number(id), quantity: qty }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['cart'] }); show('Đã thêm vào giỏ hàng!', 'success') },
    onError: () => show('Lỗi thêm vào giỏ hàng', 'error'),
  })

  const reviewMutation = useMutation({
    mutationFn: () => bookApi.createReview(Number(id), { rating: reviewRating, comment: reviewComment }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reviews', id] }); show('Đánh giá thành công!', 'success'); setShowReviewForm(false); setReviewComment('') },
    onError: () => show('Bạn cần mua sách để đánh giá.', 'error'),
  })

  if (isLoading) return <div><Header /><div className="loading-screen"><div className="spinner" /></div></div>
  if (!book) return <div><Header /><div className="empty-state"><h3>Không tìm thấy sách</h3></div></div>

  const avgRating = summary?.averageRating ?? 0
  const totalReviews = summary?.totalReviews ?? 0

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header />
      <div className="container" style={{ padding: '24px' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
          <Link to="/">Trang chủ</Link><ChevronRight size={12} />
          <Link to="/books">Sách</Link><ChevronRight size={12} />
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{book.title}</span>
        </div>

        {/* Main content */}
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 32, alignItems: 'start' }}>
          {/* Book Image */}
          <div>
            <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', aspectRatio: '3/4' }}>
              <img src={book.image_url || `https://picsum.photos/seed/book${book.id}/400/533`} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/book${book.id}/400/533` }} />
            </div>
          </div>

          {/* Book Info */}
          <div>
            <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: 28, boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)', marginBottom: 20 }}>
              <h1 style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.3, marginBottom: 8 }}>{book.title}</h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <StarRow rating={Math.round(avgRating)} />
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{avgRating.toFixed(1)} ({totalReviews} đánh giá)</span>
                {book.luot_ban > 0 && <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>• {book.luot_ban} đã bán</span>}
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 20 }}>
                <span style={{ fontSize: 34, fontWeight: 800, color: 'var(--primary)' }}>{formatPrice(book.price)}</span>
                {book.mrp && book.mrp > book.price && (
                  <>
                    <span style={{ fontSize: 18, color: 'var(--text-muted)', textDecoration: 'line-through' }}>{formatPrice(book.mrp)}</span>
                    <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 6, padding: '4px 10px', fontWeight: 700, fontSize: 14 }}>-{book.discount_percent}%</span>
                  </>
                )}
              </div>

              {/* Info table */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 20px', fontSize: 14, marginBottom: 20, padding: '16px', background: 'var(--bg)', borderRadius: 'var(--radius-md)' }}>
                {book.author?.name && <><span style={{ color: 'var(--text-secondary)' }}>Tác giả</span><span style={{ fontWeight: 600 }}>{book.author.name}</span></>}
                {book.category?.name && <><span style={{ color: 'var(--text-secondary)' }}>Danh mục</span><span style={{ fontWeight: 600 }}>{book.category.name}</span></>}
                {book.publisher && <><span style={{ color: 'var(--text-secondary)' }}>NXB</span><span style={{ fontWeight: 600 }}>{book.publisher}</span></>}
                {book.publication_year && <><span style={{ color: 'var(--text-secondary)' }}>Năm XB</span><span style={{ fontWeight: 600 }}>{book.publication_year}</span></>}
                {book.stock_quantity !== undefined && <><span style={{ color: 'var(--text-secondary)' }}>Còn lại</span><span style={{ fontWeight: 600, color: book.stock_quantity > 0 ? 'var(--success)' : 'var(--danger)' }}>{book.stock_quantity > 0 ? `${book.stock_quantity} quyển` : 'Hết hàng'}</span></>}
                {book.dimensions && <><span style={{ color: 'var(--text-secondary)' }}>Kích thước</span><span style={{ fontWeight: 600 }}>{book.dimensions}</span></>}
              </div>

              {/* Quantity + Add to cart */}
              {book.stock_quantity > 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                    <button style={{ padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setQty(q => Math.max(1, q - 1))}><Minus size={14} /></button>
                    <span style={{ padding: '8px 16px', fontWeight: 700, borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>{qty}</span>
                    <button style={{ padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setQty(q => Math.min(book.stock_quantity, q + 1))}><Plus size={14} /></button>
                  </div>
                  {user ? (
                    <button className="btn btn-primary btn-lg" onClick={() => addMutation.mutate()} disabled={addMutation.isPending} style={{ flex: 1, maxWidth: 240 }}>
                      <ShoppingCart size={20} /> {addMutation.isPending ? 'Đang thêm...' : 'Thêm vào giỏ'}
                    </button>
                  ) : (
                    <Link to="/login" className="btn btn-primary btn-lg" style={{ flex: 1, maxWidth: 240 }}><ShoppingCart size={20} /> Đăng nhập để mua</Link>
                  )}
                </div>
              ) : (
                <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', padding: '12px 16px', fontWeight: 600, textAlign: 'center' }}>Tạm hết hàng</div>
              )}
            </div>

            {/* Description */}
            {book.description && (
              <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: 28, boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}><BookOpen size={18} color="var(--primary)" /> Mô tả sách</h2>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>{book.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div style={{ marginTop: 32, background: '#fff', borderRadius: 'var(--radius-lg)', padding: 28, boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><Star size={18} color="#fbbf24" fill="#fbbf24" /> Đánh giá ({totalReviews})</h2>
            {user && !showReviewForm && (
              <button className="btn btn-outline btn-sm" onClick={() => setShowReviewForm(true)}>Viết đánh giá</button>
            )}
          </div>

          {showReviewForm && (
            <div style={{ background: 'var(--bg)', borderRadius: 'var(--radius-md)', padding: 20, marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                {[1,2,3,4,5].map(v => (
                  <button key={v} onClick={() => setReviewRating(v)} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: v <= reviewRating ? '#fbbf24' : 'var(--border)' }}>★</button>
                ))}
              </div>
              <textarea className="form-control" rows={3} placeholder="Chia sẻ cảm nhận của bạn về cuốn sách..." value={reviewComment} onChange={e => setReviewComment(e.target.value)} style={{ marginBottom: 12, resize: 'vertical' }} />
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary btn-sm" onClick={() => reviewMutation.mutate()} disabled={reviewMutation.isPending}>
                  {reviewMutation.isPending ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowReviewForm(false)}>Huỷ</button>
              </div>
            </div>
          )}

          {Array.isArray(reviews) && reviews.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {reviews.map((r: { id: number; rating: number; comment?: string; user?: { full_name?: string; email: string }; created_at?: string }) => (
                <div key={r.id} style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-ultra-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--primary)', fontSize: 14 }}>
                      {(r.user?.full_name || r.user?.email || 'U')[0].toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{r.user?.full_name || r.user?.email || 'Người dùng'}</div>
                      <StarRow rating={r.rating} />
                    </div>
                  </div>
                  {r.comment && <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{r.comment}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <Package size={40} color="var(--text-muted)" />
              <h3>Chưa có đánh giá</h3>
              <p>Hãy là người đầu tiên đánh giá cuốn sách này!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
