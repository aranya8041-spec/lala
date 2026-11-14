<template>
  <main class="container page narrow">
    <section class="hero">
      <h1>ตรวจสอบสถานะ</h1>
      <p>ใส่เลขที่ใบลาที่ได้รับหลังส่งใบลา</p>
    </section>

    <form class="card-apple d-flex gap-2" @submit.prevent="search">
      <input v-model="code" class="form-control" placeholder="เช่น LV20261114AB12" required>
      <button class="btn btn-apple flex-shrink-0" :disabled="loading">ค้นหา</button>
    </form>
    <p v-if="error" class="error-text mt-3 text-center">{{ error }}</p>

    <section v-if="item" class="card-apple mt-4">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <div>
          <div class="text-muted-apple small">เลขที่ใบลา</div>
          <div class="fw-semibold fs-5">{{ item.code }}</div>
        </div>
        <StatusBadge :status="item.status" />
      </div>
      <dl class="detail-list">
        <div><dt>ผู้ลา</dt><dd>{{ item.employee_name }} ({{ item.department }})</dd></div>
        <div><dt>ประเภท</dt><dd>{{ leaveLabel(item.leave_type) }}</dd></div>
        <div><dt>ช่วงวันที่ลา</dt><dd>{{ fmtDate(item.start_date) }} – {{ fmtDate(item.end_date) }} ({{ item.days }} วัน)</dd></div>
        <div><dt>เหตุผล</dt><dd>{{ item.reason }}</dd></div>
        <div><dt>ยื่นเมื่อ</dt><dd>{{ fmtDateTime(item.created_at) }}</dd></div>
        <div v-if="item.reviewed_at"><dt>พิจารณาเมื่อ</dt><dd>{{ fmtDateTime(item.reviewed_at) }}</dd></div>
        <div v-if="item.admin_note"><dt>หมายเหตุจากผู้อนุมัติ</dt><dd>{{ item.admin_note }}</dd></div>
      </dl>
    </section>
  </main>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../services/api'
import { fmtDate, fmtDateTime, leaveLabel } from '../constants'
import StatusBadge from '../components/StatusBadge.vue'

const route = useRoute()
const code = ref(route.query.code || '')
const item = ref(null)
const error = ref('')
const loading = ref(false)

async function search() {
  error.value = ''
  item.value = null
  loading.value = true
  try {
    item.value = await api.trackLeave(code.value.trim())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
onMounted(() => { if (code.value) search() })
</script>
