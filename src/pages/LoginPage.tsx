import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { BookOpen, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      show('Đăng nhập thành công!', 'success')
      navigate('/')
    } catch {
      show('Email hoặc mật khẩu không đúng', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      {/* Left panel */}
      <div style={{ flex: 1, background: 'var(--primary-gradient)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32 }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 16, padding: 14 }}><BookOpen size={36} /></div>
          <div>
            <div style={{ fontSize: 36, fontWeight: 900 }}>GoCart</div>
            <div style={{ fontSize: 14, opacity: 0.8 }}>NHÀ SÁCH ONLINE</div>
          </div>
        </div>
        <h2 style={{ fontSize: 28, fontWeight: 800, textAlign: 'center', marginBottom: 16 }}>Chào mừng trở lại!</h2>
        <p style={{ fontSize: 16, opacity: 0.85, textAlign: 'center', maxWidth: 380, lineHeight: 1.7 }}>
          Đăng nhập để tiếp tục mua sắm và khám phá hàng ngàn đầu sách hay.
        </p>
        <div style={{ marginTop: 48, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, width: '100%', maxWidth: 360 }}>
          {['10,000+ Đầu sách', 'Giao hàng nhanh', 'Giá tốt nhất', 'Hỗ trợ 24/7'].map(f => (
            <div key={f} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '14px 16px', fontSize: 14, fontWeight: 600, textAlign: 'center' }}>✓ {f}</div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div style={{ width: 460, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: '#fff' }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Đăng nhập</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32 }}>Chưa có tài khoản? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Đăng ký ngay</Link></p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label>Email</label>
              <input className="form-control" type="email" placeholder="example@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Mật khẩu</label>
              <div style={{ position: 'relative' }}>
                <input className="form-control" type={showPw ? 'text' : 'password'} placeholder="Nhập mật khẩu..." value={password} onChange={e => setPassword(e.target.value)} required style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPw(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Link to="/forgot-password" style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 500 }}>Quên mật khẩu?</Link>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ justifyContent: 'center', width: '100%' }}>
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
