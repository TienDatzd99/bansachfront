import { useQuery } from '@tanstack/react-query'
import { adminApi, bookApi, userApi, orderApi } from '../../services/api'
import { ShoppingBag, BookOpen, Users, DollarSign, TrendingUp } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

const statusConfig: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Chờ XN', cls: 'badge-warning' },
  confirmed: { label: 'Xác nhận', cls: 'badge-info' },
  shipping: { label: 'Đang giao', cls: 'badge-info' },
  completed: { label: 'Hoàn thành', cls: 'badge-success' },
  cancelled: { label: 'Đã huỷ', cls: 'badge-danger' },
}

export default function AdminDashboard() {
  const { data: summary } = useQuery({ queryKey: ['admin-summary'], queryFn: () => adminApi.getDashboardSummary().then(r => r.data) })
  const { data: orders } = useQuery({ queryKey: ['admin-orders-all'], queryFn: () => adminApi.getOrders().then(r => r.data) })
  const { data: books } = useQuery({ queryKey: ['books'], queryFn: () => bookApi.findAll().then(r => r.data) })
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: () => userApi.findAll().then(r => r.data) })

  // Build chart data from orders by month
  const revenueByMonth: Record<string, number> = {}
  const ordersByMonth: Record<string, number> = {}
  if (Array.isArray(orders)) {
    orders.forEach((o: { created_at?: string; total_price?: number; isPaid?: boolean }) => {
      if (!o.created_at) return
      const d = new Date(o.created_at)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      ordersByMonth[key] = (ordersByMonth[key] || 0) + 1
      if (o.isPaid) revenueByMonth[key] = (revenueByMonth[key] || 0) + (o.total_price || 0)
    })
  }
  const months = [...new Set([...Object.keys(revenueByMonth), ...Object.keys(ordersByMonth)])].sort().slice(-6)
  const chartData = months.map(m => ({ month: m.slice(5) + '/' + m.slice(0, 4), revenue: revenueByMonth[m] || 0, orders: ordersByMonth[m] || 0 }))

  // Category distribution
  const catCount: Record<string, number> = {}
  if (Array.isArray(books)) {
    books.forEach((b: { category?: { name: string } }) => {
      const name = b.category?.name || 'Khác'
      catCount[name] = (catCount[name] || 0) + 1
    })
  }
  const catData = Object.entries(catCount).slice(0, 6).map(([name, count]) => ({ name, count }))

  const stats = [
    { label: 'Tổng đơn hàng', value: summary?.totalOrders ?? (Array.isArray(orders) ? orders.length : '—'), icon: <ShoppingBag size={22} />, color: '#c0392b', bg: '#fdecea' },
    { label: 'Tổng sách', value: summary?.totalProducts ?? (Array.isArray(books) ? books.length : '—'), icon: <BookOpen size={22} />, color: '#2563eb', bg: '#dbeafe' },
    { label: 'Người dùng', value: Array.isArray(users) ? users.length : '—', icon: <Users size={22} />, color: '#16a34a', bg: '#dcfce7' },
    { label: 'Doanh thu', value: summary?.totalRevenue ? formatPrice(summary.totalRevenue) : '0đ', icon: <DollarSign size={22} />, color: '#d97706', bg: '#fef3c7' },
  ]

  const recentOrders = Array.isArray(orders) ? orders.slice(0, 6) : []

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Tổng quan hệ thống GoCart</p>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 24 }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Doanh thu theo tháng</div>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 20 }}>6 tháng gần nhất</p>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                <Tooltip formatter={(v: number) => formatPrice(v)} />
                <Line type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2.5} dot={{ fill: 'var(--primary)', r: 4 }} name="Doanh thu" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state" style={{ padding: '40px 0' }}><TrendingUp size={36} color="var(--text-muted)" /><p>Chưa có dữ liệu</p></div>
          )}
        </div>

        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Sách theo danh mục</div>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 20 }}>Phân bổ đầu sách</p>
          {catData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={catData} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--primary)" radius={[0, 4, 4, 0]} name="Số sách" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state" style={{ padding: '40px 0' }}><p>Chưa có dữ liệu</p></div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 16 }}>Đơn hàng gần đây</div>
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead><tr><th>#</th><th>Khách hàng</th><th>Ngày đặt</th><th>Tổng tiền</th><th>Trạng thái</th></tr></thead>
            <tbody>
              {recentOrders.map((o: { id: number; user?: { full_name?: string; email?: string }; created_at?: string; total_price?: number; status: string }) => {
                const st = statusConfig[o.status] || { label: o.status, cls: 'badge-gray' }
                return (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 700 }}>#{o.id}</td>
                    <td>{o.user?.full_name || o.user?.email || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{o.created_at ? new Date(o.created_at).toLocaleDateString('vi-VN') : '—'}</td>
                    <td style={{ fontWeight: 700 }}>{o.total_price ? formatPrice(o.total_price) : '—'}</td>
                    <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                  </tr>
                )
              })}
              {recentOrders.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 24 }}>Chưa có đơn hàng</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
