import Mock from 'mockjs'

// 获取系统配置
Mock.mock(/\/api\/system\/config/, 'get', {
  code: 200,
  message: 'success',
  data: {
    siteName: '政府服务管理平台',
    siteLogo: '/logo.png',
    siteFavicon: '/favicon.ico',
    siteDescription: '提供高效便捷的政务服务',
    contactPhone: '400-123-4567',
    contactEmail: 'service@gov.cn',
    address: '北京市朝阳区政务服务中心',
    icp: '京ICP备12345678号',
    copyright: '© 2024 政府服务管理平台 版权所有',
    theme: 'default',
    loginType: ['password', 'phone']
  }
})

// 更新系统配置
Mock.mock(/\/api\/system\/config/, 'put', {
  code: 200,
  message: '配置更新成功',
  data: null
})

// 生成日志数据
const generateLogs = () => {
  const logs = []
  const types = ['login', 'logout', 'create', 'update', 'delete', 'query']
  const typeNames = { 
    login: '登录', 
    logout: '退出', 
    create: '创建', 
    update: '更新', 
    delete: '删除', 
    query: '查询' 
  }
  const modules = ['用户管理', '内容管理', '事项管理', '系统设置', '数据统计']
  const statuses = ['success', 'fail']
  const statusNames = { success: '成功', fail: '失败' }
  
  for (let i = 1; i <= 100; i++) {
    const type = types[Mock.Random.integer(0, 5)]
    const status = statuses[Mock.Random.integer(0, 1)]
    logs.push({
      id: i,
      username: Mock.mock('@cname'),
      type,
      typeName: typeNames[type],
      module: modules[Mock.Random.integer(0, 4)],
      description: Mock.mock('@ctitle(10, 20)'),
      ip: Mock.mock('@ip'),
      status,
      statusName: statusNames[status],
      createTime: Mock.mock('@datetime')
    })
  }
  return logs
}

const logList = generateLogs()

// 获取日志列表
Mock.mock(/\/api\/system\/log\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword')
  const type = url.searchParams.get('type')
  const status = url.searchParams.get('status')
  
  let filteredList = [...logList]
  
  if (keyword) {
    filteredList = filteredList.filter(item => 
      item.username.includes(keyword) || 
      item.description.includes(keyword)
    )
  }
  
  if (type) {
    filteredList = filteredList.filter(item => item.type === type)
  }
  
  if (status) {
    filteredList = filteredList.filter(item => item.status === status)
  }
  
  const start = (page - 1) * pageSize
  const end = start + pageSize
  
  return {
    code: 200,
    message: 'success',
    data: {
      list: filteredList.slice(start, end),
      total: filteredList.length,
      page,
      pageSize
    }
  }
})

// 删除日志
Mock.mock(/\/api\/system\/log\/\d+$/, 'delete', {
  code: 200,
  message: '删除成功',
  data: null
})

// 清空日志
Mock.mock(/\/api\/system\/log\/clear/, 'post', {
  code: 200,
  message: '日志已清空',
  data: null
})

// 获取安全策略
Mock.mock(/\/api\/system\/security\/policy/, 'get', {
  code: 200,
  message: 'success',
  data: {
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
  }
})

// 更新安全策略
Mock.mock(/\/api\/system\/security\/policy/, 'put', {
  code: 200,
  message: '安全策略更新成功',
  data: null
})
