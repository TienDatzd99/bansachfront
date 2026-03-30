import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { BookOpen, Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) { show('Mật khẩu xác nhận không khớp', 'error'); return }
    setLoading(true)
    try {
      await register(form.email, form.password, form.full_name)
      show('Đăng ký thành công! Hãy đăng nhập.', 'success')
      navigate('/login')
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      show(msg || 'Đăng ký thất bại', 'error')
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
          <div><div style={{ fontSize: 36, fontWeight: 900 }}>GoCart</div><div style={{ fontSize: 14, opacity: 0.8 }}>NHÀ SÁCH ONLINE</div></div>
        </div>
        <h2 style={{ fontSize: 28, fontWeight: 800, textAlign: 'center', marginBottom: 16 }}>Tham gia GoCart!</h2>
        <p style={{ fontSize: 16, opacity: 0.85, textAlign: 'center', maxWidth: 380, lineHeight: 1.7 }}>
          Đăng ký tài khoản miễn phí và tận hưởng ưu đãi dành riêng cho thành viên mới.
        </p>
      </div>

      {/* Right form */}
      <div style={{ width: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: '#fff', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8 }}>Tạo tài khoản</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 28 }}>Đã có tài khoản? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Đăng nhập</Link></p>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label>Họ và tên</label>
              <input className="form-control" placeholder="Nguyễn Văn A" value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input className="form-control" type="email" placeholder="example@email.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>Mật khẩu</label>
              <div style={{ position: 'relative' }}>
                <input className="form-control" type={showPw ? 'text' : 'password'} placeholder="Tối thiểu 6 ký tự" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPw(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Xác nhận mật khẩu</label>
              <input className="form-control" type="password" placeholder="Nhập lại mật khẩu" value={form.confirm} onChange={e => setForm(p => ({ ...p, confirm: e.target.value }))} required />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ justifyContent: 'center', width: '100%', marginTop: 4 }}>
              {loading ? 'Đang tạo tài khoản...' : 'Đăng ký miễn phí'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
