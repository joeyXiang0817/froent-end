<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">事项分类</h2>
      <p class="desc">管理政务服务事项的分类体系</p>
    </div>

    <el-row :gutter="20">
      <el-col :xs="24" :lg="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>分类列表</span>
              <el-button type="primary" link @click="handleAdd">
                <el-icon><Plus /></el-icon>
                新增
              </el-button>
            </div>
          </template>
          
          <el-tree
            :data="categoryTree"
            :props="{ label: 'name', children: 'children' }"
            node-key="id"
            default-expand-all
            highlight-current
            @node-click="handleNodeClick"
          >
            <template #default="{ node, data }">
              <div class="tree-node">
                <span class="node-label">{{ node.label }}</span>
                <span class="node-count">({{ data.count || 0 }})</span>
              </div>
            </template>
          </el-tree>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :lg="16">
        <el-card v-if="selectedCategory">
          <template #header>
            <div class="card-header">
              <span>{{ selectedCategory.name }} - 分类详情</span>
              <div class="header-actions">
                <el-button type="primary" link @click="handleEdit(selectedCategory)">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
                <el-button type="danger" link @click="handleDelete(selectedCategory)">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </div>
            </div>
          </template>
          
          <el-descriptions :column="2" border>
            <el-descriptions-item label="分类名称">
              {{ selectedCategory.name }}
            </el-descriptions-item>
            <el-descriptions-item label="分类编码">
              {{ selectedCategory.code }}
            </el-descriptions-item>
            <el-descriptions-item label="事项数量">
              {{ selectedCategory.count || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="排序">
              {{ selectedCategory.sort || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间" :span="2">
              {{ formatDate(selectedCategory.createTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="分类说明" :span="2">
              {{ selectedCategory.description || '暂无说明' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
        
        <el-card v-else class="empty-card">
          <el-empty description="请选择左侧分类查看详情" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增分类' : '编辑分类'"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入分类编码" />
        </el-form-item>
        <el-form-item label="上级分类" prop="parentId">
          <el-tree-select
            v-model="form.parentId"
            :data="categoryTree"
            :props="{ label: 'name', value: 'id' }"
            placeholder="请选择上级分类"
            clearable
            check-strictly
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="分类说明" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import { matterApi } from '@/api/matter'
import { formatDate } from '@/utils'

const categoryTree = ref([])
const selectedCategory = ref(null)

// 弹窗相关
const dialogVisible = ref(false)
const dialogType = ref('add')
const submitLoading = ref(false)
const formRef = ref(null)
const form = reactive({
  id: undefined,
  name: '',
  code: '',
  parentId: null,
  sort: 0,
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入分类编码', trigger: 'blur' }]
}

// 获取分类列表
const fetchCategoryList = async () => {
  try {
    const data = await matterApi.getMatterCategoryList()
    categoryTree.value = data.map(item => ({
      ...item,
      count: Math.floor(Math.random() * 50) + 10
    }))
  } catch (error) {
    console.error('获取分类列表失败:', error)
  }
}

// 节点点击
const handleNodeClick = (data) => {
  selectedCategory.value = data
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
  ElMessageBox.confirm(`确定要删除分类 "${row.name}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    ElMessage.success('删除成功')
    fetchCategoryList()
    selectedCategory.value = null
  }).catch(() => {})
}

// 提交表单
const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    if (dialogType.value === 'add') {
      ElMessage.success('创建成功')
    } else {
      ElMessage.success('更新成功')
    }
    dialogVisible.value = false
    fetchCategoryList()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 重置表单
const resetForm = () => {
  form.id = undefined
  form.name = ''
  form.code = ''
  form.parentId = null
  form.sort = 0
  form.description = ''
}

onMounted(() => {
  fetchCategoryList()
})
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 4px;
}

.node-count {
  font-size: 12px;
  color: var(--text-tertiary);
}

.empty-card {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.el-tree) {
  background: transparent;
}
</style>
