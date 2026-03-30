import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import {
  LayoutDashboard, Users, BookOpen, Tag, ShoppingBag,
  Percent, UserCheck, LogOut, ChevronRight, BookMarked, Menu, X
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} />, exact: true },
  { to: '/admin/users', label: 'Người dùng', icon: <Users size={18} /> },
  { to: '/admin/books', label: 'Sách', icon: <BookOpen size={18} /> },
  { to: '/admin/categories', label: 'Danh mục', icon: <Tag size={18} /> },
  { to: '/admin/orders', label: 'Đơn hàng', icon: <ShoppingBag size={18} /> },
  { to: '/admin/discounts', label: 'Giảm giá', icon: <Percent size={18} /> },
  { to: '/admin/seller-requests', label: 'Yêu cầu bán', icon: <UserCheck size={18} /> },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const isActive = (to: string, exact?: boolean) => exact ? location.pathname === to : location.pathname.startsWith(to)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside style={{ width: collapsed ? 64 : 240, background: 'var(--bg-sidebar)', color: '#fff', display: 'flex', flexDirection: 'column', flexShrink: 0, transition: 'width 0.25s ease', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden' }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid rgba(255,255,255,0.08)', height: 64, flexShrink: 0 }}>
          <div style={{ background: 'var(--primary-gradient)', borderRadius: 10, padding: 7, display: 'flex', flexShrink: 0 }}><BookMarked size={20} /></div>
          {!collapsed && <div><div style={{ fontSize: 16, fontWeight: 800, whiteSpace: 'nowrap' }}>GoCart Admin</div><div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 1 }}>Quản trị hệ thống</div></div>}
          <button onClick={() => setCollapsed(v => !v)} style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.08)', border: 'none', color: '#fff', borderRadius: 6, padding: 5, cursor: 'pointer', flexShrink: 0 }}>
            {collapsed ? <Menu size={16} /> : <X size={16} />}
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {navItems.map(item => {
            const active = isActive(item.to, item.exact)
            return (
              <Link key={item.to} to={item.to}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, fontWeight: active ? 700 : 400, fontSize: 14, color: active ? '#fff' : 'rgba(255,255,255,0.6)', background: active ? 'rgba(192,57,43,0.75)' : 'transparent', transition: 'all 0.15s', textDecoration: 'none', whiteSpace: 'nowrap', overflow: 'hidden' }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-sidebar-hover)'; e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)' } }}>
                <span style={{ flexShrink: 0 }}>{item.icon}</span>
                {!collapsed && item.label}
              </Link>
            )
          })}
        </nav>

        {/* User footer */}
        <div style={{ padding: '12px 8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', overflow: 'hidden' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
              {(user?.full_name || user?.email || 'A')[0].toUpperCase()}
            </div>
            {!collapsed && (
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.full_name || 'Admin'}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
              </div>
            )}
          </div>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, color: 'rgba(255,255,255,0.5)', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden' }}>
            <ChevronRight size={14} />{!collapsed && 'Về trang khách'}
          </Link>
          <button onClick={logout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, background: 'none', border: 'none', color: 'rgba(255,100,80,0.85)', cursor: 'pointer', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden' }}>
            <LogOut size={14} />{!collapsed && 'Đăng xuất'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: 28, minWidth: 0, overflowX: 'hidden' }}>
        <Outlet />
      </main>
    </div>
  )
}
