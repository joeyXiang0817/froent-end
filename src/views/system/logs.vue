<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">日志管理</h2>
      <p class="desc">查看系统操作日志，追踪用户行为</p>
    </div>

    <BaseTable
      ref="tableRef"
      :columns="columns"
      :fetchData="fetchLogList"
      :defaultSearchParams="searchParams"
      showSelection
      :showOperation="false"
      cacheForm
      @selection-change="handleSelectionChange"
    >
      <!-- 搜索表单 -->
      <template #search-form="{ form }">
        <el-form-item>
          <el-input
            v-model="form.keyword"
            placeholder="用户名/操作描述"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.type" placeholder="操作类型" clearable>
            <el-option label="登录" value="login" />
            <el-option label="退出" value="logout" />
            <el-option label="创建" value="create" />
            <el-option label="更新" value="update" />
            <el-option label="删除" value="delete" />
            <el-option label="查询" value="query" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.status" placeholder="操作状态" clearable>
            <el-option label="成功" value="success" />
            <el-option label="失败" value="fail" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-date-picker
            v-model="form.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
      </template>

      <!-- 表格操作栏 -->
      <template #table-operations>
        <el-button type="danger" :disabled="!selectedIds.length" @click="handleBatchDelete">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
        <el-button @click="handleClear">
          <el-icon><DeleteFilled /></el-icon>
          清空日志
        </el-button>
        <el-button type="primary" @click="handleExport">
          <el-icon><Download /></el-icon>
          导出日志
        </el-button>
      </template>

      <!-- 自定义列 -->
      <template #type="{ row }">
        <el-tag :type="getTypeType(row.type)" size="small">
          {{ row.typeName }}
        </el-tag>
      </template>

      <template #status="{ row }">
        <el-tag :type="row.status === 'success' ? 'success' : 'danger'" size="small">
          {{ row.statusName }}
        </el-tag>
      </template>

      <template #operation="{ row }">
        <el-button type="primary" link @click="handleView(row)">查看</el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </BaseTable>

    <!-- 日志详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="日志详情"
      width="600px"
    >
      <div v-if="currentLog" class="log-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="操作人">
            {{ currentLog.username }}
          </el-descriptions-item>
          <el-descriptions-item label="操作类型">
            <el-tag :type="getTypeType(currentLog.type)" size="small">
              {{ currentLog.typeName }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="操作模块">
            {{ currentLog.module }}
          </el-descriptions-item>
          <el-descriptions-item label="操作描述">
            {{ currentLog.description }}
          </el-descriptions-item>
          <el-descriptions-item label="IP地址">
            {{ currentLog.ip }}
          </el-descriptions-item>
          <el-descriptions-item label="操作状态">
            <el-tag :type="currentLog.status === 'success' ? 'success' : 'danger'" size="small">
              {{ currentLog.statusName }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="操作时间">
            {{ formatDate(currentLog.createTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, DeleteFilled, Download } from '@element-plus/icons-vue'
import { systemApi } from '@/api/system'
import { formatDate, downloadFile } from '@/utils'

const tableRef = ref(null)
const selectedIds = ref([])

// 搜索参数
const searchParams = reactive({
  keyword: '',
  type: '',
  status: '',
  dateRange: []
})

// 表格列配置
const columns = [
  { prop: 'username', label: '操作人', width: 100 },
  {
    prop: 'type',
    label: '操作类型',
    width: 100,
    slotName: 'type'
  },
  { prop: 'module', label: '操作模块', width: 120 },
  { prop: 'description', label: '操作描述', minWidth: 200, showOverflowTooltip: true },
  { prop: 'ip', label: 'IP地址', width: 130 },
  {
    prop: 'status',
    label: '状态',
    width: 90,
    slotName: 'status'
  },
  {
    prop: 'createTime',
    label: '操作时间',
    width: 180,
    formatter: (row) => formatDate(row.createTime)
  },
  {
    prop: 'operation',
    label: '操作',
    width: 150,
    slotName: 'operation',
    fixed: 'right'
  }
]

// 弹窗相关
const detailVisible = ref(false)
const currentLog = ref(null)

// 获取类型标签样式
const getTypeType = (type) => {
  const types = {
    login: 'success',
    logout: 'info',
    create: 'primary',
    update: 'warning',
    delete: 'danger',
    query: ''
  }
  return types[type] || 'info'
}

// 获取日志列表
const fetchLogList = async (params) => {
  return await systemApi.getLogList(params)
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id)
}

// 查看
const handleView = (row) => {
  currentLog.value = row
  detailVisible.value = true
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除这条日志吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await systemApi.deleteLog(row.id)
    ElMessage.success('删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 条日志吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    ElMessage.success('批量删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 清空日志
const handleClear = () => {
  ElMessageBox.confirm('确定要清空所有日志吗？此操作不可恢复！', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(async () => {
    await systemApi.clearLogs()
    ElMessage.success('日志已清空')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 导出日志
const handleExport = async () => {
  try {
    const blob = await systemApi.exportLogs(searchParams)
    downloadFile(blob, `系统日志_${new Date().toLocaleDateString()}.xlsx`)
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
  }
}
</script>

<style scoped lang="scss">
.log-detail {
  :deep(.el-descriptions__label) {
    width: 100px;
  }
}
</style>
