<template>
  <main class="container page">
    <section class="hero">
      <h1>ยื่นใบลาออนไลน์</h1>
      <p>กรอกข้อมูลสั้น ๆ ไม่ต้องเข้าสู่ระบบ แล้วติดตามผลได้ด้วยเลขที่ใบลา</p>
    </section>

    <section v-if="done" class="card-apple success text-center">
      <div class="check">✓</div>
      <h2>ส่งใบลาเรียบร้อย</h2>
      <p class="text-muted-apple mb-3">เก็บเลขที่ใบลานี้ไว้เพื่อตรวจสอบสถานะ</p>
      <div class="code-box">{{ done.code }}</div>
      <p class="text-muted-apple mt-3">รวม {{ done.days }} วัน</p>
      <div class="d-flex gap-2 justify-content-center mt-4 flex-wrap">
        <button class="btn btn-apple-light" @click="copy">{{ copied ? 'คัดลอกแล้ว' : 'คัดลอกเลขที่ใบลา' }}</button>
        <router-link :to="{ name: 'track', query: { code: done.code } }" class="btn btn-apple">ตรวจสอบสถานะ</router-link>
      </div>
      <button class="btn btn-link mt-3" @click="reset">ยื่นใบลาอีกใบ</button>
    </section>

    <form v-else class="card-apple form-card" @submit.prevent="submit">
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label">ชื่อ-นามสกุล</label>
          <input v-model="form.employee_name" class="form-control" required autocomplete="name">
        </div>
        <div class="col-md-6">
          <label class="form-label">รหัสพนักงาน</label>
          <input v-model="form.employee_code" class="form-control" required>
        </div>
        <div class="col-md-6">
          <label class="form-label">แผนก</label>
          <input v-model="form.department" class="form-control" required>
        </div>
        <div class="col-md-6">
          <label class="form-label">เบอร์โทรติดต่อ</label>
          <input v-model="form.phone" class="form-control" required inputmode="tel" autocomplete="tel">
        </div>
        <div class="col-12">
          <label class="form-label">ประเภทการลา</label>
          <div class="segmented">
            <button v-for="t in types" :key="t.value" type="button"
                    :class="{ active: form.leave_type === t.value }"
                    @click="form.leave_type = t.value">{{ t.label }}</button>
          </div>
        </div>
        <div class="col-md-6">
          <label class="form-label">ตั้งแต่วันที่</label>
          <input v-model="form.start_date" type="date" class="form-control" required :min="today">
        </div>
        <div class="col-md-6">
          <label class="form-label">ถึงวันที่</label>
          <input v-model="form.end_date" type="date" class="form-control" required :min="form.start_date || today">
        </div>
        <div v-if="days" class="col-12">
          <div class="days-note">รวมทั้งหมด <strong>{{ days }}</strong> วัน</div>
        </div>
        <div class="col-12">
          <label class="form-label">เหตุผลการลา</label>
          <textarea v-model="form.reason" class="form-control" rows="3" required></textarea>
        </div>
      </div>
      <p v-if="error" class="error-text mt-3 mb-0">{{ error }}</p>
      <button class="btn btn-apple w-100 mt-4" :disabled="loading">{{ loading ? 'กำลังส่ง…' : 'ส่งใบลา' }}</button>
    </form>
  </main>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { api } from '../services/api'
import { LEAVE_TYPES } from '../constants'

const types = LEAVE_TYPES
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const blank = () => ({
  employee_name: '', employee_code: '', department: '', phone: '',
  leave_type: 'personal', start_date: '', end_date: '', reason: ''
})
const form = reactive(blank())
const loading = ref(false)
const error = ref('')
const done = ref(null)
const copied = ref(false)

const days = computed(() => {
  if (!form.start_date || !form.end_date) return 0
  const n = Math.round((new Date(form.end_date) - new Date(form.start_date)) / 86400000) + 1
  return n > 0 ? n : 0
})

async function submit() {
  error.value = ''
  loading.value = true
  try {
    done.value = await api.submitLeave({ ...form })
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
function reset() { Object.assign(form, blank()); done.value = null; copied.value = false }
async function copy() {
  try { await navigator.clipboard.writeText(done.value.code); copied.value = true } catch (e) { /* ignore */ }
}
</script>
