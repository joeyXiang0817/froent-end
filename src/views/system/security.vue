<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="title">安全策略</h2>
      <p class="desc">配置系统安全参数，保障平台安全运行</p>
    </div>

    <el-form
      ref="formRef"
      :model="form"
      label-width="160px"
      class="security-form"
    >
      <!-- 密码策略 -->
      <el-card class="form-card">
        <template #header>
          <div class="card-header">
            <el-icon><Lock /></el-icon>
            <span>密码策略</span>
          </div>
        </template>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="密码最小长度">
              <el-input-number v-model="form.passwordMinLength" :min="6" :max="20" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="密码最大长度">
              <el-input-number v-model="form.passwordMaxLength" :min="6" :max="32" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="密码复杂度要求">
          <el-checkbox-group v-model="passwordRequirements">
            <el-checkbox label="uppercase">必须包含大写字母</el-checkbox>
            <el-checkbox label="lowercase">必须包含小写字母</el-checkbox>
            <el-checkbox label="number">必须包含数字</el-checkbox>
            <el-checkbox label="special">必须包含特殊字符</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="密码有效期（天）">
              <el-input-number v-model="form.passwordExpiryDays" :min="0" :max="365" />
              <div class="form-tip">0表示永不过期</div>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="历史密码限制">
              <el-input-number v-model="form.passwordHistoryCount" :min="0" :max="10" />
              <div class="form-tip">不能重复使用最近N次密码</div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <!-- 登录策略 -->
      <el-card class="form-card">
        <template #header>
          <div class="card-header">
            <el-icon><User /></el-icon>
            <span>登录策略</span>
          </div>
        </template>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="最大登录失败次数">
              <el-input-number v-model="form.maxLoginAttempts" :min="3" :max="10" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="账户锁定时间（分钟）">
              <el-input-number v-model="form.lockoutDuration" :min="5" :max="60" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="会话超时时间（分钟）">
              <el-input-number v-model="form.sessionTimeout" :min="10" :max="120" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="允许多端登录">
              <el-switch v-model="form.allowMultipleLogin" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <!-- 验证码策略 -->
      <el-card class="form-card">
        <template #header>
          <div class="card-header">
            <el-icon><CircleCheck /></el-icon>
            <span>验证码策略</span>
          </div>
        </template>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="启用验证码">
              <el-switch v-model="form.captchaEnabled" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="验证码类型">
              <el-radio-group v-model="form.captchaType" :disabled="!form.captchaEnabled">
                <el-radio label="image">图形验证码</el-radio>
                <el-radio label="slide">滑动验证</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="验证码长度">
          <el-slider v-model="form.captchaLength" :min="4" :max="6" :disabled="!form.captchaEnabled" show-stops />
        </el-form-item>
      </el-card>

      <!-- IP策略 -->
      <el-card class="form-card">
        <template #header>
          <div class="card-header">
            <el-icon><Monitor /></el-icon>
            <span>IP策略</span>
          </div>
        </template>
        
        <el-form-item label="IP白名单">
          <el-input
            v-model="form.ipWhitelist"
            type="textarea"
            :rows="3"
            placeholder="每行一个IP地址，支持通配符，如：192.168.1.*"
          />
          <div class="form-tip">设置后只有白名单中的IP可以访问系统</div>
        </el-form-item>
        
        <el-form-item label="IP黑名单">
          <el-input
            v-model="form.ipBlacklist"
            type="textarea"
            :rows="3"
            placeholder="每行一个IP地址，支持通配符，如：10.0.0.*"
          />
          <div class="form-tip">黑名单中的IP将被禁止访问系统</div>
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
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Lock, User, CircleCheck, Monitor, Check } from '@element-plus/icons-vue'
import { systemApi } from '@/api/system'

const formRef = ref(null)
const submitLoading = ref(false)

const form = reactive({
  // 密码策略
  passwordMinLength: 6,
  passwordMaxLength: 20,
  passwordRequireUppercase: true,
  passwordRequireLowercase: true,
  passwordRequireNumber: true,
  passwordRequireSpecial: false,
  passwordExpiryDays: 90,
  passwordHistoryCount: 5,
  
  // 登录策略
  maxLoginAttempts: 5,
  lockoutDuration: 30,
  sessionTimeout: 30,
  allowMultipleLogin: false,
  
  // 验证码策略
  captchaEnabled: true,
  captchaType: 'image',
  captchaLength: 4,
  
  // IP策略
  ipWhitelist: '',
  ipBlacklist: ''
})

// 密码复杂度要求
const passwordRequirements = computed({
  get() {
    const reqs = []
    if (form.passwordRequireUppercase) reqs.push('uppercase')
    if (form.passwordRequireLowercase) reqs.push('lowercase')
    if (form.passwordRequireNumber) reqs.push('number')
    if (form.passwordRequireSpecial) reqs.push('special')
    return reqs
  },
  set(val) {
    form.passwordRequireUppercase = val.includes('uppercase')
    form.passwordRequireLowercase = val.includes('lowercase')
    form.passwordRequireNumber = val.includes('number')
    form.passwordRequireSpecial = val.includes('special')
  }
})

// 获取安全策略
const fetchSecurityPolicy = async () => {
  try {
    const data = await systemApi.getSecurityPolicy()
    Object.assign(form, data)
  } catch (error) {
    console.error('获取安全策略失败:', error)
  }
}

// 提交表单
const handleSubmit = async () => {
  submitLoading.value = true
  try {
    await systemApi.updateSecurityPolicy(form)
    ElMessage.success('安全策略保存成功')
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 重置
const handleReset = () => {
  fetchSecurityPolicy()
}

onMounted(() => {
  fetchSecurityPolicy()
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

.form-tip {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 4px;
}

.form-actions {
  display: flex;
  gap: 16px;
  padding: 20px 0;
}

:deep(.el-slider) {
  width: 300px;
}
</style>
