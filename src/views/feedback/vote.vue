<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">投票管理</h2>
      <p class="desc">管理网上投票活动，收集公众意见</p>
    </div>

    <BaseTable
      ref="tableRef"
      :columns="columns"
      :fetchData="fetchVoteList"
      :defaultSearchParams="searchParams"
      :showOperation="false"
      cacheForm
      @selection-change="handleSelectionChange"
    >
      <!-- 搜索表单 -->
      <template #search-form="{ form }">
        <el-form-item>
          <el-input
            v-model="form.keyword"
            placeholder="投票标题"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.status" placeholder="投票状态" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已结束" value="ended" />
          </el-select>
        </el-form-item>
      </template>

      <!-- 表格操作栏 -->
      <template #table-operations>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          创建投票
        </el-button>
        <el-button type="danger" :disabled="!selectedIds.length" @click="handleBatchDelete">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
      </template>

      <!-- 自定义列 -->
      <template #status="{ row }">
        <el-tag :type="getStatusType(row.status)" size="small">
          {{ row.statusName }}
        </el-tag>
      </template>

      <template #totalVotes="{ row }">
        <el-progress
          :percentage="Math.min(row.totalVotes / 100, 100)"
          :show-text="false"
          :stroke-width="8"
        />
        <span class="vote-count">{{ formatNumber(row.totalVotes) }} 票</span>
      </template>

      <template #operation="{ row }">
        <el-button type="primary" link @click="handleView(row)">查看</el-button>
        <el-button
          v-if="row.status === 'ongoing'"
          type="warning"
          link
          @click="handleEnd(row)"
        >
          结束
        </el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </BaseTable>

    <!-- 创建/编辑投票弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '创建投票' : '编辑投票'"
      width="700px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="投票标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入投票标题" />
        </el-form-item>
        <el-form-item label="投票说明" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入投票说明"
          />
        </el-form-item>
        <el-form-item label="投票选项" prop="options">
          <div class="options-list">
            <div
              v-for="(option, index) in form.options"
              :key="index"
              class="option-item"
            >
              <el-input v-model="option.text" :placeholder="`选项 ${index + 1}`" />
              <el-button
                v-if="form.options.length > 2"
                type="danger"
                link
                @click="removeOption(index)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <el-button type="primary" link @click="addOption">
              <el-icon><Plus /></el-icon>
              添加选项
            </el-button>
          </div>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间" prop="startTime">
              <el-date-picker
                v-model="form.startTime"
                type="datetime"
                placeholder="选择开始时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" prop="endTime">
              <el-date-picker
                v-model="form.endTime"
                type="datetime"
                placeholder="选择结束时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          保存
        </el-button>
        <el-button type="success" :loading="submitLoading" @click="handleSubmitAndStart">
          保存并发布
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看投票结果弹窗 -->
    <el-dialog
      v-model="resultVisible"
      title="投票结果"
      width="600px"
    >
      <div v-if="currentVote" class="vote-result">
        <h3 class="vote-title">{{ currentVote.title }}</h3>
        <p class="vote-desc">{{ currentVote.description }}</p>
        
        <div class="result-list">
          <div
            v-for="option in currentVote.options"
            :key="option.id"
            class="result-item"
          >
            <div class="result-header">
              <span class="option-text">{{ option.text }}</span>
              <span class="vote-stats">
                <strong>{{ option.votes }}</strong> 票
                <span class="percentage">({{ option.percentage }}%)</span>
              </span>
            </div>
            <el-progress
              :percentage="option.percentage"
              :color="getProgressColor(option.percentage)"
              :stroke-width="16"
            />
          </div>
        </div>
        
        <div class="vote-summary">
          <span>总票数：<strong>{{ formatNumber(currentVote.totalVotes) }}</strong></span>
          <span>投票状态：<el-tag :type="getStatusType(currentVote.status)" size="small">{{ currentVote.statusName }}</el-tag></span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { feedbackApi } from '@/api/feedback'
import { formatNumber, formatDate } from '@/utils'

const tableRef = ref(null)
const selectedIds = ref([])

// 搜索参数
const searchParams = reactive({
  keyword: '',
  status: ''
})

// 表格列配置
const columns = [
  { prop: 'title', label: '投票标题', minWidth: 200, showOverflowTooltip: true },
  {
    prop: 'status',
    label: '状态',
    width: 100,
    slotName: 'status'
  },
  {
    prop: 'totalVotes',
    label: '投票数',
    width: 180,
    slotName: 'totalVotes'
  },
  {
    prop: 'startTime',
    label: '开始时间',
    width: 180,
    formatter: (row) => formatDate(row.startTime)
  },
  {
    prop: 'endTime',
    label: '结束时间',
    width: 180,
    formatter: (row) => row.endTime ? formatDate(row.endTime) : '-'
  },
  {
    prop: 'operation',
    label: '操作',
    width: 200,
    slotName: 'operation',
    fixed: 'right'
  }
]

// 弹窗相关
const dialogVisible = ref(false)
const resultVisible = ref(false)
const dialogType = ref('add')
const submitLoading = ref(false)
const currentVote = ref(null)
const formRef = ref(null)
const form = reactive({
  id: undefined,
  title: '',
  description: '',
  options: [
    { text: '' },
    { text: '' }
  ],
  startTime: null,
  endTime: null
})

const rules = {
  title: [{ required: true, message: '请输入投票标题', trigger: 'blur' }],
  options: [{ required: true, message: '请至少添加两个选项', trigger: 'change' }]
}

// 获取状态标签样式
const getStatusType = (status) => {
  const types = {
    draft: 'info',
    ongoing: 'success',
    ended: ''
  }
  return types[status] || 'info'
}

// 获取进度条颜色
const getProgressColor = (percentage) => {
  if (percentage >= 50) return '#2563eb'
  if (percentage >= 25) return '#f59e0b'
  return '#10b981'
}

// 获取投票列表
const fetchVoteList = async (params) => {
  return await feedbackApi.getVoteList(params)
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id)
}

// 新增
const handleAdd = () => {
  dialogType.value = 'add'
  resetForm()
  dialogVisible.value = true
}

// 查看
const handleView = async (row) => {
  try {
    const data = await feedbackApi.getVoteDetail(row.id)
    currentVote.value = data
    resultVisible.value = true
  } catch (error) {
    console.error('获取投票详情失败:', error)
  }
}

// 结束投票
const handleEnd = (row) => {
  ElMessageBox.confirm(`确定要结束 "${row.title}" 吗？结束后将无法继续投票。`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await feedbackApi.endVote(row.id)
    ElMessage.success('投票已结束')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除 "${row.title}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await feedbackApi.deleteVote(row.id)
    ElMessage.success('删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 个投票吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    ElMessage.success('批量删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 添加选项
const addOption = () => {
  form.options.push({ text: '' })
}

// 删除选项
const removeOption = (index) => {
  form.options.splice(index, 1)
}

// 提交表单
const handleSubmit = async () => {
  await submitForm(false)
}

// 提交并发布
const handleSubmitAndStart = async () => {
  await submitForm(true)
}

const submitForm = async (start = false) => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  // 验证选项
  const validOptions = form.options.filter(o => o.text.trim())
  if (validOptions.length < 2) {
    ElMessage.warning('请至少填写两个选项')
    return
  }

  submitLoading.value = true
  try {
    if (dialogType.value === 'add') {
      await feedbackApi.createVote(form)
      ElMessage.success(start ? '投票已发布' : '创建成功')
    } else {
      await feedbackApi.updateVote(form.id, form)
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    tableRef.value?.refresh()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 重置表单
const resetForm = () => {
  form.id = undefined
  form.title = ''
  form.description = ''
  form.options = [{ text: '' }, { text: '' }]
  form.startTime = null
  form.endTime = null
}
</script>

<style scoped lang="scss">
.options-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-item {
  display: flex;
  gap: 8px;
  
  .el-input {
    flex: 1;
  }
}

.vote-count {
  font-size: 12px;
  color: var(--text-secondary);
  margin-left: 8px;
}

.vote-result {
  .vote-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 8px;
  }
  
  .vote-desc {
    font-size: 14px;
    color: var(--text-secondary);
    margin-bottom: 24px;
  }
  
  .result-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-bottom: 24px;
  }
  
  .result-item {
    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    
    .option-text {
      font-size: 14px;
      color: var(--text-primary);
    }
    
    .vote-stats {
      font-size: 14px;
      color: var(--text-secondary);
      
      strong {
        color: var(--primary-color);
        font-weight: 600;
      }
      
      .percentage {
        margin-left: 4px;
      }
    }
  }
  
  .vote-summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 16px;
    border-top: 1px solid var(--border-light);
    font-size: 14px;
    color: var(--text-secondary);
    
    strong {
      color: var(--text-primary);
    }
  }
}
</style>
