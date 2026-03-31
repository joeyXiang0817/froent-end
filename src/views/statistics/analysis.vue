<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">深度分析</h2>
      <p class="desc">多维度数据分析，洞察业务趋势</p>
    </div>

    <!-- 时间筛选 -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="分析维度">
          <el-select v-model="filterForm.dimension" placeholder="请选择">
            <el-option label="办件量" value="matter" />
            <el-option label="用户行为" value="user" />
            <el-option label="满意度" value="satisfaction" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAnalyze">
            <el-icon><DataAnalysis /></el-icon>
            开始分析
          </el-button>
          <el-button @click="handleExport">
            <el-icon><Download /></el-icon>
            导出报告
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 趋势对比 -->
    <el-card class="chart-card">
      <template #header>
        <div class="card-header">
          <span>趋势对比分析</span>
          <el-radio-group v-model="compareType" size="small">
            <el-radio-button label="day">按日</el-radio-button>
            <el-radio-button label="week">按周</el-radio-button>
            <el-radio-button label="month">按月</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <BaseChart
        type="line"
        :data="trendData"
        :height="400"
        showToolbox
      />
    </el-card>

    <!-- 数据表格 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>详细数据</span>
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            layout="total, prev, pager, next"
            small
          />
        </div>
      </template>
      <el-table :data="tableData" v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="visits" label="访问量" width="120" />
        <el-table-column prop="matters" label="办件量" width="120" />
        <el-table-column prop="users" label="新用户" width="120" />
        <el-table-column prop="satisfaction" label="满意度" width="120">
          <template #default="{ row }">
            <el-progress
              :percentage="row.satisfaction"
              :color="getProgressColor(row.satisfaction)"
              :show-text="true"
            />
          </template>
        </el-table-column>
        <el-table-column prop="conversion" label="转化率" width="120">
          <template #default="{ row }">
            <span :class="{ 'text-success': row.conversion >= 5, 'text-warning': row.conversion < 5 }">
              {{ row.conversion }}%
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { DataAnalysis, Download } from '@element-plus/icons-vue'
import { statisticsApi } from '@/api/statistics'

const filterForm = reactive({
  dateRange: [],
  dimension: 'matter'
})

const compareType = ref('day')
const loading = ref(false)

// 趋势数据
const trendData = ref({
  labels: [],
  datasets: [
    { name: '访问量', data: [] },
    { name: '办件量', data: [] },
    { name: '新用户', data: [] }
  ]
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref([])

// 获取进度条颜色
const getProgressColor = (percentage) => {
  if (percentage >= 90) return '#10b981'
  if (percentage >= 80) return '#f59e0b'
  return '#ef4444'
}

// 获取趋势数据
const fetchTrendData = async () => {
  try {
    const data = await statisticsApi.getTrendData({ days: 30 })
    trendData.value = data
  } catch (error) {
    console.error('获取趋势数据失败:', error)
  }
}

// 获取表格数据
const fetchTableData = async () => {
  loading.value = true
  try {
    // 模拟数据
    tableData.value = Array.from({ length: 10 }, (_, i) => ({
      date: `2024-01-${String(i + 1).padStart(2, '0')}`,
      visits: Math.floor(Math.random() * 5000) + 1000,
      matters: Math.floor(Math.random() * 500) + 50,
      users: Math.floor(Math.random() * 200) + 20,
      satisfaction: Math.floor(Math.random() * 20) + 80,
      conversion: (Math.random() * 10 + 2).toFixed(2)
    }))
    pagination.total = 30
  } catch (error) {
    console.error('获取表格数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 分析
const handleAnalyze = () => {
  fetchTrendData()
  fetchTableData()
}

// 导出
const handleExport = () => {
  console.log('导出报告')
}

onMounted(() => {
  fetchTrendData()
  fetchTableData()
})
</script>

<style scoped lang="scss">
.filter-card {
  margin-bottom: 24px;
}

.chart-card {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
}

.text-success {
  color: var(--success-color);
}

.text-warning {
  color: var(--warning-color);
}
</style>
