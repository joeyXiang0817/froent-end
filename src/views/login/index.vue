<template>
  <div class="login-page">
    <div class="login-container">
      <!-- 左侧装饰区域 -->
      <div class="login-left">
        <div class="brand-section">
          <div class="logo">
            <el-icon size="48" color="#fff"><OfficeBuilding /></el-icon>
          </div>
          <h1 class="brand-title">政府服务管理平台</h1>
          <p class="brand-subtitle">高效 · 便捷 · 智能</p>
        </div>
        <div class="feature-list">
          <div class="feature-item">
            <el-icon size="24" color="#fff"><CircleCheck /></el-icon>
            <span>一站式政务服务</span>
          </div>
          <div class="feature-item">
            <el-icon size="24" color="#fff"><CircleCheck /></el-icon>
            <span>智能化事项管理</span>
          </div>
          <div class="feature-item">
            <el-icon size="24" color="#fff"><CircleCheck /></el-icon>
            <span>数据驱动决策</span>
          </div>
        </div>
      </div>

      <!-- 右侧登录表单 -->
      <div class="login-right">
        <div class="login-form-wrapper">
          <h2 class="form-title">欢迎登录</h2>
          
          <!-- 登录方式切换 -->
          <el-tabs v-model="loginType" class="login-tabs">
            <el-tab-pane label="账号密码登录" name="password">
              <el-form
                ref="passwordFormRef"
                :model="passwordForm"
                :rules="passwordRules"
                class="login-form"
              >
                <el-form-item prop="username">
                  <el-input
                    v-model="passwordForm.username"
                    placeholder="请输入用户名"
                    size="large"
                    :prefix-icon="User"
                  />
                </el-form-item>
                <el-form-item prop="password">
                  <el-input
                    v-model="passwordForm.password"
                    type="password"
                    placeholder="请输入密码"
                    size="large"
                    :prefix-icon="Lock"
                    show-password
                    @keyup.enter="handlePasswordLogin"
                  />
                </el-form-item>
                <div class="form-options">
                  <el-checkbox v-model="rememberMe">记住我</el-checkbox>
                  <el-link type="primary" @click="goToForgot">忘记密码？</el-link>
                </div>
                <el-button
                  type="primary"
                  size="large"
                  class="login-btn"
                  :loading="loading"
                  @click="handlePasswordLogin"
                >
                  登 录
                </el-button>
              </el-form>
            </el-tab-pane>

            <el-tab-pane label="手机号登录" name="phone">
              <el-form
                ref="phoneFormRef"
                :model="phoneForm"
                :rules="phoneRules"
                class="login-form"
              >
                <el-form-item prop="phone">
                  <el-input
                    v-model="phoneForm.phone"
                    placeholder="请输入手机号"
                    size="large"
                    :prefix-icon="Phone"
                    maxlength="11"
                  />
                </el-form-item>
                <el-form-item prop="code">
                  <div class="code-input-wrapper">
                    <el-input
                      v-model="phoneForm.code"
                      placeholder="请输入验证码"
                      size="large"
                      :prefix-icon="Message"
                      maxlength="6"
                      @keyup.enter="handlePhoneLogin"
                    />
                    <el-button
                      :disabled="codeSending || countdown > 0"
                      @click="handleSendCode"
                    >
                      {{ countdown > 0 ? `${countdown}s后重试` : '获取验证码' }}
                    </el-button>
                  </div>
                </el-form-item>
                <el-button
                  type="primary"
                  size="large"
                  class="login-btn"
                  :loading="loading"
                  @click="handlePhoneLogin"
                >
                  登 录
                </el-button>
              </el-form>
            </el-tab-pane>
          </el-tabs>

          <!-- 测试账号提示 -->
          <div class="test-account">
            <el-divider>测试账号</el-divider>
            <div class="account-list">
              <el-tag size="small">admin / admin123</el-tag>
              <el-tag size="small" type="success">user / user123</el-tag>
              <el-tag size="small" type="warning">验证码: 123456</el-tag>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Phone, Message, OfficeBuilding, CircleCheck } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { authApi } from '@/api/auth'

const router = useRouter()
const userStore = useUserStore()

// 登录类型
const loginType = ref('password')
const loading = ref(false)
const rememberMe = ref(false)

// 账号密码表单
const passwordFormRef = ref(null)
const passwordForm = reactive({
  username: '',
  password: ''
})

const passwordRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

// 手机号表单
const phoneFormRef = ref(null)
const phoneForm = reactive({
  phone: '',
  code: ''
})

const phoneRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{4,6}$/, message: '验证码格式不正确', trigger: 'blur' }
  ]
}

// 验证码倒计时
const codeSending = ref(false)
const countdown = ref(0)

// 账号密码登录
const handlePasswordLogin = async () => {
  const valid = await passwordFormRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await userStore.loginByPassword({
      username: passwordForm.username,
      password: passwordForm.password
    })
    ElMessage.success('登录成功')
    router.push('/')
  } catch (error) {
    console.error('登录失败:', error)
  } finally {
    loading.value = false
  }
}

// 手机号登录
const handlePhoneLogin = async () => {
  const valid = await phoneFormRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await userStore.loginByPhone({
      phone: phoneForm.phone,
      code: phoneForm.code
    })
    ElMessage.success('登录成功')
    router.push('/')
  } catch (error) {
    console.error('登录失败:', error)
  } finally {
    loading.value = false
  }
}

// 发送验证码
const handleSendCode = async () => {
  const valid = await phoneFormRef.value?.validateField('phone').catch(() => false)
  if (!valid) return

  codeSending.value = true
  try {
    await authApi.sendCode(phoneForm.phone)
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
  } finally {
    codeSending.value = false
  }
}

// 跳转到忘记密码
const goToForgot = () => {
  router.push('/forgot-password')
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  padding: 20px;
}

.login-container {
  display: flex;
  width: 1000px;
  min-height: 600px;
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #fff;
}

.brand-section {
  margin-bottom: 60px;
}

.logo {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.brand-title {
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 12px;
}

.brand-subtitle {
  font-size: 18px;
  opacity: 0.9;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
}

.login-right {
  flex: 1;
  padding: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-form-wrapper {
  width: 100%;
  max-width: 360px;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 30px;
  text-align: center;
}

.login-tabs {
  :deep(.el-tabs__nav-wrap::after) {
    height: 1px;
    background-color: var(--border-color);
  }
  
  :deep(.el-tabs__item) {
    font-size: 15px;
  }
  
  :deep(.el-tabs__item.is-active) {
    color: var(--primary-color);
  }
  
  :deep(.el-tabs__active-bar) {
    background-color: var(--primary-color);
  }
}

.login-form {
  margin-top: 20px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.code-input-wrapper {
  display: flex;
  gap: 12px;
  
  .el-input {
    flex: 1;
  }
  
  .el-button {
    width: 120px;
  }
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
}

.test-account {
  margin-top: 30px;
  
  .account-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
    width: 100%;
  }
  
  .login-left {
    padding: 40px;
    min-height: 200px;
  }
  
  .login-right {
    padding: 40px;
  }
}
</style>
