<template>
  <div class="dashboard-page">
    <!-- 欢迎语 -->
    <div class="welcome-section">
      <div class="welcome-content">
        <h1 class="welcome-title">
          欢迎回来，{{ userStore.realName }}
        </h1>
        <p class="welcome-desc">
          {{ welcomeMessage }} | 今天是 {{ today }}
        </p>
      </div>
      <div class="quick-actions">
        <el-button type="primary" @click="$router.push('/matter/list')">
          <el-icon><Plus /></el-icon>
          新增事项
        </el-button>
        <el-button @click="$router.push('/content/list')">
          <el-icon><Document /></el-icon>
          发布内容
        </el-button>
      </div>
    </div>

    <!-- 核心指标卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :lg="6" v-for="card in statCards" :key="card.title">
        <div class="stat-card">
          <div class="stat-icon" :style="{ background: card.bgColor, color: card.color }">
            <el-icon size="24">
              <component :is="card.icon" />
            </el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ formatNumber(card.value) }}</div>
            <div class="stat-label">{{ card.title }}</div>
          </div>
          <div class="stat-trend" :class="card.trend > 0 ? 'up' : 'down'">
            <el-icon>
              <ArrowUp v-if="card.trend > 0" />
              <ArrowDown v-else />
            </el-icon>
            <span>{{ Math.abs(card.trend) }}%</span>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :xs="24" :lg="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>办件量趋势</span>
              <el-radio-group v-model="trendPeriod" size="small">
                <el-radio-button label="week">本周</el-radio-button>
                <el-radio-button label="month">本月</el-radio-button>
                <el-radio-button label="year">全年</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <BaseChart
            type="line"
            :data="trendData"
            :height="320"
          />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>满意度分布</span>
            </div>
          </template>
          <BaseChart
            type="doughnut"
            :data="satisfactionData"
            :height="320"
          />
        </el-card>
      </el-col>
    </el-row>

    <!-- 底部区域 -->
    <el-row :gutter="20" class="bottom-section">
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>待办事项</span>
              <el-link type="primary" @click="$router.push('/matter/list')">查看全部</el-link>
            </div>
          </template>
          <div class="todo-list">
            <div v-for="item in todoList" :key="item.title" class="todo-item">
              <div class="todo-icon" :style="{ background: item.bgColor }">
                <el-icon :color="item.color">
                  <component :is="item.icon" />
                </el-icon>
              </div>
              <div class="todo-info">
                <div class="todo-title">{{ item.title }}</div>
                <div class="todo-count">
                  <span class="count">{{ item.count }}</span>
                  <span class="unit">{{ item.unit }}</span>
                </div>
              </div>
              <el-button type="primary" link @click="handleTodo(item)">
                去处理
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>区域办件分布</span>
            </div>
          </template>
          <BaseChart
            type="bar"
            :data="regionData"
            :height="260"
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  User, Document, List, View,
  ArrowUp, ArrowDown, Plus, Warning, Check, ChatDotRound
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { statisticsApi } from '@/api/statistics'
import { formatNumber } from '@/utils'

const router = useRouter()
const userStore = useUserStore()

// 欢迎语
const hour = new Date().getHours()
const welcomeMessage = computed(() => {
  if (hour < 12) return '上午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const today = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

// 统计数据
const stats = ref({
  totalUsers: 0,
  totalMatters: 0,
  totalContents: 0,
  todayVisits: 0,
  userGrowth: 0,
  matterGrowth: 0,
  contentGrowth: 0,
  visitGrowth: 0,
  pendingMatters: 0,
  pendingFeedbacks: 0,
  pendingAudits: 0
})

const statCards = computed(() => [
  {
    title: '总用户数',
    value: stats.value.totalUsers,
    icon: 'User',
    trend: stats.value.userGrowth,
    color: '#2563eb',
    bgColor: '#dbeafe'
  },
  {
    title: '事项总数',
    value: stats.value.totalMatters,
    icon: 'List',
    trend: stats.value.matterGrowth,
    color: '#10b981',
    bgColor: '#d1fae5'
  },
  {
    title: '内容总数',
    value: stats.value.totalContents,
    icon: 'Document',
    trend: stats.value.contentGrowth,
    color: '#f59e0b',
    bgColor: '#fef3c7'
  },
  {
    title: '今日访问',
    value: stats.value.todayVisits,
    icon: 'View',
    trend: stats.value.visitGrowth,
    color: '#8b5cf6',
    bgColor: '#ede9fe'
  }
])

// 趋势图表
const trendPeriod = ref('month')
const trendData = ref({
  labels: [],
  datasets: [{ name: '办件量', data: [] }]
})

// 满意度数据
const satisfactionData = ref({
  data: [
    { name: '非常满意', value: 0 },
    { name: '满意', value: 0 },
    { name: '一般', value: 0 },
    { name: '不满意', value: 0 }
  ]
})

// 待办列表
const todoList = computed(() => [
  {
    title: '待处理事项',
    count: stats.value.pendingMatters,
    unit: '件',
    icon: 'List',
    color: '#f59e0b',
    bgColor: '#fef3c7',
    path: '/matter/list'
  },
  {
    title: '待回复意见',
    count: stats.value.pendingFeedbacks,
    unit: '条',
    icon: 'ChatDotRound',
    color: '#2563eb',
    bgColor: '#dbeafe',
    path: '/feedback/list'
  },
  {
    title: '待审核内容',
    count: stats.value.pendingAudits,
    unit: '篇',
    icon: 'Check',
    color: '#10b981',
    bgColor: '#d1fae5',
    path: '/content/list'
  }
])

// 区域数据
const regionData = ref({
  labels: [],
  datasets: [{ name: '办件量', data: [] }]
})

// 获取统计数据
const fetchDashboardStats = async () => {
  try {
    const data = await statisticsApi.getDashboardStats()
    stats.value = { ...stats.value, ...data }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 获取趋势数据
const fetchTrendData = async () => {
  try {
    const data = await statisticsApi.getMatterStats({ type: trendPeriod.value })
    trendData.value = {
      labels: data.labels,
      datasets: [{ name: '办件量', data: data.data }]
    }
  } catch (error) {
    console.error('获取趋势数据失败:', error)
  }
}

// 获取满意度数据
const fetchSatisfactionData = async () => {
  try {
    const data = await statisticsApi.getSatisfactionStats()
    satisfactionData.value = {
      data: [
        { name: '非常满意', value: data.verySatisfied },
        { name: '满意', value: data.satisfied },
        { name: '一般', value: data.neutral },
        { name: '不满意', value: data.dissatisfied }
      ]
    }
  } catch (error) {
    console.error('获取满意度数据失败:', error)
  }
}

// 获取区域数据
const fetchRegionData = async () => {
  try {
    const data = await statisticsApi.getRegionDistribution()
    regionData.value = {
      labels: data.map(item => item.name),
      datasets: [{ name: '办件量', data: data.map(item => item.value) }]
    }
  } catch (error) {
    console.error('获取区域数据失败:', error)
  }
}

// 处理待办
const handleTodo = (item) => {
  router.push(item.path)
}

// 监听趋势周期变化
watch(trendPeriod, fetchTrendData)

// 初始化
onMounted(() => {
  fetchDashboardStats()
  fetchTrendData()
  fetchSatisfactionData()
  fetchRegionData()
})
</script>

<style scoped lang="scss">
.dashboard-page {
  padding: 24px;
}

.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 24px;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%);
  border-radius: var(--radius-lg);
  color: #fff;
}

.welcome-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
}

.welcome-desc {
  font-size: 14px;
  opacity: 0.9;
}

.quick-actions {
  display: flex;
  gap: 12px;
}

.stat-cards {
  margin-bottom: 24px;
}

.stat-card {
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s;
  
  &:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 500;
  
  &.up {
    color: var(--success-color);
  }
  
  &.down {
    color: var(--danger-color);
  }
}

.chart-section {
  margin-bottom: 24px;
}

.chart-card {
  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid var(--border-light);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  transition: all 0.3s;
  
  &:hover {
    background: var(--bg-tertiary);
  }
}

.todo-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.todo-info {
  flex: 1;
}

.todo-title {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.todo-count {
  .count {
    font-size: 24px;
    font-weight: 700;
    color: var(--text-primary);
  }
  
  .unit {
    font-size: 14px;
    color: var(--text-secondary);
    margin-left: 4px;
  }
}

@media (max-width: 768px) {
  .welcome-section {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
  
  .stat-cards .el-col {
    margin-bottom: 16px;
  }
}
</style>
