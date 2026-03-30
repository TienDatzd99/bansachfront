import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import { ChevronRight, MapPin, CreditCard, Package, User } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)
const statusConfig: Record<string, string> = { pending: 'Chờ XN', confirmed: 'Xác nhận', shipping: 'Đang giao', shipped: 'Đã giao', delivering: 'Đang phát', completed: 'Hoàn thành', paid: 'Đã TT', cancelled: 'Đã huỷ' }
const allStatuses = Object.keys(statusConfig)

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { show } = useToast()
  const qc = useQueryClient()
  const { data: order, isLoading } = useQuery({ queryKey: ['admin-order', id], queryFn: () => adminApi.getOrderById(Number(id)).then(r => r.data) })

  const updateMutation = useMutation({
    mutationFn: (status: string) => adminApi.updateOrderStatus(Number(id), status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-order', id] }); qc.invalidateQueries({ queryKey: ['admin-orders'] }); show('Cập nhật trạng thái thành công', 'success') },
    onError: () => show('Lỗi cập nhật', 'error'),
  })

  const confirmMutation = useMutation({
    mutationFn: () => adminApi.confirmOrder(Number(id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-order', id] }); show('Đã xác nhận đơn hàng', 'success') },
  })

  if (isLoading) return <div className="loading-screen" style={{ minHeight: 400 }}><div className="spinner" /></div>
  if (!order) return <div className="empty-state"><h3>Không tìm thấy đơn hàng</h3></div>

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <Link to="/admin/orders">Đơn hàng</Link><ChevronRight size={12} />
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Đơn #{order.id}</span>
      </div>

      <div className="page-header">
        <h1 className="page-title">Chi tiết đơn hàng #{order.id}</h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {order.requiresAdminConfirmation && (
            <button className="btn btn-sm" style={{ background: 'var(--success-light)', color: 'var(--success)', border: 'none' }} onClick={() => confirmMutation.mutate()}>✓ Xác nhận đơn</button>
          )}
          <select className="form-control" style={{ width: 180 }} value={order.status} onChange={e => updateMutation.mutate(e.target.value)}>
            {allStatuses.map(s => <option key={s} value={s}>{statusConfig[s]}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        {/* Items */}
        <div className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><Package size={16} color="var(--primary)" /> Sản phẩm ({order.items?.length || 0})</div>
          {Array.isArray(order.items) && order.items.map((item: { id: number; quantity: number; price: number; book?: { id: number; title: string; image_url?: string } }) => (
            <div key={item.id} style={{ display: 'flex', gap: 14, padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
              <img src={item.book?.image_url || `https://picsum.photos/seed/book${item.book?.id}/50/67`} alt="" style={{ width: 48, height: 64, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} onError={e => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/book${item.book?.id}/50/67` }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.book?.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Số lượng: {item.quantity}</div>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{formatPrice(item.price * item.quantity)}</div>
            </div>
          ))}
          <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16 }}>
            <span>Tổng cộng</span><span style={{ color: 'var(--primary)' }}>{formatPrice(order.total_price ?? 0)}</span>
          </div>
        </div>

        {/* Sidebar info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {order.user && (
            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><User size={14} color="var(--primary)" /> Khách hàng</div>
              <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontWeight: 600 }}>{order.user.full_name || '—'}</div>
                <div style={{ color: 'var(--text-secondary)' }}>{order.user.email}</div>
                {order.user.phone && <div style={{ color: 'var(--text-secondary)' }}>{order.user.phone}</div>}
              </div>
            </div>
          )}
          {order.address && (
            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} color="var(--primary)" /> Địa chỉ giao</div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                {order.address.full_name} · {order.address.phone}<br/>{order.address.address_line}, {order.address.city}
              </p>
            </div>
          )}
          {order.payment && (
            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}><CreditCard size={14} color="var(--primary)" /> Thanh toán</div>
              <div style={{ fontSize: 13 }}>
                <div>Phương thức: <b>{order.payment.method || 'COD'}</b></div>
                <div style={{ marginTop: 4 }}>Trạng thái: <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`}>{order.isPaid ? 'Đã TT' : 'Chưa TT'}</span></div>
              </div>
            </div>
          )}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>Thông tin đơn</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div>Mã đơn: <b>#{order.id}</b></div>
              <div>Ngày đặt: <b>{order.created_at ? new Date(order.created_at).toLocaleDateString('vi-VN') : '—'}</b></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
