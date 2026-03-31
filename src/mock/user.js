import Mock from 'mockjs'

// 生成用户数据
const generateUsers = () => {
  const users = []
  const roles = ['超级管理员', '系统管理员', '内容管理员', '普通用户', '审核员']
  const departments = ['技术部', '运营部', '客服部', '行政部', '财务部']
  
  for (let i = 1; i <= 50; i++) {
    users.push({
      id: i,
      username: Mock.mock('@string("lower", 6, 10)'),
      realName: Mock.mock('@cname'),
      phone: Mock.mock(/^1[3-9]\d{9}$/),
      email: Mock.mock('@email'),
      avatar: `https://cube.elemecdn.com/${i}/88/03b0d39583f48206768a7534e55bcpng.png`,
      role: roles[Mock.Random.integer(0, 4)],
      roleId: Mock.Random.integer(1, 5),
      department: departments[Mock.Random.integer(0, 4)],
      status: Mock.Random.integer(0, 1),
      createTime: Mock.mock('@datetime'),
      lastLoginTime: Mock.mock('@datetime')
    })
  }
  return users
}

const userList = generateUsers()

// 获取用户列表
Mock.mock(/\/api\/user\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword')
  const status = url.searchParams.get('status')
  
  let filteredList = [...userList]
  
  if (keyword) {
    filteredList = filteredList.filter(user => 
      user.realName.includes(keyword) || 
      user.username.includes(keyword) ||
      user.phone.includes(keyword)
    )
  }
  
  if (status !== null && status !== undefined && status !== '') {
    filteredList = filteredList.filter(user => user.status === parseInt(status))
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

// 获取用户详情
Mock.mock(/\/api\/user\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.match(/\/user\/(\d+)/)[1])
  const user = userList.find(u => u.id === id) || userList[0]
  
  return {
    code: 200,
    message: 'success',
    data: user
  }
})

// 创建用户
Mock.mock(/\/api\/user$/, 'post', {
  code: 200,
  message: '创建成功',
  data: { id: Mock.Random.integer(100, 999) }
})

// 更新用户
Mock.mock(/\/api\/user\/\d+$/, 'put', {
  code: 200,
  message: '更新成功',
  data: null
})

// 删除用户
Mock.mock(/\/api\/user\/\d+$/, 'delete', {
  code: 200,
  message: '删除成功',
  data: null
})

// 批量删除用户
Mock.mock(/\/api\/user\/batch-delete/, 'post', {
  code: 200,
  message: '批量删除成功',
  data: null
})

// 更新用户状态
Mock.mock(/\/api\/user\/\d+\/status/, 'patch', {
  code: 200,
  message: '状态更新成功',
  data: null
})

// 重置用户密码
Mock.mock(/\/api\/user\/\d+\/reset-password/, 'post', {
  code: 200,
  message: '密码重置成功',
  data: { newPassword: '123456' }
})

// 获取角色列表
Mock.mock(/\/api\/role\/list/, 'get', {
  code: 200,
  message: 'success',
  data: [
    { id: 1, name: '超级管理员', description: '系统最高权限' },
    { id: 2, name: '系统管理员', description: '系统管理权限' },
    { id: 3, name: '内容管理员', description: '内容管理权限' },
    { id: 4, name: '普通用户', description: '普通操作权限' },
    { id: 5, name: '审核员', description: '内容审核权限' }
  ]
})

// 获取权限列表
Mock.mock(/\/api\/permission\/list/, 'get', {
  code: 200,
  message: 'success',
  data: [
    { id: 1, name: '用户管理', code: 'user:*' },
    { id: 2, name: '用户查看', code: 'user:view' },
    { id: 3, name: '用户编辑', code: 'user:edit' },
    { id: 4, name: '内容管理', code: 'content:*' },
    { id: 5, name: '内容查看', code: 'content:view' },
    { id: 6, name: '内容编辑', code: 'content:edit' },
    { id: 7, name: '事项管理', code: 'matter:*' },
    { id: 8, name: '数据统计', code: 'statistics:*' },
    { id: 9, name: '系统设置', code: 'system:*' }
  ]
})
