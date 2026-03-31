<template>
  <div class="forgot-page">
    <div class="forgot-container">
      <div class="forgot-card">
        <div class="header">
          <div class="back-btn" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            <span>返回登录</span>
          </div>
        </div>

        <div class="content">
          <h2 class="title">忘记密码</h2>
          <p class="subtitle">通过手机号验证重置您的密码</p>

          <el-steps :active="currentStep" finish-status="success" class="steps">
            <el-step title="验证手机号" />
            <el-step title="重置密码" />
            <el-step title="完成" />
          </el-steps>

          <!-- 步骤1: 验证手机号 -->
          <div v-if="currentStep === 0" class="step-content">
            <el-form
              ref="verifyFormRef"
              :model="verifyForm"
              :rules="verifyRules"
              class="form"
            >
              <el-form-item prop="phone">
                <el-input
                  v-model="verifyForm.phone"
                  placeholder="请输入手机号"
                  size="large"
                  :prefix-icon="Phone"
                  maxlength="11"
                />
              </el-form-item>
              <el-form-item prop="code">
                <div class="code-input-wrapper">
                  <el-input
                    v-model="verifyForm.code"
                    placeholder="请输入验证码"
                    size="large"
                    :prefix-icon="Message"
                    maxlength="6"
                  />
                  <el-button
                    size="large"
                    :disabled="countdown > 0"
                    @click="handleSendCode"
                  >
                    {{ countdown > 0 ? `${countdown}s后重试` : '获取验证码' }}
                  </el-button>
                </div>
              </el-form-item>
              <el-button
                type="primary"
                size="large"
                class="submit-btn"
                :loading="loading"
                @click="handleVerify"
              >
                下一步
              </el-button>
            </el-form>
          </div>

          <!-- 步骤2: 重置密码 -->
          <div v-if="currentStep === 1" class="step-content">
            <el-form
              ref="resetFormRef"
              :model="resetForm"
              :rules="resetRules"
              class="form"
            >
              <el-form-item prop="password">
                <el-input
                  v-model="resetForm.password"
                  type="password"
                  placeholder="请输入新密码"
                  size="large"
                  :prefix-icon="Lock"
                  show-password
                />
              </el-form-item>
              <el-form-item prop="confirmPassword">
                <el-input
                  v-model="resetForm.confirmPassword"
                  type="password"
                  placeholder="请确认新密码"
                  size="large"
                  :prefix-icon="Lock"
                  show-password
                />
              </el-form-item>
              <div class="password-tips">
                <p>密码要求：</p>
                <ul>
                  <li :class="{ valid: passwordValid.length }">6-20位字符</li>
                  <li :class="{ valid: passwordValid.letter }">包含字母</li>
                  <li :class="{ valid: passwordValid.number }">包含数字</li>
                </ul>
              </div>
              <el-button
                type="primary"
                size="large"
                class="submit-btn"
                :loading="loading"
                @click="handleReset"
              >
                重置密码
              </el-button>
            </el-form>
          </div>

          <!-- 步骤3: 完成 -->
          <div v-if="currentStep === 2" class="step-content success-step">
            <div class="success-icon">
              <el-icon size="64" color="#10b981"><CircleCheckFilled /></el-icon>
            </div>
            <h3 class="success-title">密码重置成功</h3>
            <p class="success-desc">您的密码已重置成功，请使用新密码登录</p>
            <el-button
              type="primary"
              size="large"
              class="submit-btn"
              @click="goToLogin"
            >
              去登录
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Phone, Message, Lock, CircleCheckFilled } from '@element-plus/icons-vue'
import { authApi } from '@/api/auth'

const router = useRouter()
const currentStep = ref(0)
const loading = ref(false)
const countdown = ref(0)
const verifyToken = ref('')

// 验证表单
const verifyFormRef = ref(null)
const verifyForm = reactive({
  phone: '',
  code: ''
})

const verifyRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{4,6}$/, message: '验证码格式不正确', trigger: 'blur' }
  ]
}

// 重置密码表单
const resetFormRef = ref(null)
const resetForm = reactive({
  password: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== resetForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const resetRules = {
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度6-20位', trigger: 'blur' },
    { pattern: /^(?=.*[A-Za-z])(?=.*\d)/, message: '密码需包含字母和数字', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 密码验证状态
const passwordValid = computed(() => {
  const pwd = resetForm.password
  return {
    length: pwd.length >= 6 && pwd.length <= 20,
    letter: /[A-Za-z]/.test(pwd),
    number: /\d/.test(pwd)
  }
})

// 发送验证码
const handleSendCode = async () => {
  const valid = await verifyFormRef.value?.validateField('phone').catch(() => false)
  if (!valid) return

  try {
    await authApi.sendCode(verifyForm.phone)
    ElMessage.success('验证码已发送')
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (error) {
    console.error('发送验证码失败:', error)
  }
}

// 验证手机号
const handleVerify = async () => {
  const valid = await verifyFormRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res = await authApi.forgotPassword({
      phone: verifyForm.phone,
      code: verifyForm.code
    })
    verifyToken.value = res.verifyToken
    ElMessage.success('验证成功')
    currentStep.value = 1
  } catch (error) {
    console.error('验证失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置密码
const handleReset = async () => {
  const valid = await resetFormRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await authApi.resetPassword({
      verifyToken: verifyToken.value,
      password: resetForm.password
    })
    ElMessage.success('密码重置成功')
    currentStep.value = 2
  } catch (error) {
    console.error('重置密码失败:', error)
  } finally {
    loading.value = false
  }
}

// 返回登录
const goToLogin = () => {
  router.push('/login')
}

// 返回上一页
const goBack = () => {
  router.back()
}
</script>

<style scoped lang="scss">
.forgot-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  padding: 20px;
}

.forgot-container {
  width: 100%;
  max-width: 520px;
}

.forgot-card {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.header {
  padding: 20px 30px;
  border-bottom: 1px solid var(--border-light);
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.3s;
  
  &:hover {
    color: var(--primary-color);
  }
}

.content {
  padding: 40px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  text-align: center;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  text-align: center;
  margin-bottom: 30px;
}

.steps {
  margin-bottom: 40px;
  
  :deep(.el-step__title) {
    font-size: 13px;
  }
}

.step-content {
  max-width: 360px;
  margin: 0 auto;
}

.form {
  .el-form-item {
    margin-bottom: 20px;
  }
}

.code-input-wrapper {
  display: flex;
  gap: 12px;
  
  .el-input {
    flex: 1;
  }
  
  .el-button {
    width: 130px;
  }
}

.password-tips {
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  padding: 16px;
  margin-bottom: 24px;
  
  p {
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 8px;
  }
  
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  li {
    font-size: 13px;
    color: var(--text-tertiary);
    padding: 4px 0;
    padding-left: 16px;
    position: relative;
    
    &::before {
      content: '○';
      position: absolute;
      left: 0;
    }
    
    &.valid {
      color: var(--success-color);
      
      &::before {
        content: '●';
      }
    }
  }
}

.submit-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
}

.success-step {
  text-align: center;
  padding: 20px 0;
}

.success-icon {
  margin-bottom: 24px;
}

.success-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
}

.success-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 30px;
}
</style>
