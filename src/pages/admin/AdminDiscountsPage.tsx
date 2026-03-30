import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { discountApi } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import Modal from '../../components/Modal'
import { Plus, Pencil, Trash2, Percent } from 'lucide-react'

interface Discount { id: number; code: string; discount_type: 'percent' | 'fixed'; discount_value: number; min_order_value?: number; max_uses?: number; used_count?: number; is_active?: boolean; expires_at?: string }

const emptyForm = { code: '', discount_type: 'percent', discount_value: '', min_order_value: '', max_uses: '', expires_at: '' }

export default function AdminDiscountsPage() {
  const { show } = useToast()
  const qc = useQueryClient()
  const [modal, setModal] = useState<null | 'create' | 'edit'>(null)
  const [selected, setSelected] = useState<Discount | null>(null)
  const [form, setForm] = useState(emptyForm)

  const { data: discounts, isLoading } = useQuery({ queryKey: ['discounts'], queryFn: () => discountApi.findAll().then(r => r.data) })
  const list: Discount[] = Array.isArray(discounts) ? discounts : []

  const toPayload = () => ({ ...form, discount_value: Number(form.discount_value), min_order_value: form.min_order_value ? Number(form.min_order_value) : undefined, max_uses: form.max_uses ? Number(form.max_uses) : undefined, expires_at: form.expires_at || undefined })

  const createMutation = useMutation({
    mutationFn: () => discountApi.create(toPayload()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['discounts'] }); setModal(null); setForm(emptyForm); show('Tạo mã giảm giá thành công', 'success') },
    onError: () => show('Lỗi tạo mã giảm giá', 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: () => discountApi.update(selected!.id, toPayload()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['discounts'] }); setModal(null); show('Cập nhật thành công', 'success') },
    onError: () => show('Lỗi cập nhật', 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => discountApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['discounts'] }); show('Đã xoá mã giảm giá', 'info') },
    onError: () => show('Lỗi xoá mã', 'error'),
  })

  const openEdit = (d: Discount) => {
    setSelected(d)
    setForm({ code: d.code, discount_type: d.discount_type, discount_value: String(d.discount_value), min_order_value: String(d.min_order_value || ''), max_uses: String(d.max_uses || ''), expires_at: d.expires_at ? d.expires_at.slice(0, 10) : '' })
    setModal('edit')
  }

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Mã giảm giá</h1><p className="page-subtitle">{list.length} mã</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setModal('create') }}><Plus size={16} /> Tạo mã giảm giá</button>
      </div>

      <div className="card">
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead><tr><th>Mã</th><th>Loại</th><th>Giá trị</th><th>Đơn tối thiểu</th><th>Đã dùng</th><th>Hết hạn</th><th>Hành động</th></tr></thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}><Percent size={32} style={{ margin: '0 auto 8px' }} /><br/>Chưa có mã giảm giá</td></tr>
              ) : list.map((d: Discount) => (
                <tr key={d.id}>
                  <td><span style={{ fontWeight: 800, fontFamily: 'monospace', color: 'var(--primary)', background: 'var(--primary-ultra-light)', padding: '3px 10px', borderRadius: 4 }}>{d.code}</span></td>
                  <td><span className="badge badge-gray">{d.discount_type === 'percent' ? 'Phần trăm' : 'Cố định'}</span></td>
                  <td style={{ fontWeight: 700 }}>{d.discount_type === 'percent' ? `${d.discount_value}%` : new Intl.NumberFormat('vi-VN').format(d.discount_value) + 'đ'}</td>
                  <td>{d.min_order_value ? new Intl.NumberFormat('vi-VN').format(d.min_order_value) + 'đ' : '—'}</td>
                  <td>{d.used_count ?? 0}{d.max_uses ? `/${d.max_uses}` : ''}</td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{d.expires_at ? new Date(d.expires_at).toLocaleDateString('vi-VN') : 'Không hết hạn'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(d)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => { if (confirm('Xoá mã này?')) deleteMutation.mutate(d.id) }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'create' ? 'Tạo mã giảm giá' : 'Chỉnh sửa mã'}
        footer={<><button className="btn btn-ghost" onClick={() => setModal(null)}>Huỷ</button><button className="btn btn-primary" onClick={() => modal === 'create' ? createMutation.mutate() : updateMutation.mutate()} disabled={!form.code || !form.discount_value}>Lưu</button></>}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Mã code *</label><input className="form-control" value={form.code} onChange={f('code')} placeholder="VD: GOCART20" style={{ fontWeight: 700, fontFamily: 'monospace', textTransform: 'uppercase' }} /></div>
          <div className="form-group"><label>Loại giảm giá *</label><select className="form-control" value={form.discount_type} onChange={f('discount_type')}><option value="percent">Phần trăm (%)</option><option value="fixed">Số tiền cố định</option></select></div>
          <div className="form-group"><label>Giá trị *</label><input className="form-control" type="number" value={form.discount_value} onChange={f('discount_value')} placeholder={form.discount_type === 'percent' ? '0-100' : 'VNĐ'} /></div>
          <div className="form-group"><label>Đơn tối thiểu (đ)</label><input className="form-control" type="number" value={form.min_order_value} onChange={f('min_order_value')} /></div>
          <div className="form-group"><label>Số lần dùng tối đa</label><input className="form-control" type="number" value={form.max_uses} onChange={f('max_uses')} /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Ngày hết hạn</label><input className="form-control" type="date" value={form.expires_at} onChange={f('expires_at')} /></div>
        </div>
      </Modal>
    </div>
  )
}
