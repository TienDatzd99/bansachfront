import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '../services/api'
import { useToast } from '../contexts/ToastContext'
import { BookOpen, Mail } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const { show } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.forgotPassword(email)
      setSent(true)
      show('Email khôi phục đã được gửi!', 'success')
    } catch {
      show('Email không tồn tại trong hệ thống', 'error')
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
        {sent ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <Mail size={60} color="var(--success)" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>Kiểm tra email của bạn</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Chúng tôi đã gửi đường dẫn khôi phục mật khẩu đến <b>{email}</b></p>
            <Link to="/login" className="btn btn-primary" style={{ justifyContent: 'center', width: '100%' }}>Quay lại đăng nhập</Link>
          </div>
        ) : (
          <>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Quên mật khẩu?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Nhập email của bạn và chúng tôi sẽ gửi link khôi phục mật khẩu.</p>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label>Email đăng ký</label>
                <input className="form-control" type="email" placeholder="example@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ justifyContent: 'center', width: '100%' }}>
                {loading ? 'Đang gửi...' : 'Gửi email khôi phục'}
              </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14 }}>
              <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>← Quay lại đăng nhập</Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
