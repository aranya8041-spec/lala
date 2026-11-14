export const LEAVE_TYPES = [
  { value: 'sick', label: 'ลาป่วย' },
  { value: 'personal', label: 'ลากิจ' },
  { value: 'vacation', label: 'ลาพักร้อน' },
  { value: 'maternity', label: 'ลาคลอด' },
  { value: 'other', label: 'ลาอื่น ๆ' }
]
export const STATUS_LABEL = { pending: 'รออนุมัติ', approved: 'อนุมัติแล้ว', rejected: 'ไม่อนุมัติ' }

export const leaveLabel = v => (LEAVE_TYPES.find(t => t.value === v) || {}).label || v

export function fmtDate(s) {
  if (!s) return '-'
  const [y, m, d] = s.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
}
export function fmtDateTime(s) {
  if (!s) return '-'
  return new Date(s.replace(' ', 'T')).toLocaleString('th-TH', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}
