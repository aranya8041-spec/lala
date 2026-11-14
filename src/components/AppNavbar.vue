<template>
  <header class="topbar">
    <div class="container d-flex align-items-center justify-content-between">
      <router-link to="/" class="brand">ระบบใบลา</router-link>
      <nav class="d-flex align-items-center gap-4">
        <router-link to="/" class="nav-item-link">ยื่นใบลา</router-link>
        <router-link to="/track" class="nav-item-link">ตรวจสอบสถานะ</router-link>
        <router-link to="/admin/login" class="nav-item-link muted">ผู้ดูแลระบบ</router-link>
      </nav>
    </div>
  </header>
</template>
