<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">意见管理</h2>
      <p class="desc">处理公众提交的意见建议，及时回应群众关切</p>
    </div>

    <BaseTable
      ref="tableRef"
      :columns="columns"
      :fetchData="fetchFeedbackList"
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
            placeholder="标题关键词"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.type" placeholder="意见类型" clearable>
            <el-option label="意见建议" value="suggestion" />
            <el-option label="投诉举报" value="complaint" />
            <el-option label="表扬感谢" value="praise" />
            <el-option label="咨询求助" value="consult" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.status" placeholder="处理状态" clearable>
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已解决" value="resolved" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
      </template>

      <!-- 表格操作栏 -->
      <template #table-operations>
        <el-button type="danger" :disabled="!selectedIds.length" @click="handleBatchDelete">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
      </template>

      <!-- 自定义列 -->
      <template #type="{ row }">
        <el-tag :type="getTypeType(row.type)" size="small">
          {{ row.typeName }}
        </el-tag>
      </template>

      <template #status="{ row }">
        <el-tag :type="getStatusType(row.status)" size="small">
          {{ row.statusName }}
        </el-tag>
      </template>

      <template #operation="{ row }">
        <el-button type="primary" link @click="handleView(row)">查看</el-button>
        <el-button
          v-if="row.status === 'pending' || row.status === 'processing'"
          type="success"
          link
          @click="handleReply(row)"
        >
          回复
        </el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </BaseTable>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="意见详情"
      width="700px"
    >
      <div v-if="currentFeedback" class="feedback-detail">
        <div class="detail-header">
          <h3 class="detail-title">{{ currentFeedback.title }}</h3>
          <div class="detail-meta">
            <el-tag :type="getTypeType(currentFeedback.type)" size="small">
              {{ currentFeedback.typeName }}
            </el-tag>
            <el-tag :type="getStatusType(currentFeedback.status)" size="small">
              {{ currentFeedback.statusName }}
            </el-tag>
          </div>
        </div>
        
        <div class="detail-info">
          <div class="info-item">
            <span class="label">提交人：</span>
            <span>{{ currentFeedback.submitter }}</span>
          </div>
          <div class="info-item">
            <span class="label">联系电话：</span>
            <span>{{ currentFeedback.phone }}</span>
          </div>
          <div class="info-item">
            <span class="label">提交时间：</span>
            <span>{{ formatDate(currentFeedback.submitTime) }}</span>
          </div>
        </div>
        
        <div class="detail-content">
          <div class="section-title">意见内容</div>
          <div class="content-text">{{ currentFeedback.content }}</div>
        </div>
        
        <div v-if="currentFeedback.reply" class="detail-reply">
          <div class="section-title">回复内容</div>
          <div class="reply-box">
            <p>{{ currentFeedback.reply }}</p>
            <div class="reply-meta">
              <span>回复人：{{ currentFeedback.replyBy }}</span>
              <span>回复时间：{{ formatDate(currentFeedback.replyTime) }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 回复弹窗 -->
    <el-dialog
      v-model="replyVisible"
      title="回复意见"
      width="600px"
    >
      <div v-if="currentFeedback" class="reply-preview">
        <div class="preview-title">{{ currentFeedback.title }}</div>
        <div class="preview-content">{{ currentFeedback.content }}</div>
      </div>
      <el-form :model="replyForm" label-width="80px">
        <el-form-item label="回复内容" prop="reply">
          <el-input
            v-model="replyForm.reply"
            type="textarea"
            :rows="5"
            placeholder="请输入回复内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyVisible = false">取消</el-button>
        <el-button type="primary" :loading="replyLoading" @click="handleSubmitReply">
          提交回复
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete } from '@element-plus/icons-vue'
import { feedbackApi } from '@/api/feedback'
import { formatDate } from '@/utils'

const tableRef = ref(null)
const selectedIds = ref([])

// 搜索参数
const searchParams = reactive({
  keyword: '',
  type: '',
  status: ''
})

// 表格列配置
const columns = [
  { prop: 'title', label: '标题', minWidth: 200, showOverflowTooltip: true },
  {
    prop: 'type',
    label: '类型',
    width: 100,
    slotName: 'type'
  },
  { prop: 'submitter', label: '提交人', width: 100 },
  { prop: 'phone', label: '联系电话', width: 130 },
  {
    prop: 'status',
    label: '状态',
    width: 100,
    slotName: 'status'
  },
  {
    prop: 'submitTime',
    label: '提交时间',
    width: 180,
    formatter: (row) => formatDate(row.submitTime)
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
const detailVisible = ref(false)
const replyVisible = ref(false)
const replyLoading = ref(false)
const currentFeedback = ref(null)
const replyForm = reactive({
  reply: ''
})

// 获取类型标签样式
const getTypeType = (type) => {
  const types = {
    suggestion: 'primary',
    complaint: 'danger',
    praise: 'success',
    consult: 'warning'
  }
  return types[type] || 'info'
}

// 获取状态标签样式
const getStatusType = (status) => {
  const types = {
    pending: 'info',
    processing: 'warning',
    resolved: 'success',
    closed: ''
  }
  return types[status] || 'info'
}

// 获取意见列表
const fetchFeedbackList = async (params) => {
  return await feedbackApi.getFeedbackList(params)
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id)
}

// 查看
const handleView = async (row) => {
  try {
    const data = await feedbackApi.getFeedbackDetail(row.id)
    currentFeedback.value = data
    detailVisible.value = true
  } catch (error) {
    console.error('获取详情失败:', error)
  }
}

// 回复
const handleReply = (row) => {
  currentFeedback.value = row
  replyForm.reply = ''
  replyVisible.value = true
}

// 提交回复
const handleSubmitReply = async () => {
  if (!replyForm.reply.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  replyLoading.value = true
  try {
    await feedbackApi.replyFeedback(currentFeedback.value.id, replyForm)
    ElMessage.success('回复成功')
    replyVisible.value = false
    tableRef.value?.refresh()
  } catch (error) {
    console.error('回复失败:', error)
  } finally {
    replyLoading.value = false
  }
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除这条意见吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await feedbackApi.deleteFeedback(row.id)
    ElMessage.success('删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 条意见吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    ElMessage.success('批量删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}
</script>

<style scoped lang="scss">
.feedback-detail {
  .detail-header {
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--border-light);
  }
  
  .detail-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 12px;
  }
  
  .detail-meta {
    display: flex;
    gap: 8px;
  }
  
  .detail-info {
    display: flex;
    gap: 24px;
    margin-bottom: 20px;
    padding: 16px;
    background: var(--bg-secondary);
    border-radius: var(--radius-md);
  }
  
  .info-item {
    .label {
      color: var(--text-secondary);
      margin-right: 8px;
    }
  }
  
  .detail-content,
  .detail-reply {
    margin-bottom: 20px;
  }
  
  .section-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 12px;
  }
  
  .content-text {
    padding: 16px;
    background: var(--bg-secondary);
    border-radius: var(--radius-md);
    line-height: 1.8;
    color: var(--text-primary);
  }
  
  .reply-box {
    padding: 16px;
    background: var(--primary-lighter);
    border-radius: var(--radius-md);
    border-left: 4px solid var(--primary-color);
    
    p {
      margin-bottom: 12px;
      line-height: 1.8;
      color: var(--text-primary);
    }
    
    .reply-meta {
      display: flex;
      gap: 24px;
      font-size: 13px;
      color: var(--text-secondary);
    }
  }
}

.reply-preview {
  margin-bottom: 20px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  
  .preview-title {
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 8px;
  }
  
  .preview-content {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.6;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}
</style>
