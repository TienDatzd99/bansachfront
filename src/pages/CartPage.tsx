import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cartApi } from '../services/api'
import Header from '../components/Header'
import { useToast } from '../contexts/ToastContext'
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

interface CartItem { id: number; quantity: number; book: { id: number; title: string; price: number; image_url?: string; author?: { name: string } } }

export default function CartPage() {
  const { show } = useToast()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: cart, isLoading } = useQuery({ queryKey: ['cart'], queryFn: () => cartApi.getMyCart().then(r => r.data) })

  const updateMutation = useMutation({
    mutationFn: ({ id, qty }: { id: number; qty: number }) => cartApi.updateItem(id, { quantity: qty }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })

  const removeMutation = useMutation({
    mutationFn: (id: number) => cartApi.removeItem(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['cart'] }); show('Đã xoá sản phẩm', 'info') },
  })

  const clearMutation = useMutation({
    mutationFn: () => cartApi.clearCart(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['cart'] }); show('Đã xoá toàn bộ giỏ hàng', 'info') },
  })

  const items: CartItem[] = cart?.items ?? []
  const total = items.reduce((s: number, i: CartItem) => s + i.book.price * i.quantity, 0)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header />
      <div className="container" style={{ padding: '24px', maxWidth: 1000 }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">Giỏ hàng của tôi</h1>
            <p className="page-subtitle">{items.length} sản phẩm</p>
          </div>
          {items.length > 0 && (
            <button className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }} onClick={() => clearMutation.mutate()}>
              <Trash2 size={14} /> Xoá tất cả
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={60} color="var(--text-muted)" />
            <h3>Giỏ hàng trống</h3>
            <p>Bạn chưa thêm sách nào vào giỏ hàng.</p>
            <Link to="/books" className="btn btn-primary">Khám phá sách ngay</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' }}>
            {/* Items */}
            <div className="card">
              {items.map((item: CartItem, idx: number) => (
                <div key={item.id} style={{ display: 'flex', gap: 16, padding: '16px 20px', borderBottom: idx < items.length - 1 ? '1px solid var(--border)' : 'none', alignItems: 'center' }}>
                  <Link to={`/books/${item.book.id}`}>
                    <img src={item.book.image_url || `https://picsum.photos/seed/book${item.book.id}/80/107`} alt={item.book.title}
                      style={{ width: 70, height: 94, objectFit: 'cover', borderRadius: 'var(--radius-sm)', flexShrink: 0 }}
                      onError={e => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/book${item.book.id}/80/107` }} />
                  </Link>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link to={`/books/${item.book.id}`} style={{ fontWeight: 600, fontSize: 15, display: 'block', marginBottom: 4 }}>{item.book.title}</Link>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{item.book.author?.name}</div>
                    <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{formatPrice(item.book.price)}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                      <button style={{ padding: '6px 10px', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => item.quantity > 1 && updateMutation.mutate({ id: item.id, qty: item.quantity - 1 })}><Minus size={12} /></button>
                      <span style={{ padding: '4px 12px', fontWeight: 700, borderInline: '1px solid var(--border)' }}>{item.quantity}</span>
                      <button style={{ padding: '6px 10px', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => updateMutation.mutate({ id: item.id, qty: item.quantity + 1 })}><Plus size={12} /></button>
                    </div>
                    <span style={{ fontWeight: 700, width: 110, textAlign: 'right' }}>{formatPrice(item.book.price * item.quantity)}</span>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)', padding: 6 }} onClick={() => removeMutation.mutate(item.id)}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="card" style={{ position: 'sticky', top: 140 }}>
              <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 16 }}>Tóm tắt đơn hàng</div>
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--text-secondary)' }}>
                  <span>Tạm tính ({items.length} sản phẩm)</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--success)' }}>
                  <span>Phí vận chuyển</span>
                  <span>{total >= 150000 ? 'Miễn phí' : formatPrice(30000)}</span>
                </div>
                <div className="divider" />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18 }}>
                  <span>Tổng cộng</span>
                  <span style={{ color: 'var(--primary)' }}>{formatPrice(total < 150000 ? total + 30000 : total)}</span>
                </div>
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={() => navigate('/checkout')}>
                  Tiến hành đặt hàng <ArrowRight size={18} />
                </button>
                <Link to="/books" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}>Tiếp tục mua sắm</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
