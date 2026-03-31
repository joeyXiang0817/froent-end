import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import storage from '@/utils/storage'

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref(storage.local.get('token') || '')
  const userInfo = ref(storage.local.get('userInfo') || null)
  const permissions = ref(storage.local.get('permissions') || [])

  // Getters
  const isLoggedIn = computed(() => !!token.value)
  const username = computed(() => userInfo.value?.username || '')
  const realName = computed(() => userInfo.value?.realName || '')
  const avatar = computed(() => userInfo.value?.avatar || '')
  const role = computed(() => userInfo.value?.role || '')
  
  // 检查权限
  const hasPermission = (permission) => {
    if (!permissions.value || permissions.value.length === 0) return false
    if (permissions.value.includes('*')) return true
    return permissions.value.includes(permission)
  }

  // Actions
  // 设置 token
  const setToken = (newToken) => {
    token.value = newToken
    storage.local.set('token', newToken)
  }

  // 设置用户信息
  const setUserInfo = (info) => {
    userInfo.value = info
    storage.local.set('userInfo', info)
  }

  // 设置权限
  const setPermissions = (perms) => {
    permissions.value = perms
    storage.local.set('permissions', perms)
  }

  // 账号密码登录
  const loginByPassword = async (credentials) => {
    const data = await authApi.loginByPassword(credentials)
    setToken(data.token)
    setUserInfo(data.user)
    setPermissions(data.user.permissions || [])
    return data
  }

  // 手机号登录
  const loginByPhone = async (credentials) => {
    const data = await authApi.loginByPhone(credentials)
    setToken(data.token)
    setUserInfo(data.user)
    setPermissions(data.user.permissions || [])
    return data
  }

  // 获取用户信息
  const fetchUserInfo = async () => {
    const data = await authApi.getUserInfo()
    setUserInfo(data)
    setPermissions(data.permissions || [])
    return data
  }

  // 退出登录
  const logout = async () => {
    try {
      await authApi.logout()
    } finally {
      token.value = ''
      userInfo.value = null
      permissions.value = []
      storage.local.remove('token')
      storage.local.remove('userInfo')
      storage.local.remove('permissions')
    }
  }

  return {
    token,
    userInfo,
    permissions,
    isLoggedIn,
    username,
    realName,
    avatar,
    role,
    hasPermission,
    setToken,
    setUserInfo,
    setPermissions,
    loginByPassword,
    loginByPhone,
    fetchUserInfo,
    logout
  }
})
