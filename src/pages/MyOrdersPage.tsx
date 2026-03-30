import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { orderApi } from '../services/api'
import Header from '../components/Header'
import { Package, ChevronRight } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

const statusConfig: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Chờ xác nhận', cls: 'badge-warning' },
  confirmed: { label: 'Đã xác nhận', cls: 'badge-info' },
  shipping: { label: 'Đang giao', cls: 'badge-info' },
  shipped: { label: 'Đã giao', cls: 'badge-info' },
  delivering: { label: 'Đang phát', cls: 'badge-info' },
  completed: { label: 'Hoàn thành', cls: 'badge-success' },
  paid: { label: 'Đã thanh toán', cls: 'badge-success' },
  cancelled: { label: 'Đã huỷ', cls: 'badge-danger' },
}

interface Order { id: number; status: string; created_at: string; total_price?: number; items?: unknown[] }

export default function MyOrdersPage() {
  const { data: orders, isLoading } = useQuery({ queryKey: ['my-orders'], queryFn: () => orderApi.getMyOrders().then(r => r.data) })
  const list: Order[] = Array.isArray(orders) ? orders : []

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header />
      <div className="container" style={{ padding: '24px', maxWidth: 900 }}>
        <h1 className="page-title" style={{ marginBottom: 24 }}>Đơn hàng của tôi</h1>

        {isLoading ? (
          <div className="loading-screen" style={{ minHeight: 300 }}><div className="spinner" /></div>
        ) : list.length === 0 ? (
          <div className="empty-state">
            <Package size={60} color="var(--text-muted)" />
            <h3>Chưa có đơn hàng nào</h3>
            <p>Hãy đặt sách yêu thích của bạn ngay!</p>
            <Link to="/books" className="btn btn-primary">Mua sắm ngay</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {list.map((order: Order) => {
              const st = statusConfig[order.status] || { label: order.status, cls: 'badge-gray' }
              return (
                <Link key={order.id} to={`/me/orders/${order.id}`} style={{ textDecoration: 'none' }}>
                  <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, transition: 'var(--transition)' }}
                    onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--shadow-md)')}
                    onMouseLeave={e => (e.currentTarget.style.boxShadow = 'var(--shadow-sm)')}>
                    <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--primary-ultra-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Package size={22} color="var(--primary)" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                        <span style={{ fontWeight: 700, fontSize: 15 }}>Đơn hàng #{order.id}</span>
                        <span className={`badge ${st.cls}`}>{st.label}</span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {order.created_at ? new Date(order.created_at).toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                        {Array.isArray(order.items) && ` · ${order.items.length} sản phẩm`}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      {order.total_price && <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{formatPrice(order.total_price)}</div>}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Xem chi tiết <ChevronRight size={14} /></div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
