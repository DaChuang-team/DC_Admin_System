import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/login'},
  { path: '/login', name: 'Login',component: () => import('../views/auth/Login.vue')},
  {
    path: '/layout',  // 改为不同的路径
    component: () => import('../layout/MainLayout.vue'),
    children: [
      {
        path:'',
        redirect:'/layout/dashboard'
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/dashboard/Index.vue'),
        meta: { title: '数据仪表盘' }
      },
      {
        path: 'user',
        name: 'User',
        component: () => import('../views/user/Index.vue'),
        meta: { title: '用户管理' }
      },
      {
        path: 'hotel',
        name: 'Hotel',
        component: () => import('../views/hotel/Index.vue'),
        meta: { title: '酒店/民宿管理' }
      },
      {
        path: 'scenic',
        name: 'Scenic',
        component: () => import('../views/scenic/Index.vue'),
        meta: { title: '景点管理' }
      },
      {
        path: 'order',
        name: 'Order',
        component: () => import('../views/order/Index.vue'),
        meta: { title: '订单管理' }
      },
      {
        path: 'content',
        name: 'Content',
        component: () => import('../views/content/Index.vue'),
        meta: { title: '内容管理' }
      },
      {
        path: 'analysis',
        name: 'Analysis',
        component: () => import('../views/analysis/Index.vue'),
        meta: { title: '数据分析' }
      }
    ]
  },
  { path: '/NotFound', name: 'NotFound', meta: { title: '404 Not Found' },component: () => import('../views/auth/NotFound.vue')},
  { path: '/:pathMatch(.*)*',redirect: '/NotFound'}
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 全局路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else {
    next();
  }
});

export default router;