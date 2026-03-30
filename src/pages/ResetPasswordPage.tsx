import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authApi } from '../services/api'
import { useToast } from '../contexts/ToastContext'
import { BookOpen } from 'lucide-react'

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const { show } = useToast()
  const navigate = useNavigate()
  const token = params.get('token') || ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) { show('Mật khẩu xác nhận không khớp', 'error'); return }
    setLoading(true)
    try {
      await authApi.resetPassword({ token, new_password: password })
      show('Đặt lại mật khẩu thành công!', 'success')
      navigate('/login')
    } catch {
      show('Token không hợp lệ hoặc đã hết hạn', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ width: '100%', maxWidth: 420, padding: 40, background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div style={{ background: 'var(--primary-gradient)', borderRadius: 10, padding: 8 }}><BookOpen size={22} color="#fff" /></div>
          <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>GoCart</span>
        </div>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Đặt lại mật khẩu</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Nhập mật khẩu mới cho tài khoản của bạn.</p>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label>Mật khẩu mới</label>
            <input className="form-control" type="password" placeholder="Tối thiểu 6 ký tự" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
          </div>
          <div className="form-group">
            <label>Xác nhận mật khẩu</label>
            <input className="form-control" type="password" placeholder="Nhập lại mật khẩu mới" value={confirm} onChange={e => setConfirm(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ justifyContent: 'center', width: '100%' }}>
            {loading ? 'Đang cập nhật...' : 'Đặt mật khẩu mới'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14 }}>
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>← Quay lại đăng nhập</Link>
        </p>
      </div>
    </div>
  )
}
