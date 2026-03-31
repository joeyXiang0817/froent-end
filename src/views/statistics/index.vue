<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">数据统计</h2>
      <p class="desc">查看平台运行数据，如办件量、用户活跃度、满意度等</p>
    </div>

    <!-- 核心指标 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6" v-for="stat in coreStats" :key="stat.title">
        <div class="stat-card" :style="{ borderLeftColor: stat.color }">
          <div class="stat-icon" :style="{ background: stat.bgColor, color: stat.color }">
            <el-icon size="28">
              <component :is="stat.icon" />
            </el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ formatNumber(stat.value) }}</div>
            <div class="stat-title">{{ stat.title }}</div>
            <div class="stat-change" :class="stat.change >= 0 ? 'up' : 'down'">
              <el-icon><ArrowUp v-if="stat.change >= 0" /><ArrowDown v-else /></el-icon>
              <span>{{ Math.abs(stat.change) }}%</span>
              <span class="compare">环比</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>办件量统计</span>
              <el-radio-group v-model="matterPeriod" size="small">
                <el-radio-button label="week">本周</el-radio-button>
                <el-radio-button label="month">本月</el-radio-button>
                <el-radio-button label="year">全年</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <BaseChart
            type="bar"
            :data="matterData"
            :height="300"
          />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>用户活跃度趋势</span>
            </div>
          </template>
          <BaseChart
            type="line"
            :data="activityData"
            :height="300"
          />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>满意度评价分布</span>
            </div>
          </template>
          <BaseChart
            type="pie"
            :data="satisfactionData"
            :height="300"
          />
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
            :height="300"
          />
        </el-card>
      </el-col>
    </el-row>

    <!-- 满意度维度分析 -->
    <el-card class="dimension-card">
      <template #header>
        <div class="card-header">
          <span>满意度维度分析</span>
          <span class="overall-score">
            综合评分: <strong>{{ overallScore }}</strong>
          </span>
        </div>
      </template>
      <el-row :gutter="40">
        <el-col :xs="24" :lg="12">
          <div class="dimension-list">
            <div
              v-for="item in dimensionList"
              :key="item.name"
              class="dimension-item"
            >
              <div class="dimension-header">
                <span class="dimension-name">{{ item.name }}</span>
                <span class="dimension-score">{{ item.score }}分</span>
              </div>
              <el-progress
                :percentage="item.score"
                :color="getScoreColor(item.score)"
                :stroke-width="16"
                :show-text="false"
              />
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :lg="12">
          <BaseChart
            type="radar"
            :data="radarData"
            :height="300"
          />
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  Document, User, ChatDotRound, View,
  ArrowUp, ArrowDown
} from '@element-plus/icons-vue'
import { statisticsApi } from '@/api/statistics'
import { formatNumber } from '@/utils'

// 核心指标
const coreStats = ref([
  { title: '本月办件量', value: 3256, change: 12.5, icon: 'Document', color: '#2563eb', bgColor: '#dbeafe' },
  { title: '活跃用户', value: 8921, change: 8.3, icon: 'User', color: '#10b981', bgColor: '#d1fae5' },
  { title: '满意度评价', value: 456, change: -2.1, icon: 'ChatDotRound', color: '#f59e0b', bgColor: '#fef3c7' },
  { title: '页面访问量', value: 12890, change: 15.7, icon: 'View', color: '#8b5cf6', bgColor: '#ede9fe' }
])

// 办件量统计
const matterPeriod = ref('month')
const matterData = ref({
  labels: [],
  datasets: [{ name: '办件量', data: [] }]
})

// 用户活跃度
const activityData = ref({
  labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  datasets: [
    { name: '日活跃用户', data: [] },
    { name: '新用户', data: [] }
  ]
})

// 满意度数据
const satisfactionData = ref({
  data: [
    { name: '非常满意', value: 45 },
    { name: '满意', value: 35 },
    { name: '一般', value: 15 },
    { name: '不满意', value: 5 }
  ]
})

// 区域数据
const regionData = ref({
  labels: [],
  datasets: [{ name: '办件量', data: [] }]
})

// 满意度维度
const overallScore = ref(92.5)
const dimensionList = ref([
  { name: '服务态度', score: 94 },
  { name: '办事效率', score: 88 },
  { name: '流程便捷', score: 91 },
  { name: '结果满意', score: 93 },
  { name: '环境设施', score: 89 }
])

// 雷达图数据
const radarData = computed(() => ({
  indicators: dimensionList.value.map(item => ({
    name: item.name,
    max: 100
  })),
  data: [{
    name: '当前评分',
    value: dimensionList.value.map(item => item.score)
  }]
}))

// 获取分数颜色
const getScoreColor = (score) => {
  if (score >= 90) return '#10b981'
  if (score >= 80) return '#f59e0b'
  return '#ef4444'
}

// 获取办件量数据
const fetchMatterStats = async () => {
  try {
    const data = await statisticsApi.getMatterStats({ type: matterPeriod.value })
    matterData.value = {
      labels: data.labels,
      datasets: [{ name: '办件量', data: data.data }]
    }
  } catch (error) {
    console.error('获取办件量数据失败:', error)
  }
}

// 获取用户活跃度数据
const fetchActivityStats = async () => {
  try {
    const data = await statisticsApi.getUserActivityStats()
    activityData.value = {
      labels: data.trend.labels,
      datasets: [
        { name: '日活跃用户', data: data.trend.data },
        { name: '新用户', data: data.trend.data.map(v => Math.floor(v * 0.3)) }
      ]
    }
  } catch (error) {
    console.error('获取活跃度数据失败:', error)
  }
}

// 获取满意度数据
const fetchSatisfactionStats = async () => {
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
    overallScore.value = data.overall
    dimensionList.value = data.dimensions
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

// 监听周期变化
watch(matterPeriod, fetchMatterStats)

onMounted(() => {
  fetchMatterStats()
  fetchActivityStats()
  fetchSatisfactionStats()
  fetchRegionData()
})
</script>

<style scoped lang="scss">
.stat-row {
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
  border-left: 4px solid;
}

.stat-icon {
  width: 60px;
  height: 60px;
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

.stat-title {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  
  &.up {
    color: var(--success-color);
  }
  
  &.down {
    color: var(--danger-color);
  }
  
  .compare {
    color: var(--text-tertiary);
    font-weight: normal;
  }
}

.chart-row {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
}

.overall-score {
  font-size: 14px;
  color: var(--text-secondary);
  
  strong {
    font-size: 20px;
    color: var(--primary-color);
  }
}

.dimension-card {
  :deep(.el-card__body) {
    padding: 30px;
  }
}

.dimension-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.dimension-item {
  .dimension-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  
  .dimension-name {
    font-size: 14px;
    color: var(--text-secondary);
  }
  
  .dimension-score {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
  }
}
</style>
