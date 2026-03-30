import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookApi, categoryApi } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import Modal from '../../components/Modal'
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react'

interface Book { id: number; title: string; price: number; mrp?: number; discount_percent?: number; stock_quantity: number; image_url?: string; author?: { name: string }; category?: { name: string } }

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

const emptyForm = { title: '', description: '', price: '', mrp: '', discount_percent: '', stock_quantity: '', publisher: '', publication_year: '', image_url: '', author_id: '', category_id: '' }

export default function AdminBooksPage() {
  const { show } = useToast()
  const qc = useQueryClient()
  const [modal, setModal] = useState<null | 'create' | 'edit'>(null)
  const [selected, setSelected] = useState<Book | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')

  const { data: books, isLoading } = useQuery({ queryKey: ['books'], queryFn: () => bookApi.findAll().then(r => r.data) })
  const { data: categories } = useQuery({ queryKey: ['categories-public'], queryFn: () => categoryApi.findAll().then(r => r.data) })

  const list = (Array.isArray(books) ? books as Book[] : []).filter(b =>
    !search || b.title.toLowerCase().includes(search.toLowerCase())
  )

  const toPayload = () => ({ ...form, price: Number(form.price), mrp: form.mrp ? Number(form.mrp) : undefined, discount_percent: form.discount_percent ? Number(form.discount_percent) : undefined, stock_quantity: Number(form.stock_quantity), publication_year: form.publication_year ? Number(form.publication_year) : undefined, author_id: Number(form.author_id), category_id: Number(form.category_id) })

  const createMutation = useMutation({
    mutationFn: () => bookApi.create(toPayload()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['books'] }); setModal(null); setForm(emptyForm); show('Tạo sách thành công', 'success') },
    onError: () => show('Lỗi tạo sách', 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: () => bookApi.update(selected!.id, toPayload()),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['books'] }); setModal(null); show('Cập nhật thành công', 'success') },
    onError: () => show('Lỗi cập nhật', 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => bookApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['books'] }); show('Đã xoá sách', 'info') },
    onError: () => show('Không thể xoá sách', 'error'),
  })

  const openEdit = (b: Book) => {
    setSelected(b)
    setForm({ title: b.title, description: '', price: String(b.price), mrp: String(b.mrp || ''), discount_percent: String(b.discount_percent || ''), stock_quantity: String(b.stock_quantity), publisher: '', publication_year: '', image_url: b.image_url || '', author_id: '', category_id: '' })
    setModal('edit')
  }

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Quản lý sách</h1><p className="page-subtitle">{list.length} đầu sách</p></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input className="form-control" placeholder="Tìm sách..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 220 }} />
          <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setModal('create') }}><Plus size={16} /> Thêm sách</button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="table">
            <thead><tr><th>Sách</th><th>Danh mục</th><th>Giá</th><th>Giảm giá</th><th>Kho</th><th>Hành động</th></tr></thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24 }}><div className="spinner" style={{ margin: '0 auto' }} /></td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}><BookOpen size={32} style={{ margin: '0 auto 8px' }} /><br/>Chưa có sách</td></tr>
              ) : list.map(b => (
                <tr key={b.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={b.image_url || `https://picsum.photos/seed/book${b.id}/40/53`} alt="" style={{ width: 36, height: 48, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }} onError={e => { (e.target as HTMLImageElement).src = `https://picsum.photos/seed/book${b.id}/40/53` }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{b.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{b.author?.name}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-gray">{b.category?.name || '—'}</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{formatPrice(b.price)}</td>
                  <td>{b.discount_percent ? <span className="badge badge-danger">{b.discount_percent}%</span> : '—'}</td>
                  <td><span className={`badge ${b.stock_quantity > 10 ? 'badge-success' : b.stock_quantity > 0 ? 'badge-warning' : 'badge-danger'}`}>{b.stock_quantity}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(b)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => { if (confirm('Xoá sách này?')) deleteMutation.mutate(b.id) }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'create' ? 'Thêm sách mới' : 'Chỉnh sửa sách'} size="lg"
        footer={<><button className="btn btn-ghost" onClick={() => setModal(null)}>Huỷ</button><button className="btn btn-primary" onClick={() => modal === 'create' ? createMutation.mutate() : updateMutation.mutate()} disabled={!form.title || !form.price}>Lưu sách</button></>}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Tên sách *</label><input className="form-control" value={form.title} onChange={f('title')} /></div>
          <div className="form-group"><label>Giá bán *</label><input className="form-control" type="number" value={form.price} onChange={f('price')} /></div>
          <div className="form-group"><label>Giá gốc (MRP)</label><input className="form-control" type="number" value={form.mrp} onChange={f('mrp')} /></div>
          <div className="form-group"><label>Giảm giá (%)</label><input className="form-control" type="number" value={form.discount_percent} onChange={f('discount_percent')} /></div>
          <div className="form-group"><label>Số lượng kho</label><input className="form-control" type="number" value={form.stock_quantity} onChange={f('stock_quantity')} /></div>
          <div className="form-group"><label>ID Tác giả</label><input className="form-control" type="number" value={form.author_id} onChange={f('author_id')} /></div>
          <div className="form-group"><label>Danh mục</label>
            <select className="form-control" value={form.category_id} onChange={f('category_id')}>
              <option value="">-- Chọn danh mục --</option>
              {Array.isArray(categories) && categories.map((c: { id: number; name: string }) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label>NXB</label><input className="form-control" value={form.publisher} onChange={f('publisher')} /></div>
          <div className="form-group"><label>Năm XB</label><input className="form-control" type="number" value={form.publication_year} onChange={f('publication_year')} /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>URL hình ảnh</label><input className="form-control" placeholder="https://..." value={form.image_url} onChange={f('image_url')} /></div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Mô tả</label><textarea className="form-control" rows={3} value={form.description} onChange={f('description')} /></div>
        </div>
      </Modal>
    </div>
  )
}
