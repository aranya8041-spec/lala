<template>
  <header class="topbar">
    <div class="container d-flex align-items-center justify-content-between">
      <span class="brand">จัดการใบลา</span>
      <div class="d-flex align-items-center gap-3">
        <span class="text-muted-apple small d-none d-sm-inline">{{ adminName }}</span>
        <button class="btn btn-apple-light btn-sm" @click="logout">ออกจากระบบ</button>
      </div>
    </div>
  </header>

  <main class="container page wide">
    <div class="row g-3 mb-4">
      <div v-for="s in cards" :key="s.key" class="col-6 col-md-3">
        <button class="stat-card" :class="{ active: status === s.filter }" @click="setStatus(s.filter)">
          <span class="stat-label">{{ s.label }}</span>
          <span class="stat-value">{{ stats[s.key] }}</span>
        </button>
      </div>
    </div>

    <div class="card-apple p-0 overflow-hidden">
      <div class="p-3 border-bottom-soft">
        <input v-model="q" class="form-control" placeholder="ค้นหาชื่อ แผนก รหัสพนักงาน หรือเลขที่ใบลา" @input="debounced">
      </div>
      <div class="table-responsive">
        <table class="table table-apple align-middle mb-0">
          <thead>
            <tr><th>เลขที่</th><th>ผู้ลา</th><th>ประเภท</th><th>ช่วงวันที่</th><th>สถานะ</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="r in rows" :key="r.id">
              <td class="text-nowrap">{{ r.code }}</td>
              <td>{{ r.employee_name }}<div class="small text-muted-apple">{{ r.department }}</div></td>
              <td class="text-nowrap">{{ leaveLabel(r.leave_type) }}</td>
              <td class="text-nowrap">{{ fmtDate(r.start_date) }} – {{ fmtDate(r.end_date) }}<div class="small text-muted-apple">{{ r.days }} วัน</div></td>
              <td><StatusBadge :status="r.status" /></td>
              <td class="text-end"><button class="btn btn-apple-light btn-sm" @click="open(r)">ดูรายละเอียด</button></td>
            </tr>
            <tr v-if="!loading && !rows.length">
              <td colspan="6" class="text-center text-muted-apple py-5">ไม่พบใบลา</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </main>

  <div v-if="sel" class="overlay" @click.self="sel = null">
    <div class="sheet">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <div>
          <h2 class="mb-1">{{ sel.employee_name }}</h2>
          <div class="text-muted-apple small">{{ sel.code }}</div>
        </div>
        <StatusBadge :status="sel.status" />
      </div>
      <dl class="detail-list">
        <div><dt>รหัส / แผนก</dt><dd>{{ sel.employee_code }} / {{ sel.department }}</dd></div>
        <div><dt>โทรศัพท์</dt><dd>{{ sel.phone }}</dd></div>
        <div><dt>ประเภท</dt><dd>{{ leaveLabel(sel.leave_type) }}</dd></div>
        <div><dt>ช่วงวันที่ลา</dt><dd>{{ fmtDate(sel.start_date) }} – {{ fmtDate(sel.end_date) }} ({{ sel.days }} วัน)</dd></div>
        <div><dt>เหตุผล</dt><dd>{{ sel.reason }}</dd></div>
        <div><dt>ยื่นเมื่อ</dt><dd>{{ fmtDateTime(sel.created_at) }}</dd></div>
        <div v-if="sel.reviewed_by"><dt>พิจารณาโดย</dt><dd>{{ sel.reviewed_by }} ({{ fmtDateTime(sel.reviewed_at) }})</dd></div>
      </dl>
      <label class="form-label mt-3">หมายเหตุถึงผู้ลา (ไม่บังคับ)</label>
      <textarea v-model="note" class="form-control" rows="2"></textarea>
      <p v-if="error" class="error-text mt-2 mb-0">{{ error }}</p>
      <div class="d-flex gap-2 mt-4 flex-wrap">
        <button class="btn btn-approve flex-fill" :disabled="busy" @click="review('approved')">อนุมัติ</button>
        <button class="btn btn-reject flex-fill" :disabled="busy" @click="review('rejected')">ไม่อนุมัติ</button>
      </div>
      <div class="d-flex justify-content-between mt-3">
        <button class="btn btn-link text-danger p-0" :disabled="busy" @click="remove">ลบใบลา</button>
        <button class="btn btn-link p-0" @click="sel = null">ปิด</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, auth } from '../services/api'
import { fmtDate, fmtDateTime, leaveLabel } from '../constants'
import StatusBadge from '../components/StatusBadge.vue'

const router = useRouter()
const adminName = auth.name
const stats = reactive({ total: 0, pending: 0, approved: 0, rejected: 0 })
const cards = [
  { key: 'total', label: 'ทั้งหมด', filter: '' },
  { key: 'pending', label: 'รออนุมัติ', filter: 'pending' },
  { key: 'approved', label: 'อนุมัติแล้ว', filter: 'approved' },
  { key: 'rejected', label: 'ไม่อนุมัติ', filter: 'rejected' }
]
const rows = ref([])
const status = ref('')
const q = ref('')
const loading = ref(true)
const sel = ref(null)
const note = ref('')
const busy = ref(false)
const error = ref('')
let timer

async function load() {
  loading.value = true
  try {
    const [s, list] = await Promise.all([api.stats(), api.leaves(status.value, q.value)])
    Object.assign(stats, s)
    rows.value = list
  } finally {
    loading.value = false
  }
}
function setStatus(s) { status.value = s; load() }
function debounced() { clearTimeout(timer); timer = setTimeout(load, 300) }
function open(r) { sel.value = r; note.value = r.admin_note || ''; error.value = '' }

async function review(s) {
  busy.value = true
  error.value = ''
  try {
    await api.review(sel.value.id, { status: s, admin_note: note.value })
    sel.value = null
    await load()
  } catch (e) { error.value = e.message } finally { busy.value = false }
}
async function remove() {
  if (!confirm('ต้องการลบใบลานี้ใช่หรือไม่?')) return
  busy.value = true
  try {
    await api.remove(sel.value.id)
    sel.value = null
    await load()
  } catch (e) { error.value = e.message } finally { busy.value = false }
}
function logout() { auth.clear(); router.push({ name: 'admin-login' }) }

onMounted(load)
</script>
