<template>
  <main class="login-wrap">
    <form class="card-apple login-card" @submit.prevent="submit">
      <h1 class="text-center">เข้าสู่ระบบผู้ดูแล</h1>
      <p class="text-muted-apple text-center mb-4">จัดการและอนุมัติใบลา</p>
      <label class="form-label">ชื่อผู้ใช้</label>
      <input v-model="username" class="form-control mb-3" autocomplete="username" required autofocus>
      <label class="form-label">รหัสผ่าน</label>
      <input v-model="password" type="password" class="form-control" autocomplete="current-password" required>
      <p v-if="error" class="error-text mt-3 mb-0">{{ error }}</p>
      <button class="btn btn-apple w-100 mt-4" :disabled="loading">{{ loading ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ' }}</button>
      <router-link to="/" class="d-block text-center mt-3 small">กลับหน้าหลัก</router-link>
    </form>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, auth } from '../services/api'

const router = useRouter()
const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const r = await api.login({ username: username.value, password: password.value })
    auth.save(r.token, r.name)
    router.push({ name: 'admin' })
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>
