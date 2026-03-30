import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { sellerRequestApi } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import Modal from '../../components/Modal'
import { CheckCircle, XCircle, Eye, UserCheck } from 'lucide-react'

interface SellerRequest { id: number; status: 'pending' | 'approved' | 'rejected'; reason?: string; reject_reason?: string; created_at?: string; user?: { id: number; email: string; full_name?: string } }

const statusConf: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Chờ duyệt', cls: 'badge-warning' },
  approved: { label: 'Đã duyệt', cls: 'badge-success' },
  rejected: { label: 'Từ chối', cls: 'badge-danger' },
}

export default function AdminSellerRequestsPage() {
  const { show } = useToast()
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [rejectModal, setRejectModal] = useState<SellerRequest | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const { data, isLoading } = useQuery({ queryKey: ['seller-requests', statusFilter], queryFn: () => sellerRequestApi.getAdminList(statusFilter as 'pending' | 'approved' | 'rejected' | undefined).then(r => r.data) })
  const list: SellerRequest[] = Array.isArray(data) ? data : []

  const approveMutation = useMutation({
    mutationFn: (id: number) => sellerRequestApi.approve(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['seller-requests'] }); show('Đã duyệt yêu cầu', 'success') },
    onError: () => show('Lỗi duyệt yêu cầu', 'error'),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => sellerRequestApi.reject(id, reason),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['seller-requests'] }); setRejectModal(null); setRejectReason(''); show('Đã từ chối yêu cầu', 'info') },
    onError: () => show('Lỗi từ chối yêu cầu', 'error'),
  })

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Yêu cầu trở thành người bán</h1><p className="page-subtitle">{list.length} yêu cầu</p></div>
        <select className="form-control" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 180 }}>
          <option value="">Tất cả</option>
          <option value="pending">Chờ duyệt</option>
          <option value="approved">Đã duyệt</option>
          <option value="rejected">Từ chối</option>
        </select>
      </div>

      <div className="card">
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead><tr><th>#</th><th>Người dùng</th><th>Email</th><th>Ngày gửi</th><th>Lý do</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}><UserCheck size={32} style={{ margin: '0 auto 8px' }} /><br/>Không có yêu cầu</td></tr>
              ) : list.map((r: SellerRequest) => {
                const st = statusConf[r.status] || { label: r.status, cls: 'badge-gray' }
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 700 }}>#{r.id}</td>
                    <td style={{ fontWeight: 600 }}>{r.user?.full_name || '—'}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.user?.email}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.created_at ? new Date(r.created_at).toLocaleDateString('vi-VN') : '—'}</td>
                    <td style={{ maxWidth: 200 }}>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason || '—'}</p>
                    </td>
                    <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                    <td>
                      {r.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-sm" style={{ background: 'var(--success-light)', color: 'var(--success)', border: 'none' }} onClick={() => { if (confirm('Duyệt yêu cầu này?')) approveMutation.mutate(r.id) }} disabled={approveMutation.isPending}>
                            <CheckCircle size={14} /> Duyệt
                          </button>
                          <button className="btn btn-sm" style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: 'none' }} onClick={() => { setRejectModal(r); setRejectReason('') }}>
                            <XCircle size={14} /> Từ chối
                          </button>
                        </div>
                      ) : r.status === 'rejected' && r.reject_reason ? (
                        <button className="btn btn-ghost btn-sm" title={r.reject_reason}><Eye size={14} /> Lý do</button>
                      ) : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={rejectModal !== null} onClose={() => setRejectModal(null)} title="Từ chối yêu cầu" size="sm"
        footer={<><button className="btn btn-ghost" onClick={() => setRejectModal(null)}>Huỷ</button><button className="btn btn-danger" onClick={() => rejectMutation.mutate({ id: rejectModal!.id, reason: rejectReason })} disabled={!rejectReason || rejectMutation.isPending}>Xác nhận từ chối</button></>}>
        <div className="form-group">
          <label>Lý do từ chối *</label>
          <textarea className="form-control" rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Nhập lý do từ chối..." />
        </div>
      </Modal>
    </div>
  )
}
