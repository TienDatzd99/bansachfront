import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { orderApi } from '../services/api'
import Header from '../components/Header'
import { ChevronRight, Package, MapPin, CreditCard } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

const statusConfig: Record<string, { label: string; cls: string; step: number }> = {
  pending: { label: 'Chờ xác nhận', cls: 'badge-warning', step: 0 },
  confirmed: { label: 'Đã xác nhận', cls: 'badge-info', step: 1 },
  shipping: { label: 'Đang giao', cls: 'badge-info', step: 2 },
  delivering: { label: 'Đang phát', cls: 'badge-info', step: 3 },
  completed: { label: 'Hoàn thành', cls: 'badge-success', step: 4 },
  paid: { label: 'Đã thanh toán', cls: 'badge-success', step: 4 },
  cancelled: { label: 'Đã huỷ', cls: 'badge-danger', step: -1 },
}

const steps = ['Đặt hàng', 'Xác nhận', 'Đang giao', 'Đang phát', 'Hoàn thành']

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: order, isLoading } = useQuery({ queryKey: ['my-order', id], queryFn: () => orderApi.getMyOrderById(Number(id)).then(r => r.data) })

  if (isLoading) return <div><Header /><div className="loading-screen"><div className="spinner" /></div></div>
  if (!order) return <div><Header /><div className="empty-state"><h3>Không tìm thấy đơn hàng</h3></div></div>

  const st = statusConfig[order.status] || { label: order.status, cls: 'badge-gray', step: 0 }
  const currentStep = st.step

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header />
      <div className="container" style={{ padding: '24px', maxWidth: 860 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
          <Link to="/me/orders">Đơn hàng</Link><ChevronRight size={12} />
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Đơn #{order.id}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h1 className="page-title">Chi tiết đơn hàng #{order.id}</h1>
          <span className={`badge ${st.cls}`} style={{ fontSize: 13, padding: '5px 14px' }}>{st.label}</span>
        </div>

        {/* Progress tracker */}
        {order.status !== 'cancelled' && (
          <div className="card" style={{ padding: '24px', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
              {steps.map((s, i) => (
                <div key={s} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                  {i > 0 && <div style={{ position: 'absolute', left: '-50%', right: '50%', top: 16, height: 3, background: i <= currentStep ? 'var(--primary)' : 'var(--border)', transition: 'background 0.3s' }} />}
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: i <= currentStep ? 'var(--primary)' : 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14, position: 'relative', zIndex: 1, transition: 'background 0.3s' }}>
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: i <= currentStep ? 'var(--primary)' : 'var(--text-muted)', marginTop: 6, textAlign: 'center', whiteSpace: 'nowrap' }}>{s}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 }}>
          {/* Items */}
          <div className="card">
            {Array.isArray(order.items) && order.items.map((item: { id: number; quantity: number; price: number; book?: { id: number; title: string; image_url?: string } }) => (
              <div key={item.id} style={{ display: 'flex', gap: 14, padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                <img src={item.book?.image_url || `https://picsum.photos/seed/book${item.book?.id}/60/80`} alt={item.book?.title}
                  style={{ width: 56, height: 75, objectFit: 'cover', borderRadius: 'var(--radius-sm)', flexShrink: 0 }}
                  onError={e => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/book${item.book?.id}/60/80` }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.book?.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Số lượng: {item.quantity}</div>
                </div>
                <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{formatPrice(item.price * item.quantity)}</div>
              </div>
            ))}
            <div style={{ padding: '12px 20px', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16 }}>
              <span>Tổng cộng</span>
              <span style={{ color: 'var(--primary)' }}>{formatPrice(order.total_price ?? 0)}</span>
            </div>
          </div>

          {/* Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {order.address && (
              <div className="card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} color="var(--primary)" /> Địa chỉ giao hàng</div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                  {order.address.full_name}<br/>{order.address.phone}<br/>{order.address.address_line}, {order.address.city}
                </p>
              </div>
            )}
            {order.payment && (
              <div className="card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}><CreditCard size={14} color="var(--primary)" /> Thanh toán</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  <div>Phương thức: <b>{order.payment.method || 'COD'}</b></div>
                  <div>Trạng thái: <span className={`badge ${order.payment.status === 'succeeded' ? 'badge-success' : 'badge-warning'}`}>{order.payment.status === 'succeeded' ? 'Đã thanh toán' : 'Chờ thanh toán'}</span></div>
                </div>
              </div>
            )}
            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}><Package size={14} color="var(--primary)" /> Thông tin đơn hàng</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div>Ngày đặt: <b>{order.created_at ? new Date(order.created_at).toLocaleDateString('vi-VN') : ''}</b></div>
                <div>Mã đơn: <b>#{order.id}</b></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
