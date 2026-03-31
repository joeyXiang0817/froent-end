<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">基础设置</h2>
      <p class="desc">配置系统的基本参数和站点信息</p>
    </div>

    <el-row :gutter="20">
      <el-col :xs="24" :lg="16">
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="120px"
          class="settings-form"
        >
          <el-card class="form-card">
            <template #header>
              <div class="card-header">
                <el-icon><OfficeBuilding /></el-icon>
                <span>站点信息</span>
              </div>
            </template>
            
            <el-form-item label="站点名称" prop="siteName">
              <el-input v-model="form.siteName" placeholder="请输入站点名称" />
            </el-form-item>
            <el-form-item label="站点描述" prop="siteDescription">
              <el-input
                v-model="form.siteDescription"
                type="textarea"
                :rows="2"
                placeholder="请输入站点描述"
              />
            </el-form-item>
            <el-form-item label="站点Logo">
              <el-upload
                class="avatar-uploader"
                action="/api/upload"
                :show-file-list="false"
                :on-success="handleLogoSuccess"
              >
                <img v-if="form.siteLogo" :src="form.siteLogo" class="avatar" />
                <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
          </el-card>

          <el-card class="form-card">
            <template #header>
              <div class="card-header">
                <el-icon><Phone /></el-icon>
                <span>联系方式</span>
              </div>
            </template>
            
            <el-form-item label="联系电话" prop="contactPhone">
              <el-input v-model="form.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
            <el-form-item label="联系邮箱" prop="contactEmail">
              <el-input v-model="form.contactEmail" placeholder="请输入联系邮箱" />
            </el-form-item>
            <el-form-item label="办公地址" prop="address">
              <el-input v-model="form.address" placeholder="请输入办公地址" />
            </el-form-item>
          </el-card>

          <el-card class="form-card">
            <template #header>
              <div class="card-header">
                <el-icon><InfoFilled /></el-icon>
                <span>备案信息</span>
              </div>
            </template>
            
            <el-form-item label="ICP备案号" prop="icp">
              <el-input v-model="form.icp" placeholder="请输入ICP备案号" />
            </el-form-item>
            <el-form-item label="版权信息" prop="copyright">
              <el-input v-model="form.copyright" placeholder="请输入版权信息" />
            </el-form-item>
          </el-card>

          <el-card class="form-card">
            <template #header>
              <div class="card-header">
                <el-icon><Brush /></el-icon>
                <span>主题设置</span>
              </div>
            </template>
            
            <el-form-item label="默认主题" prop="theme">
              <el-radio-group v-model="form.theme">
                <el-radio-button label="default">默认蓝</el-radio-button>
                <el-radio-button label="green">深绿</el-radio-button>
                <el-radio-button label="purple">深紫</el-radio-button>
                <el-radio-button label="red">深红</el-radio-button>
                <el-radio-button label="dark-blue">深蓝</el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="登录方式" prop="loginType">
              <el-checkbox-group v-model="form.loginType">
                <el-checkbox label="password">账号密码</el-checkbox>
                <el-checkbox label="phone">手机号验证码</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-card>

          <div class="form-actions">
            <el-button type="primary" size="large" :loading="submitLoading" @click="handleSubmit">
              <el-icon><Check /></el-icon>
              保存设置
            </el-button>
            <el-button size="large" @click="handleReset">重置</el-button>
          </div>
        </el-form>
      </el-col>
      
      <el-col :xs="24" :lg="8">
        <el-card class="preview-card">
          <template #header>
            <div class="card-header">
              <span>预览效果</span>
            </div>
          </template>
          
          <div class="preview-content">
            <div class="preview-logo">
              <el-icon size="48" :color="themeColor"><OfficeBuilding /></el-icon>
            </div>
            <h3 class="preview-title">{{ form.siteName || '站点名称' }}</h3>
            <p class="preview-desc">{{ form.siteDescription || '站点描述' }}</p>
            
            <div class="preview-info">
              <div class="info-item">
                <el-icon><Phone /></el-icon>
                <span>{{ form.contactPhone || '联系电话' }}</span>
              </div>
              <div class="info-item">
                <el-icon><Message /></el-icon>
                <span>{{ form.contactEmail || '联系邮箱' }}</span>
              </div>
              <div class="info-item">
                <el-icon><Location /></el-icon>
                <span>{{ form.address || '办公地址' }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  OfficeBuilding, Phone, InfoFilled, Brush,
  Plus, Check, Message, Location
} from '@element-plus/icons-vue'
import { systemApi } from '@/api/system'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const formRef = ref(null)
const submitLoading = ref(false)

const form = reactive({
  siteName: '',
  siteLogo: '',
  siteFavicon: '',
  siteDescription: '',
  contactPhone: '',
  contactEmail: '',
  address: '',
  icp: '',
  copyright: '',
  theme: 'default',
  loginType: ['password', 'phone']
})

const rules = {
  siteName: [{ required: true, message: '请输入站点名称', trigger: 'blur' }],
  contactPhone: [{ pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }],
  contactEmail: [{ type: 'email', message: '邮箱格式不正确', trigger: 'blur' }]
}

// 主题颜色
const themeColor = computed(() => {
  const colors = {
    default: '#2563eb',
    green: '#059669',
    purple: '#7c3aed',
    red: '#dc2626',
    'dark-blue': '#1e40af'
  }
  return colors[form.theme] || colors.default
})

// 获取系统配置
const fetchSystemConfig = async () => {
  try {
    const data = await systemApi.getSystemConfig()
    Object.assign(form, data)
  } catch (error) {
    console.error('获取系统配置失败:', error)
  }
}

// Logo上传成功
const handleLogoSuccess = (res) => {
  form.siteLogo = res.url
  ElMessage.success('上传成功')
}

// 提交表单
const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    await systemApi.updateSystemConfig(form)
    // 应用主题
    appStore.setTheme(form.theme)
    ElMessage.success('设置保存成功')
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 重置
const handleReset = () => {
  fetchSystemConfig()
}

onMounted(() => {
  fetchSystemConfig()
})
</script>

<style scoped lang="scss">
.form-card {
  margin-bottom: 20px;
  
  .card-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
  }
}

.avatar-uploader {
  :deep(.el-upload) {
    border: 1px dashed var(--border-color);
    border-radius: var(--radius-md);
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);
    
    &:hover {
      border-color: var(--primary-color);
    }
  }
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 120px;
  text-align: center;
  line-height: 120px;
}

.avatar {
  width: 120px;
  height: 120px;
  display: block;
  object-fit: contain;
}

.form-actions {
  display: flex;
  gap: 16px;
  padding: 20px 0;
}

.preview-card {
  position: sticky;
  top: 20px;
}

.preview-content {
  text-align: center;
  padding: 20px;
}

.preview-logo {
  width: 80px;
  height: 80px;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.preview-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.preview-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 24px;
  line-height: 1.6;
}

.preview-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
  
  .info-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: var(--text-secondary);
    
    .el-icon {
      color: var(--primary-color);
    }
  }
}
</style>
