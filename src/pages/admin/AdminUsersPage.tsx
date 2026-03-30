import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userApi } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import Modal from '../../components/Modal'
import { Plus, Pencil, Trash2, Users } from 'lucide-react'

interface User { id: number; email: string; full_name?: string; phone?: string; roles?: string[] }

export default function AdminUsersPage() {
  const { show } = useToast()
  const qc = useQueryClient()
  const [modal, setModal] = useState<null | 'create' | 'edit'>(null)
  const [selected, setSelected] = useState<User | null>(null)
  const [form, setForm] = useState({ email: '', password: '', full_name: '', phone: '' })

  const { data: users, isLoading } = useQuery({ queryKey: ['users'], queryFn: () => userApi.findAll().then(r => r.data) })
  const list: User[] = Array.isArray(users) ? users : []

  const createMutation = useMutation({
    mutationFn: () => userApi.create(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); setModal(null); setForm({ email: '', password: '', full_name: '', phone: '' }); show('Tạo người dùng thành công', 'success') },
    onError: () => show('Lỗi tạo người dùng', 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: () => userApi.update(selected!.id, { full_name: form.full_name, phone: form.phone }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); setModal(null); show('Cập nhật thành công', 'success') },
    onError: () => show('Lỗi cập nhật', 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); show('Đã xoá người dùng', 'info') },
    onError: () => show('Không thể xoá', 'error'),
  })

  const openEdit = (u: User) => { setSelected(u); setForm({ email: u.email, password: '', full_name: u.full_name || '', phone: u.phone || '' }); setModal('edit') }
  const openCreate = () => { setForm({ email: '', password: '', full_name: '', phone: '' }); setModal('create') }

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Người dùng</h1><p className="page-subtitle">{list.length} tài khoản</p></div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Thêm người dùng</button>
      </div>

      <div className="card">
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead><tr><th>ID</th><th>Tên</th><th>Email</th><th>SĐT</th><th>Vai trò</th><th>Hành động</th></tr></thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}><Users size={32} style={{ margin: '0 auto 8px' }} /><br/>Chưa có người dùng</td></tr>
              ) : list.map((u: User) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>#{u.id}</td>
                  <td style={{ fontWeight: 600 }}>{u.full_name || '—'}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td>{u.roles?.map(r => <span key={r} className={`badge ${r === 'ROLE_ADMIN' ? 'badge-primary' : 'badge-gray'}`}>{r}</span>)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => { if (confirm('Xoá người dùng này?')) deleteMutation.mutate(u.id) }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'create' ? 'Thêm người dùng' : 'Chỉnh sửa người dùng'}
        footer={<><button className="btn btn-ghost" onClick={() => setModal(null)}>Huỷ</button><button className="btn btn-primary" onClick={() => modal === 'create' ? createMutation.mutate() : updateMutation.mutate()} disabled={createMutation.isPending || updateMutation.isPending}>Lưu</button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group"><label>Họ tên</label><input className="form-control" value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} /></div>
          <div className="form-group"><label>Email *</label><input className="form-control" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} disabled={modal === 'edit'} /></div>
          {modal === 'create' && <div className="form-group"><label>Mật khẩu *</label><input className="form-control" type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} /></div>}
          <div className="form-group"><label>Số điện thoại</label><input className="form-control" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
        </div>
      </Modal>
    </div>
  )
}
