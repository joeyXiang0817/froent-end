<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">角色管理</h2>
      <p class="desc">管理系统角色及其权限配置</p>
    </div>

    <el-row :gutter="20">
      <el-col :xs="24" :lg="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>角色列表</span>
              <el-button type="primary" link @click="handleAdd">
                <el-icon><Plus /></el-icon>
                新增角色
              </el-button>
            </div>
          </template>
          
          <div class="role-list">
            <div
              v-for="role in roleList"
              :key="role.id"
              :class="['role-item', { active: selectedRole?.id === role.id }]"
              @click="selectRole(role)"
            >
              <div class="role-info">
                <div class="role-name">{{ role.name }}</div>
                <div class="role-desc">{{ role.description }}</div>
              </div>
              <div class="role-actions">
                <el-button type="primary" link @click.stop="handleEdit(role)">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button type="danger" link @click.stop="handleDelete(role)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :lg="16">
        <el-card v-if="selectedRole">
          <template #header>
            <div class="card-header">
              <span>权限配置 - {{ selectedRole.name }}</span>
              <el-button type="primary" @click="handleSavePermissions">
                保存权限
              </el-button>
            </div>
          </template>
          
          <el-tree
            ref="treeRef"
            :data="permissionTree"
            show-checkbox
            node-key="id"
            :default-checked-keys="checkedPermissions"
            :props="{ label: 'name', children: 'children' }"
          />
        </el-card>
        
        <el-card v-else class="empty-card">
          <el-empty description="请选择左侧角色进行权限配置" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '新增角色' : '编辑角色'"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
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
import { userApi } from '@/api/user'

const roleList = ref([])
const permissionList = ref([])
const selectedRole = ref(null)
const checkedPermissions = ref([])
const treeRef = ref(null)

// 构建权限树
const permissionTree = ref([])

// 弹窗相关
const dialogVisible = ref(false)
const dialogType = ref('add')
const submitLoading = ref(false)
const formRef = ref(null)
const form = reactive({
  id: undefined,
  name: '',
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }]
}

// 获取角色列表
const fetchRoleList = async () => {
  try {
    roleList.value = await userApi.getRoleList()
  } catch (error) {
    console.error('获取角色列表失败:', error)
  }
}

// 获取权限列表
const fetchPermissionList = async () => {
  try {
    permissionList.value = await userApi.getPermissionList()
    // 构建树形结构
    buildPermissionTree()
  } catch (error) {
    console.error('获取权限列表失败:', error)
  }
}

// 构建权限树
const buildPermissionTree = () => {
  // 这里简化处理，实际应该根据权限的父子关系构建
  const groups = {}
  permissionList.value.forEach(perm => {
    const groupName = perm.name.split(':')[0] || '其他'
    if (!groups[groupName]) {
      groups[groupName] = {
        id: `group_${groupName}`,
        name: groupName,
        children: []
      }
    }
    groups[groupName].children.push(perm)
  })
  permissionTree.value = Object.values(groups)
}

// 选择角色
const selectRole = (role) => {
  selectedRole.value = role
  // 模拟获取角色权限
  checkedPermissions.value = permissionList.value
    .filter((_, index) => index % 3 === 0)
    .map(p => p.id)
}

// 新增
const handleAdd = () => {
  dialogType.value = 'add'
  resetForm()
  dialogVisible.value = true
}

// 编辑
const handleEdit = (role) => {
  dialogType.value = 'edit'
  resetForm()
  Object.assign(form, role)
  dialogVisible.value = true
}

// 删除
const handleDelete = (role) => {
  ElMessageBox.confirm(`确定要删除角色 "${role.name}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    ElMessage.success('删除成功')
    fetchRoleList()
  }).catch(() => {})
}

// 保存权限
const handleSavePermissions = () => {
  const checkedKeys = treeRef.value?.getCheckedKeys()
  console.log('保存权限:', checkedKeys)
  ElMessage.success('权限保存成功')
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
    fetchRoleList()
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
  form.description = ''
}

onMounted(() => {
  fetchRoleList()
  fetchPermissionList()
})
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
}

.role-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.role-item {
  display: flex;
  align-items: center;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.3s;
  
  &:hover,
  &.active {
    background: var(--primary-lighter);
    border-left: 3px solid var(--primary-color);
  }
}

.role-info {
  flex: 1;
}

.role-name {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.role-desc {
  font-size: 13px;
  color: var(--text-secondary);
}

.role-actions {
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s;
  
  .role-item:hover & {
    opacity: 1;
  }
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
