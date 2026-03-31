// 认证相关接口
import request from '@/utils/request'

export const authApi = {
  // 账号密码登录
  loginByPassword(data) {
    return request.post('/auth/login/password', data)
  },
  
  // 手机号验证码登录
  loginByPhone(data) {
    return request.post('/auth/login/phone', data)
  },
  
  // 发送验证码
  sendCode(phone) {
    return request.post('/auth/code/send', { phone })
  },
  
  // 忘记密码
  forgotPassword(data) {
    return request.post('/auth/password/forgot', data)
  },
  
  // 重置密码
  resetPassword(data) {
    return request.post('/auth/password/reset', data)
  },
  
  // 获取用户信息
  getUserInfo() {
    return request.get('/auth/user/info')
  },
  
  // 退出登录
  logout() {
    return request.post('/auth/logout')
  }
}
