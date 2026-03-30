import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import { Eye, CheckCircle } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

const statusConfig: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Chờ XN', cls: 'badge-warning' },
  confirmed: { label: 'Xác nhận', cls: 'badge-info' },
  shipping: { label: 'Đang giao', cls: 'badge-info' },
  shipped: { label: 'Đã giao', cls: 'badge-info' },
  delivering: { label: 'Đang phát', cls: 'badge-info' },
  completed: { label: 'Hoàn thành', cls: 'badge-success' },
  paid: { label: 'Đã TT', cls: 'badge-success' },
  cancelled: { label: 'Đã huỷ', cls: 'badge-danger' },
}

const allStatuses = ['pending', 'confirmed', 'shipping', 'shipped', 'delivering', 'completed', 'paid', 'cancelled']

interface Order { id: number; status: string; created_at?: string; total_price?: number; isPaid?: boolean; requiresAdminConfirmation?: boolean; canStartShipping?: boolean; user?: { full_name?: string; email?: string }; items?: unknown[] }

export default function AdminOrdersPage() {
  const { show } = useToast()
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')

  const { data: orders, isLoading } = useQuery({ queryKey: ['admin-orders', statusFilter], queryFn: () => adminApi.getOrders(statusFilter || undefined).then(r => r.data) })
  const list: Order[] = Array.isArray(orders) ? orders : []

  const confirmMutation = useMutation({
    mutationFn: (id: number) => adminApi.confirmOrder(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-orders'] }); show('Đã xác nhận đơn hàng', 'success') },
    onError: () => show('Lỗi xác nhận', 'error'),
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => adminApi.updateOrderStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-orders'] }); show('Cập nhật trạng thái thành công', 'success') },
    onError: () => show('Lỗi cập nhật trạng thái', 'error'),
  })

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Quản lý đơn hàng</h1><p className="page-subtitle">{list.length} đơn hàng</p></div>
        <select className="form-control" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 200 }}>
          <option value="">Tất cả trạng thái</option>
          {allStatuses.map(s => <option key={s} value={s}>{statusConfig[s]?.label || s}</option>)}
        </select>
      </div>

      <div className="card">
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead><tr><th>#</th><th>Khách hàng</th><th>Ngày đặt</th><th>Sản phẩm</th><th>Tổng tiền</th><th>Thanh toán</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 24 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>Không có đơn hàng</td></tr>
              ) : list.map((o: Order) => {
                const st = statusConfig[o.status] || { label: o.status, cls: 'badge-gray' }
                return (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 700 }}>#{o.id}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{o.user?.full_name || '—'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{o.user?.email}</div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{o.created_at ? new Date(o.created_at).toLocaleDateString('vi-VN') : '—'}</td>
                    <td><span className="badge badge-gray">{Array.isArray(o.items) ? o.items.length : '—'} SP</span></td>
                    <td style={{ fontWeight: 700 }}>{o.total_price ? formatPrice(o.total_price) : '—'}</td>
                    <td>{o.isPaid ? <span className="badge badge-success">Đã TT</span> : <span className="badge badge-warning">Chưa TT</span>}</td>
                    <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Link to={`/admin/orders/${o.id}`} className="btn btn-ghost btn-sm"><Eye size={14} /></Link>
                        {o.requiresAdminConfirmation && (
                          <button className="btn btn-sm" style={{ background: 'var(--success-light)', color: 'var(--success)', border: 'none' }} onClick={() => confirmMutation.mutate(o.id)}>
                            <CheckCircle size={14} /> Xác nhận
                          </button>
                        )}
                        {o.canStartShipping && o.status !== 'completed' && o.status !== 'cancelled' && (
                          <select className="form-control" style={{ padding: '4px 8px', fontSize: 12, height: 'auto', width: 140 }}
                            defaultValue="" onChange={e => e.target.value && updateStatusMutation.mutate({ id: o.id, status: e.target.value })}>
                            <option value="">Cập nhật...</option>
                            {allStatuses.filter(s => !['pending'].includes(s)).map(s => <option key={s} value={s}>{statusConfig[s]?.label}</option>)}
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
