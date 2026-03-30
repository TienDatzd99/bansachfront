import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cartApi, addressApi, orderApi, discountApi } from '../services/api'
import Header from '../components/Header'
import { useToast } from '../contexts/ToastContext'
import { MapPin, Tag, Plus, CreditCard, CheckCircle } from 'lucide-react'

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p)

interface Address { id: number; full_name: string; phone: string; address_line: string; city: string; is_default?: boolean }
interface CartItem { id: number; quantity: number; book: { id: number; title: string; price: number } }

export default function CheckoutPage() {
  const { show } = useToast()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [discountCode, setDiscountCode] = useState('')
  const [discount, setDiscount] = useState<{ id: number; discount_value: number; discount_type: string } | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer'>('cod')
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [newAddr, setNewAddr] = useState({ full_name: '', phone: '', address_line: '', city: '' })

  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: () => cartApi.getMyCart().then(r => r.data) })
  const { data: addresses, refetch: refetchAddr } = useQuery({ queryKey: ['addresses'], queryFn: () => addressApi.getMyAddresses().then(r => r.data) })

  const items: CartItem[] = cart?.items ?? []
  const subtotal = items.reduce((s: number, i: CartItem) => s + i.book.price * i.quantity, 0)
  const shipping = subtotal >= 150000 ? 0 : 30000
  let discountAmount = 0
  if (discount) {
    discountAmount = discount.discount_type === 'percent' ? subtotal * discount.discount_value / 100 : discount.discount_value
    discountAmount = Math.min(discountAmount, subtotal)
  }
  const total = subtotal + shipping - discountAmount

  const applyDiscount = async () => {
    if (!discountCode) return
    try {
      const res = await discountApi.findByCode(discountCode)
      setDiscount(res.data)
      show(`Áp dụng mã giảm giá thành công!`, 'success')
    } catch {
      show('Mã giảm giá không hợp lệ', 'error')
    }
  }

  const addAddrMutation = useMutation({
    mutationFn: () => addressApi.create(newAddr),
    onSuccess: () => { refetchAddr(); setShowAddressForm(false); setNewAddr({ full_name: '', phone: '', address_line: '', city: '' }); show('Đã thêm địa chỉ', 'success') },
    onError: () => show('Lỗi thêm địa chỉ', 'error'),
  })

  const checkoutMutation = useMutation({
    mutationFn: () => orderApi.checkout({
      address_id: selectedAddressId,
      payment_method: paymentMethod,
      discount_code: discount ? discountCode : undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] })
      show('Đặt hàng thành công!', 'success')
      navigate('/me/orders')
    },
    onError: (e: unknown) => {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      show(msg || 'Đặt hàng thất bại', 'error')
    },
  })

  const addrList: Address[] = Array.isArray(addresses) ? addresses : []
  const activeAddr = addrList.find(a => a.id === selectedAddressId) || addrList.find(a => a.is_default) || addrList[0]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header />
      <div className="container" style={{ padding: '24px', maxWidth: 1000 }}>
        <h1 className="page-title" style={{ marginBottom: 24 }}>Thanh toán đơn hàng</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Delivery Address */}
            <div className="card">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><MapPin size={16} color="var(--primary)" /> Địa chỉ giao hàng</h3>
                <button className="btn btn-outline btn-sm" onClick={() => setShowAddressForm(v => !v)}><Plus size={14} /> Thêm địa chỉ</button>
              </div>
              <div style={{ padding: 20 }}>
                {showAddressForm && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16, padding: 16, background: 'var(--bg)', borderRadius: 'var(--radius-md)' }}>
                    <div className="form-group"><label>Họ tên</label><input className="form-control" value={newAddr.full_name} onChange={e => setNewAddr(p => ({ ...p, full_name: e.target.value }))} /></div>
                    <div className="form-group"><label>Số điện thoại</label><input className="form-control" value={newAddr.phone} onChange={e => setNewAddr(p => ({ ...p, phone: e.target.value }))} /></div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Địa chỉ</label><input className="form-control" value={newAddr.address_line} onChange={e => setNewAddr(p => ({ ...p, address_line: e.target.value }))} /></div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}><label>Thành phố</label><input className="form-control" value={newAddr.city} onChange={e => setNewAddr(p => ({ ...p, city: e.target.value }))} /></div>
                    <div style={{ gridColumn: 'span 2', display: 'flex', gap: 10 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => addAddrMutation.mutate()} disabled={addAddrMutation.isPending}>Lưu địa chỉ</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setShowAddressForm(false)}>Huỷ</button>
                    </div>
                  </div>
                )}
                {addrList.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Chưa có địa chỉ. Vui lòng thêm địa chỉ giao hàng.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {addrList.map((a: Address) => (
                      <label key={a.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 14, border: `1.5px solid ${(selectedAddressId === a.id || (!selectedAddressId && a === activeAddr)) ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 'var(--radius-md)', cursor: 'pointer', background: (selectedAddressId === a.id || (!selectedAddressId && a === activeAddr)) ? 'var(--primary-ultra-light)' : '#fff' }}>
                        <input type="radio" name="addr" checked={selectedAddressId === a.id || (!selectedAddressId && a === activeAddr)} onChange={() => setSelectedAddressId(a.id)} style={{ marginTop: 2 }} />
                        <div style={{ fontSize: 14 }}>
                          <div style={{ fontWeight: 600 }}>{a.full_name} · {a.phone}</div>
                          <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{a.address_line}, {a.city}</div>
                          {a.is_default && <span className="badge badge-primary" style={{ marginTop: 6 }}>Mặc định</span>}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Discount Code */}
            <div className="card">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><Tag size={16} color="var(--primary)" /> Mã giảm giá</h3>
              </div>
              <div style={{ padding: 20 }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input className="form-control" placeholder="Nhập mã giảm giá..." value={discountCode} onChange={e => setDiscountCode(e.target.value)} style={{ flex: 1 }} />
                  <button className="btn btn-primary" onClick={applyDiscount}>Áp dụng</button>
                </div>
                {discount && (
                  <div style={{ marginTop: 10, padding: '10px 14px', background: 'var(--success-light)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--success)', fontWeight: 600, fontSize: 14 }}>
                    <CheckCircle size={16} /> Giảm {discount.discount_type === 'percent' ? `${discount.discount_value}%` : formatPrice(discount.discount_value)}
                  </div>
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div className="card">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}><CreditCard size={16} color="var(--primary)" /> Phương thức thanh toán</h3>
              </div>
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[{ value: 'cod', label: 'Thanh toán khi nhận hàng (COD)', icon: '💵' }, { value: 'bank_transfer', label: 'Chuyển khoản ngân hàng', icon: '🏦' }].map(m => (
                  <label key={m.value} style={{ display: 'flex', gap: 12, padding: 14, border: `1.5px solid ${paymentMethod === m.value ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 'var(--radius-md)', cursor: 'pointer', background: paymentMethod === m.value ? 'var(--primary-ultra-light)' : '#fff' }}>
                    <input type="radio" name="pay" checked={paymentMethod === m.value} onChange={() => setPaymentMethod(m.value as 'cod' | 'bank_transfer')} />
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{m.icon} {m.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="card" style={{ position: 'sticky', top: 140 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 16 }}>Đơn hàng ({items.length} sản phẩm)</div>
            <div style={{ padding: '12px 20px', maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map((i: CartItem) => (
                <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-secondary)', flex: 1, marginRight: 10 }}>{i.book.title} x{i.quantity}</span>
                  <span style={{ fontWeight: 600, flexShrink: 0 }}>{formatPrice(i.book.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--text-secondary)' }}><span>Tạm tính</span><span>{formatPrice(subtotal)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--success)' }}><span>Vận chuyển</span><span>{shipping ? formatPrice(shipping) : 'Miễn phí'}</span></div>
              {discountAmount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--danger)' }}><span>Giảm giá</span><span>-{formatPrice(discountAmount)}</span></div>}
              <div className="divider" />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18 }}><span>Tổng</span><span style={{ color: 'var(--primary)' }}>{formatPrice(total)}</span></div>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                onClick={() => checkoutMutation.mutate()} disabled={checkoutMutation.isPending || items.length === 0 || !activeAddr}>
                {checkoutMutation.isPending ? 'Đang xử lý...' : '🎉 Đặt hàng ngay'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
