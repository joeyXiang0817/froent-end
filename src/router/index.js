import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import Layout from '@/layout/index.vue'

// 路由配置
export const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { hidden: true, title: '登录' }
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/forgot-password/index.vue'),
    meta: { hidden: true, title: '忘记密码' }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    meta: { hidden: true }
  },
  {
    path: '/dashboard',
    component: Layout,
    redirect: '/dashboard/index',
    meta: { title: '首页', icon: 'HomeFilled' },
    children: [
      {
        path: 'index',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '工作台', affix: true, keepAlive: false }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    redirect: '/user/list',
    meta: { title: '用户管理', icon: 'UserFilled' },
    children: [
      {
        path: 'list',
        name: 'UserList',
        component: () => import('@/views/user/index.vue'),
        meta: { title: '用户列表', keepAlive: true, cacheForm: true }
      },
      {
        path: 'roles',
        name: 'UserRoles',
        component: () => import('@/views/user/roles.vue'),
        meta: { title: '角色管理', keepAlive: false }
      }
    ]
  },
  {
    path: '/content',
    component: Layout,
    redirect: '/content/list',
    meta: { title: '内容管理', icon: 'Document' },
    children: [
      {
        path: 'list',
        name: 'ContentList',
        component: () => import('@/views/content/index.vue'),
        meta: { title: '内容列表', keepAlive: true, cacheForm: true }
      },
      {
        path: 'category',
        name: 'ContentCategory',
        component: () => import('@/views/content/category.vue'),
        meta: { title: '分类管理', keepAlive: false }
      }
    ]
  },
  {
    path: '/matter',
    component: Layout,
    redirect: '/matter/list',
    meta: { title: '事项管理', icon: 'List' },
    children: [
      {
        path: 'list',
        name: 'MatterList',
        component: () => import('@/views/matter/index.vue'),
        meta: { title: '事项列表', keepAlive: true, cacheForm: true }
      },
      {
        path: 'category',
        name: 'MatterCategory',
        component: () => import('@/views/matter/category.vue'),
        meta: { title: '事项分类', keepAlive: false }
      }
    ]
  },
  {
    path: '/statistics',
    component: Layout,
    redirect: '/statistics/dashboard',
    meta: { title: '数据统计', icon: 'TrendCharts' },
    children: [
      {
        path: 'dashboard',
        name: 'StatisticsDashboard',
        component: () => import('@/views/statistics/index.vue'),
        meta: { title: '数据概览', keepAlive: false }
      },
      {
        path: 'analysis',
        name: 'StatisticsAnalysis',
        component: () => import('@/views/statistics/analysis.vue'),
        meta: { title: '深度分析', keepAlive: false }
      }
    ]
  },
  {
    path: '/feedback',
    component: Layout,
    redirect: '/feedback/list',
    meta: { title: '意见/投票', icon: 'ChatDotRound' },
    children: [
      {
        path: 'list',
        name: 'FeedbackList',
        component: () => import('@/views/feedback/index.vue'),
        meta: { title: '意见管理', keepAlive: true, cacheForm: true }
      },
      {
        path: 'vote',
        name: 'VoteList',
        component: () => import('@/views/feedback/vote.vue'),
        meta: { title: '投票管理', keepAlive: true, cacheForm: true }
      }
    ]
  },
  {
    path: '/system',
    component: Layout,
    redirect: '/system/settings',
    meta: { title: '系统设置', icon: 'Setting' },
    children: [
      {
        path: 'settings',
        name: 'SystemSettings',
        component: () => import('@/views/system/settings.vue'),
        meta: { title: '基础设置', keepAlive: false }
      },
      {
        path: 'logs',
        name: 'SystemLogs',
        component: () => import('@/views/system/logs.vue'),
        meta: { title: '日志管理', keepAlive: true, cacheForm: true }
      },
      {
        path: 'security',
        name: 'SystemSecurity',
        component: () => import('@/views/system/security.vue'),
        meta: { title: '安全策略', keepAlive: false }
      }
    ]
  },
  // 404 页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { hidden: true, title: '404' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  
  // 设置页面标题
  document.title = to.meta?.title ? `${to.meta.title} - 政府服务管理平台` : '政府服务管理平台'
  
  // 白名单
  const whiteList = ['/login', '/forgot-password']
  
  if (userStore.token) {
    if (to.path === '/login') {
      next('/')
    } else {
      // 如果没有用户信息，先获取
      if (!userStore.userInfo) {
        try {
          await userStore.fetchUserInfo()
          next()
        } catch (error) {
          await userStore.logout()
          next('/login')
        }
      } else {
        next()
      }
    }
  } else {
    if (whiteList.includes(to.path)) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router
