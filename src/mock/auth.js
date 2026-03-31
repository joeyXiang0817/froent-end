import Mock from 'mockjs'

// 当前登录用户信息
const currentUser = {
  id: 1,
  username: 'admin',
  realName: '系统管理员',
  avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
  phone: '13800138000',
  email: 'admin@gov.cn',
  role: '超级管理员',
  roleId: 1,
  permissions: ['*']
}

// 账号密码登录
Mock.mock(/\/api\/auth\/login\/password/, 'post', (options) => {
  const { username, password } = JSON.parse(options.body)
  
  if ((username === 'admin' && password === 'admin123') || 
      (username === 'user' && password === 'user123')) {
    return {
      code: 200,
      message: '登录成功',
      data: {
        token: 'mock_token_' + Date.now(),
        user: username === 'admin' ? currentUser : {
          ...currentUser,
          id: 2,
          username: 'user',
          realName: '普通用户',
          role: '普通用户',
          roleId: 2,
          permissions: ['user:view', 'content:view']
        }
      }
    }
  }
  
  return {
    code: 401,
    message: '用户名或密码错误',
    data: null
  }
})

// 手机号验证码登录
Mock.mock(/\/api\/auth\/login\/phone/, 'post', (options) => {
  const { phone, code } = JSON.parse(options.body)
  
  if (code === '123456') {
    return {
      code: 200,
      message: '登录成功',
      data: {
        token: 'mock_token_' + Date.now(),
        user: currentUser
      }
    }
  }
  
  return {
    code: 401,
    message: '验证码错误',
    data: null
  }
})

// 发送验证码
Mock.mock(/\/api\/auth\/code\/send/, 'post', {
  code: 200,
  message: '验证码已发送',
  data: null
})

// 忘记密码
Mock.mock(/\/api\/auth\/password\/forgot/, 'post', (options) => {
  const { phone, code } = JSON.parse(options.body)
  
  if (code === '123456') {
    return {
      code: 200,
      message: '验证成功',
      data: { verifyToken: 'verify_token_' + Date.now() }
    }
  }
  
  return {
    code: 400,
    message: '验证码错误',
    data: null
  }
})

// 重置密码
Mock.mock(/\/api\/auth\/password\/reset/, 'post', {
  code: 200,
  message: '密码重置成功',
  data: null
})

// 获取用户信息
Mock.mock(/\/api\/auth\/user\/info/, 'get', {
  code: 200,
  message: 'success',
  data: currentUser
})

// 退出登录
Mock.mock(/\/api\/auth\/logout/, 'post', {
  code: 200,
  message: '退出成功',
  data: null
})
