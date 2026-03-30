import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { addressApi, sellerRequestApi } from '../services/api'
import Header from '../components/Header'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { User, MapPin, Plus, Trash2, Check, Briefcase } from 'lucide-react'
import Modal from '../components/Modal'

interface Address { id: number; full_name: string; phone: string; address_line: string; city: string; is_default?: boolean }

export default function ProfilePage() {
  const { user } = useAuth()
  const { show } = useToast()
  const qc = useQueryClient()
  const [showAddAddr, setShowAddAddr] = useState(false)
  const [newAddr, setNewAddr] = useState({ full_name: '', phone: '', address_line: '', city: '' })
  const [sellerReason, setSellerReason] = useState('')
  const [showSellerForm, setShowSellerForm] = useState(false)

  const { data: addresses, refetch } = useQuery({ queryKey: ['addresses'], queryFn: () => addressApi.getMyAddresses().then(r => r.data) })
  const { data: sellerStatus } = useQuery({ queryKey: ['seller-status'], queryFn: () => sellerRequestApi.getMyStatus().then(r => r.data) })

  const addMutation = useMutation({
    mutationFn: () => addressApi.create(newAddr),
    onSuccess: () => { refetch(); setShowAddAddr(false); setNewAddr({ full_name: '', phone: '', address_line: '', city: '' }); show('Thêm địa chỉ thành công', 'success') },
    onError: () => show('Lỗi thêm địa chỉ', 'error'),
  })

  const removeMutation = useMutation({
    mutationFn: (id: number) => addressApi.remove(id),
    onSuccess: () => { refetch(); show('Đã xoá địa chỉ', 'info') },
  })

  const setDefaultMutation = useMutation({
    mutationFn: (id: number) => addressApi.setDefault(id),
    onSuccess: () => { refetch(); show('Đã đặt địa chỉ mặc định', 'success') },
  })

  const sellerMutation = useMutation({
    mutationFn: () => sellerRequestApi.create({ reason: sellerReason }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['seller-status'] }); setShowSellerForm(false); show('Gửi yêu cầu thành công!', 'success') },
    onError: () => show('Lỗi gửi yêu cầu', 'error'),
  })

  const addrList: Address[] = Array.isArray(addresses) ? addresses : []

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header />
      <div className="container" style={{ padding: '24px', maxWidth: 800 }}>
        <h1 className="page-title" style={{ marginBottom: 24 }}>Thông tin tài khoản</h1>

        {/* User info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary-ultra-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {user?.image_url ? <img src={user.image_url} alt="" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' }} />
                : <User size={36} color="var(--primary)" />}
            </div>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 800 }}>{user?.full_name || 'Người dùng'}</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>{user?.email}</p>
              {user?.roles?.map(r => <span key={r} className="badge badge-primary" style={{ marginTop: 8, marginRight: 6 }}>{r}</span>)}
            </div>
          </div>
        </div>

        {/* Addresses */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><MapPin size={16} color="var(--primary)" /> Địa chỉ của tôi</h3>
            <button className="btn btn-outline btn-sm" onClick={() => setShowAddAddr(true)}><Plus size={14} /> Thêm địa chỉ</button>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {addrList.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Chưa có địa chỉ nào.</p>
            ) : addrList.map((a: Address) => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: 14, border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 14 }}>
                  <div style={{ fontWeight: 600 }}>{a.full_name} · {a.phone}</div>
                  <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>{a.address_line}, {a.city}</div>
                  {a.is_default && <span className="badge badge-success" style={{ marginTop: 6 }}>Mặc định</span>}
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0, marginLeft: 16 }}>
                  {!a.is_default && <button className="btn btn-ghost btn-sm" onClick={() => setDefaultMutation.mutate(a.id)}><Check size={14} /> Đặt mặc định</button>}
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => removeMutation.mutate(a.id)}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Seller Request */}
        <div className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><Briefcase size={16} color="var(--primary)" /> Trở thành người bán</h3>
          </div>
          <div style={{ padding: 20 }}>
            {sellerStatus?.status === 'pending' && <div className="badge badge-warning" style={{ fontSize: 14, padding: '8px 16px' }}>Yêu cầu đang được xem xét</div>}
            {sellerStatus?.status === 'approved' && <div className="badge badge-success" style={{ fontSize: 14, padding: '8px 16px' }}>Đã được duyệt – Bạn là người bán</div>}
            {sellerStatus?.status === 'rejected' && (
              <div>
                <div className="badge badge-danger" style={{ fontSize: 14, padding: '8px 16px', marginBottom: 12 }}>Yêu cầu bị từ chối</div>
                {sellerStatus.reason && <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Lý do: {sellerStatus.reason}</p>}
              </div>
            )}
            {!sellerStatus && (
              showSellerForm ? (
                <div>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>Mô tả lý do bạn muốn trở thành người bán trên GoCart.</p>
                  <textarea className="form-control" rows={3} placeholder="Lý do muốn trở thành người bán..." value={sellerReason} onChange={e => setSellerReason(e.target.value)} style={{ marginBottom: 12, resize: 'vertical' }} />
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => sellerMutation.mutate()} disabled={sellerMutation.isPending || !sellerReason}>Gửi yêu cầu</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setShowSellerForm(false)}>Huỷ</button>
                  </div>
                </div>
              ) : (
                <div>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 14 }}>Đăng ký để bán sách trên GoCart và tiếp cận hàng triệu khách hàng.</p>
                  <button className="btn btn-primary" onClick={() => setShowSellerForm(true)}><Briefcase size={16} /> Đăng ký ngay</button>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      <Modal open={showAddAddr} onClose={() => setShowAddAddr(false)} title="Thêm địa chỉ mới"
        footer={<><button className="btn btn-ghost" onClick={() => setShowAddAddr(false)}>Huỷ</button><button className="btn btn-primary" onClick={() => addMutation.mutate()} disabled={addMutation.isPending}>Lưu địa chỉ</button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group"><label>Họ tên *</label><input className="form-control" value={newAddr.full_name} onChange={e => setNewAddr(p => ({ ...p, full_name: e.target.value }))} /></div>
          <div className="form-group"><label>Số điện thoại *</label><input className="form-control" value={newAddr.phone} onChange={e => setNewAddr(p => ({ ...p, phone: e.target.value }))} /></div>
          <div className="form-group"><label>Địa chỉ *</label><input className="form-control" value={newAddr.address_line} onChange={e => setNewAddr(p => ({ ...p, address_line: e.target.value }))} /></div>
          <div className="form-group"><label>Thành phố *</label><input className="form-control" value={newAddr.city} onChange={e => setNewAddr(p => ({ ...p, city: e.target.value }))} /></div>
        </div>
      </Modal>
    </div>
  )
}
