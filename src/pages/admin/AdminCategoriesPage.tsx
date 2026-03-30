import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoryApi } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import Modal from '../../components/Modal'
import { Plus, Pencil, Trash2, Tag } from 'lucide-react'

interface Category { id: number; name: string; books?: unknown[] }

export default function AdminCategoriesPage() {
  const { show } = useToast()
  const qc = useQueryClient()
  const [modal, setModal] = useState<null | 'create' | 'edit'>(null)
  const [selected, setSelected] = useState<Category | null>(null)
  const [name, setName] = useState('')

  const { data: categories, isLoading } = useQuery({ queryKey: ['categories-public'], queryFn: () => categoryApi.findAll().then(r => r.data) })
  const list: Category[] = Array.isArray(categories) ? categories : []

  const createMutation = useMutation({
    mutationFn: () => categoryApi.create({ name }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories-public'] }); setModal(null); setName(''); show('Tạo danh mục thành công', 'success') },
    onError: () => show('Lỗi tạo danh mục', 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: () => categoryApi.update(selected!.id, { name }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories-public'] }); setModal(null); show('Cập nhật thành công', 'success') },
    onError: () => show('Lỗi cập nhật', 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoryApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories-public'] }); show('Đã xoá danh mục', 'info') },
    onError: () => show('Không thể xoá (có sách liên quan)', 'error'),
  })

  const openEdit = (c: Category) => { setSelected(c); setName(c.name); setModal('edit') }
  const openCreate = () => { setName(''); setModal('create') }

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Danh mục sách</h1><p className="page-subtitle">{list.length} danh mục</p></div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Thêm danh mục</button>
      </div>

      <div className="card">
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead><tr><th>ID</th><th>Tên danh mục</th><th>Số sách</th><th>Hành động</th></tr></thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 24 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}><Tag size={32} style={{ margin: '0 auto 8px' }} /><br/>Chưa có danh mục</td></tr>
              ) : list.map((c: Category) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>#{c.id}</td>
                  <td><div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}><Tag size={14} color="var(--primary)" />{c.name}</div></td>
                  <td><span className="badge badge-gray">{Array.isArray(c.books) ? c.books.length : '—'} sách</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => { if (confirm('Xoá danh mục này?')) deleteMutation.mutate(c.id) }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'create' ? 'Thêm danh mục' : 'Chỉnh sửa danh mục'} size="sm"
        footer={<><button className="btn btn-ghost" onClick={() => setModal(null)}>Huỷ</button><button className="btn btn-primary" onClick={() => modal === 'create' ? createMutation.mutate() : updateMutation.mutate()} disabled={!name}>Lưu</button></>}>
        <div className="form-group"><label>Tên danh mục *</label><input className="form-control" value={name} onChange={e => setName(e.target.value)} placeholder="Ví dụ: Văn học, Kinh tế..." autoFocus /></div>
      </Modal>
    </div>
  )
}
