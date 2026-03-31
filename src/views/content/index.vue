<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">内容管理</h2>
      <p class="desc">发布和管理门户网站上的新闻、公告、政策文件等内容</p>
    </div>

    <BaseTable
      ref="tableRef"
      :columns="columns"
      :fetchData="fetchContentList"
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
            placeholder="标题关键词"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.type" placeholder="内容类型" clearable>
            <el-option label="新闻" value="news" />
            <el-option label="公告" value="notice" />
            <el-option label="政策文件" value="policy" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.status" placeholder="发布状态" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已归档" value="archived" />
          </el-select>
        </el-form-item>
      </template>

      <!-- 表格操作栏 -->
      <template #table-operations>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          发布内容
        </el-button>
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
        <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
        <el-button
          v-if="row.status === 'draft'"
          type="success"
          link
          @click="handlePublish(row)"
        >
          发布
        </el-button>
        <el-button
          v-if="row.status === 'published'"
          type="warning"
          link
          @click="handleUnpublish(row)"
        >
          下架
        </el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </BaseTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '发布内容' : '编辑内容'"
      width="800px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="内容标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入内容标题" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="内容类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
                <el-option label="新闻" value="news" />
                <el-option label="公告" value="notice" />
                <el-option label="政策文件" value="policy" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="作者" prop="author">
              <el-input v-model="form.author" placeholder="请输入作者" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="内容摘要" prop="summary">
          <el-input
            v-model="form.summary"
            type="textarea"
            :rows="2"
            placeholder="请输入内容摘要"
          />
        </el-form-item>
        <el-form-item label="内容详情" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="6"
            placeholder="请输入内容详情"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          保存
        </el-button>
        <el-button type="success" :loading="submitLoading" @click="handleSubmitAndPublish">
          保存并发布
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { contentApi } from '@/api/content'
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
  { prop: 'author', label: '作者', width: 100 },
  {
    prop: 'status',
    label: '状态',
    width: 100,
    slotName: 'status'
  },
  { prop: 'viewCount', label: '浏览量', width: 100 },
  {
    prop: 'publishTime',
    label: '发布时间',
    width: 180,
    formatter: (row) => row.publishTime ? formatDate(row.publishTime) : '-'
  },
  {
    prop: 'createTime',
    label: '创建时间',
    width: 180,
    formatter: (row) => formatDate(row.createTime)
  },
  {
    prop: 'operation',
    label: '操作',
    width: 220,
    slotName: 'operation',
    fixed: 'right'
  }
]

// 弹窗相关
const dialogVisible = ref(false)
const dialogType = ref('add')
const submitLoading = ref(false)
const formRef = ref(null)
const form = reactive({
  id: undefined,
  title: '',
  type: '',
  author: '',
  summary: '',
  content: ''
})

const rules = {
  title: [{ required: true, message: '请输入内容标题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择内容类型', trigger: 'change' }],
  content: [{ required: true, message: '请输入内容详情', trigger: 'blur' }]
}

// 获取类型标签样式
const getTypeType = (type) => {
  const types = {
    news: 'primary',
    notice: 'warning',
    policy: 'success'
  }
  return types[type] || 'info'
}

// 获取状态标签样式
const getStatusType = (status) => {
  const types = {
    draft: 'info',
    published: 'success',
    archived: ''
  }
  return types[status] || 'info'
}

// 获取内容列表
const fetchContentList = async (params) => {
  return await contentApi.getContentList(params)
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

// 编辑
const handleEdit = (row) => {
  dialogType.value = 'edit'
  resetForm()
  Object.assign(form, row)
  dialogVisible.value = true
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除 "${row.title}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await contentApi.deleteContent(row.id)
    ElMessage.success('删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 条内容吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    // 批量删除接口
    ElMessage.success('批量删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 发布
const handlePublish = (row) => {
  ElMessageBox.confirm(`确定要发布 "${row.title}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    await contentApi.publishContent(row.id)
    ElMessage.success('发布成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 下架
const handleUnpublish = (row) => {
  ElMessageBox.confirm(`确定要下架 "${row.title}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await contentApi.unpublishContent(row.id)
    ElMessage.success('下架成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 提交表单
const handleSubmit = async () => {
  await submitForm(false)
}

// 提交并发布
const handleSubmitAndPublish = async () => {
  await submitForm(true)
}

const submitForm = async (publish = false) => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (dialogType.value === 'add') {
      const res = await contentApi.createContent(form)
      if (publish) {
        await contentApi.publishContent(res.id)
      }
      ElMessage.success(publish ? '发布成功' : '创建成功')
    } else {
      await contentApi.updateContent(form.id, form)
      if (publish) {
        await contentApi.publishContent(form.id)
      }
      ElMessage.success(publish ? '发布成功' : '更新成功')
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
  form.type = ''
  form.author = ''
  form.summary = ''
  form.content = ''
}
</script>
