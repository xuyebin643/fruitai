import { createRouter, createWebHistory } from 'vue-router';
import LoginPage from '../components/LoginPage.vue';
import MainLayout from '../layouts/MainLayout.vue';
import Statistics from '../views/Statistics.vue';
import Fruits from '../views/Fruits.vue';
import Suppliers from '../views/Suppliers.vue';
import Orders from '../views/Orders.vue';
import Complaints from '../views/Complaints.vue';
import Profile from '../views/Profile.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginPage
  },
  {
    path: '/',
    component: MainLayout,
    redirect: '/statistics',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'statistics',
        name: 'Statistics',
        component: Statistics
      },
      {
        path: 'fruits',
        name: 'Fruits',
        component: Fruits
      },
      {
        path: 'suppliers',
        name: 'Suppliers',
        component: Suppliers
      },
      {
        path: 'orders',
        name: 'Orders',
        component: Orders
      },
      {
        path: 'complaints',
        name: 'Complaints',
        component: Complaints
      },
      {
        path: 'profile',
        name: 'Profile',
        component: Profile
      }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫：检查登录状态
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('user');
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login');
  } else if (to.path === '/login' && isAuthenticated) {
    next('/');
  } else {
    next();
  }
});

export default router;
