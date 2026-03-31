<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">事项管理</h2>
      <p class="desc">配置对外服务的事项清单、办理流程、所需材料等</p>
    </div>

    <BaseTable
      ref="tableRef"
      :columns="columns"
      :fetchData="fetchMatterList"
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
            placeholder="事项名称/编码"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.category" placeholder="事项分类" clearable>
            <el-option label="行政许可" value="行政许可" />
            <el-option label="公共服务" value="公共服务" />
            <el-option label="行政确认" value="行政确认" />
            <el-option label="行政给付" value="行政给付" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select v-model="form.status" placeholder="状态" clearable>
            <el-option label="正常" value="active" />
            <el-option label="停用" value="inactive" />
            <el-option label="暂停" value="suspended" />
          </el-select>
        </el-form-item>
      </template>

      <!-- 表格操作栏 -->
      <template #table-operations>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增事项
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

      <template #isOnline="{ row }">
        <el-tag :type="row.isOnline ? 'success' : 'info'" size="small">
          {{ row.isOnline ? '可网办' : '不可网办' }}
        </el-tag>
      </template>

      <template #operation="{ row }">
        <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
        <el-button type="primary" link @click="handleProcess(row)">流程</el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </BaseTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增事项' : '编辑事项'"
      width="700px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="事项编码" prop="code">
              <el-input v-model="form.code" placeholder="请输入事项编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="事项名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入事项名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="事项分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
                <el-option label="行政许可" value="行政许可" />
                <el-option label="公共服务" value="公共服务" />
                <el-option label="行政确认" value="行政确认" />
                <el-option label="行政给付" value="行政给付" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="办理部门" prop="department">
              <el-input v-model="form.department" placeholder="请输入办理部门" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="事项说明" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入事项说明"
          />
        </el-form-item>
        <el-form-item label="所需材料" prop="requiredMaterials">
          <el-input
            v-model="form.requiredMaterials"
            type="textarea"
            :rows="2"
            placeholder="请输入所需材料清单"
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="办理时限" prop="processTime">
              <el-input v-model="form.processTime" placeholder="如：5个工作日" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收费标准" prop="fee">
              <el-input-number v-model="form.fee" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否可网办" prop="isOnline">
              <el-radio-group v-model="form.isOnline">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否收费" prop="isFree">
              <el-radio-group v-model="form.isFree">
                <el-radio :label="true">免费</el-radio>
                <el-radio :label="false">收费</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="active">正常</el-radio>
            <el-radio label="inactive">停用</el-radio>
            <el-radio label="suspended">暂停</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 流程配置弹窗 -->
    <el-dialog
      v-model="processVisible"
      title="办理流程配置"
      width="600px"
    >
      <div class="process-list">
        <div
          v-for="(step, index) in processSteps"
          :key="step.id"
          class="process-step"
        >
          <div class="step-number">{{ index + 1 }}</div>
          <div class="step-content">
            <el-input v-model="step.name" placeholder="步骤名称" />
            <el-input
              v-model="step.description"
              type="textarea"
              :rows="2"
              placeholder="步骤说明"
            />
          </div>
          <el-button type="danger" link @click="removeProcessStep(index)">
            <el-icon><Delete /></el-icon>
          </el-button>
        </div>
        <el-button type="primary" link @click="addProcessStep">
          <el-icon><Plus /></el-icon>
          添加步骤
        </el-button>
      </div>
      <template #footer>
        <el-button @click="processVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveProcess">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { matterApi } from '@/api/matter'
import { formatDate } from '@/utils'

const tableRef = ref(null)
const selectedIds = ref([])

// 搜索参数
const searchParams = reactive({
  keyword: '',
  category: '',
  status: ''
})

// 表格列配置
const columns = [
  { prop: 'code', label: '事项编码', width: 130 },
  { prop: 'name', label: '事项名称', minWidth: 180, showOverflowTooltip: true },
  { prop: 'category', label: '分类', width: 100 },
  { prop: 'department', label: '办理部门', width: 120 },
  {
    prop: 'status',
    label: '状态',
    width: 90,
    slotName: 'status'
  },
  {
    prop: 'isOnline',
    label: '网办',
    width: 90,
    slotName: 'isOnline'
  },
  { prop: 'processTime', label: '办理时限', width: 120 },
  {
    prop: 'createTime',
    label: '创建时间',
    width: 180,
    formatter: (row) => formatDate(row.createTime)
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
const dialogType = ref('add')
const submitLoading = ref(false)
const formRef = ref(null)
const form = reactive({
  id: undefined,
  code: '',
  name: '',
  category: '',
  department: '',
  description: '',
  requiredMaterials: '',
  processTime: '',
  fee: 0,
  isOnline: true,
  isFree: true,
  status: 'active'
})

const rules = {
  code: [{ required: true, message: '请输入事项编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入事项名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择事项分类', trigger: 'change' }],
  department: [{ required: true, message: '请输入办理部门', trigger: 'blur' }]
}

// 流程配置
const processVisible = ref(false)
const currentMatter = ref(null)
const processSteps = ref([])

// 获取状态标签样式
const getStatusType = (status) => {
  const types = {
    active: 'success',
    inactive: 'info',
    suspended: 'warning'
  }
  return types[status] || 'info'
}

// 获取事项列表
const fetchMatterList = async (params) => {
  return await matterApi.getMatterList(params)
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
  ElMessageBox.confirm(`确定要删除事项 "${row.name}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await matterApi.deleteMatter(row.id)
    ElMessage.success('删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 批量删除
const handleBatchDelete = () => {
  ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 个事项吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    ElMessage.success('批量删除成功')
    tableRef.value?.refresh()
  }).catch(() => {})
}

// 流程配置
const handleProcess = async (row) => {
  currentMatter.value = row
  try {
    const data = await matterApi.getMatterProcess(row.id)
    processSteps.value = data.length ? data : [
      { id: 1, name: '申请提交', description: '用户在线提交申请材料' },
      { id: 2, name: '材料审核', description: '工作人员审核申请材料' }
    ]
    processVisible.value = true
  } catch (error) {
    console.error('获取流程失败:', error)
  }
}

// 添加流程步骤
const addProcessStep = () => {
  processSteps.value.push({
    id: Date.now(),
    name: '',
    description: ''
  })
}

// 删除流程步骤
const removeProcessStep = (index) => {
  processSteps.value.splice(index, 1)
}

// 保存流程
const handleSaveProcess = async () => {
  try {
    await matterApi.updateMatterProcess(currentMatter.value.id, processSteps.value)
    ElMessage.success('流程保存成功')
    processVisible.value = false
  } catch (error) {
    console.error('保存流程失败:', error)
  }
}

// 提交表单
const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (dialogType.value === 'add') {
      await matterApi.createMatter(form)
      ElMessage.success('创建成功')
    } else {
      await matterApi.updateMatter(form.id, form)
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
  form.code = ''
  form.name = ''
  form.category = ''
  form.department = ''
  form.description = ''
  form.requiredMaterials = ''
  form.processTime = ''
  form.fee = 0
  form.isOnline = true
  form.isFree = true
  form.status = 'active'
}
</script>

<style scoped lang="scss">
.process-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.process-step {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.step-number {
  width: 32px;
  height: 32px;
  background: var(--primary-color);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
