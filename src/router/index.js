import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '../services/api'

const routes = [
  { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
  { path: '/track', name: 'track', component: () => import('../views/TrackView.vue') },
  { path: '/admin/login', name: 'admin-login', component: () => import('../views/AdminLogin.vue') },
  { path: '/admin', name: 'admin', component: () => import('../views/AdminDashboard.vue'), meta: { requiresAuth: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach(to => {
  if (to.meta.requiresAuth && !auth.token) return { name: 'admin-login' }
  if (to.name === 'admin-login' && auth.token) return { name: 'admin' }
})

export default router
