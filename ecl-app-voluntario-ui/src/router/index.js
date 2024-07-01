import { createRouter, createWebHistory } from 'vue-router'
import DetailPoint from '../views/DetailPoint.vue'
import Donate from '../views/Donate.vue'
import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import PasswordRecovery from '../views/PasswordRecovery.vue'
import Point from '../views/Point.vue'
import Register from '../views/Register.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'main',
      component: Login
    },
    {
      path: '/donate',
      name: 'donate',
      component: Donate
    },
    {
      path: '/point',
      name: 'point',
      component: Point
    },
    {
      path: '/detail-point/:id',
      name: 'detail-point',
      component: DetailPoint,
      props: true
    },
    {
      path: '/home',
      name: 'home',
      component: Home
    },
    {
      path: '/login',
      name: 'login',
      component: Login
    },
    {
      path: '/register',
      name: 'register',
      component: Register
    },
    {
      path: '/password-recovery',
      name: 'password-recovery',
      component: PasswordRecovery
    },

  ]
})

export default router
