import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { categoryApi, cartApi } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Search, ShoppingBag, User, ChevronDown, Grid, LogOut, Package } from 'lucide-react'

interface Category { id: number; name: string }

export default function Header() {
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const userRef = useRef<HTMLDivElement>(null)

  const { data: categories } = useQuery({ queryKey: ['categories-public'], queryFn: () => categoryApi.findAll().then(r => r.data) })
  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: () => cartApi.getMyCart().then(r => r.data), enabled: !!user })
  const catList: Category[] = Array.isArray(categories) ? categories.slice(0, 8) : []
  const cartCount = cart?.items?.length ?? 0

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (userRef.current && !userRef.current.contains(e.target as Node)) setUserMenuOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) navigate(`/books?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <header className="fh-header">
      <div className="fh-top-strip">
        <div className="container fh-top-strip-inner">
          <span>Freeship đơn hàng từ 150.000đ</span>
          <span>Đổi trả trong 7 ngày</span>
          <span>Sách chính hãng 100%</span>
        </div>
      </div>

      <div className="fh-main-header">
        <div className="container fh-main-header-inner">
          <Link to="/" className="fh-logo-wrap">
            <div className="fh-logo-box">
              <span>GoCart</span>
            </div>
            <div className="fh-logo-sub">NHA SACH<br/>ONLINE</div>
          </Link>

          <div className="fh-category-trigger-wrap" onMouseEnter={() => setMenuOpen(true)} onMouseLeave={() => setMenuOpen(false)}>
            <button className="fh-category-trigger">
              <Grid size={16} /> Danh Mục <ChevronDown size={14} />
            </button>
            {menuOpen && (
              <div className="fh-category-dropdown">
                {catList.map(c => (
                  <Link key={c.id} to={`/books?category=${c.id}`}
                    className="fh-category-item"
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-ultra-light)'; e.currentTarget.style.color = 'var(--primary)' }}
                    onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'var(--text-primary)' }}>
                    {c.name}
                  </Link>
                ))}
                <Link to="/books" className="fh-category-all">Xem tất cả →</Link>
              </div>
            )}
          </div>

          <form onSubmit={handleSearch} className="fh-search-form">
            <input
              value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Tìm kiếm sách, tác giả, thể loại..."
              className="fh-search-input"
            />
            <button type="submit" className="fh-search-btn">
              <Search size={18} />
            </button>
          </form>

          <div className="fh-user-actions">
            <Link to="/cart" className="fh-action-item"
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-ultra-light)' }}
              onMouseLeave={e => { e.currentTarget.style.background = '' }}>
              <div className="fh-action-icon-wrap">
                <ShoppingBag size={22} />
                {cartCount > 0 && (
                  <span className="fh-badge-count">{cartCount > 9 ? '9+' : cartCount}</span>
                )}
              </div>
              <span className="fh-action-label">Giỏ Hàng</span>
            </Link>

            {user ? (
              <div ref={userRef} className="fh-user-menu-wrap">
                <button onClick={() => setUserMenuOpen(v => !v)}
                  className="fh-action-item fh-action-button"
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-ultra-light)' }}
                  onMouseLeave={e => { if (!userMenuOpen) e.currentTarget.style.background = '' }}>
                  <div className="fh-user-avatar">
                    {(user.full_name || user.email || 'U')[0].toUpperCase()}
                  </div>
                  <span className="fh-action-label">Tài Khoản</span>
                </button>
                {userMenuOpen && (
                  <div className="fh-user-menu">
                    <div className="fh-user-menu-head">
                      <div className="fh-user-menu-name">{user.full_name || 'Người dùng'}</div>
                      <div className="fh-user-menu-email">{user.email}</div>
                    </div>
                    {[
                      { to: '/me/profile', icon: <User size={14} />, label: 'Thông tin tài khoản' },
                      { to: '/me/orders', icon: <Package size={14} />, label: 'Đơn hàng của tôi' },
                    ].map(it => (
                      <Link key={it.to} to={it.to} onClick={() => setUserMenuOpen(false)}
                        className="fh-user-menu-item"
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-ultra-light)'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}>
                        {it.icon} {it.label}
                      </Link>
                    ))}
                    {user.roles?.includes('ROLE_ADMIN') && (
                      <Link to="/admin" onClick={() => setUserMenuOpen(false)}
                        className="fh-user-menu-admin"
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--primary-ultra-light)'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}>
                        <Grid size={14} /> Trang Admin
                      </Link>
                    )}
                    <button onClick={() => { logout(); setUserMenuOpen(false) }}
                      className="fh-user-menu-logout"
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--danger-light)' }}
                      onMouseLeave={e => { e.currentTarget.style.background = '' }}>
                      <LogOut size={14} /> Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="fh-guest-links">
                <User size={22} />
                <div className="fh-guest-links-inner">
                  <Link to="/login" className="fh-guest-login">Đăng nhập</Link>
                  <span>/</span>
                  <Link to="/register" className="fh-guest-register">Đăng ký</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="fh-category-bar">
        <div className="container fh-category-bar-inner">
          {catList.map(c => (
            <Link key={c.id} to={`/books?category=${c.id}`}
              className="fh-category-bar-link"
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.15)'; e.currentTarget.style.color = '#fff' }}
              onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'rgba(255,255,255,0.9)' }}>
              {c.name}
            </Link>
          ))}
          <Link to="/books" className="fh-category-bar-flash">Flash Sale</Link>
        </div>
      </div>
    </header>
  )
}
