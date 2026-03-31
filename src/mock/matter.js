import Mock from 'mockjs'

// 生成事项数据
const generateMatters = () => {
  const matters = []
  const categories = ['行政许可', '公共服务', '行政确认', '行政给付', '其他']
  const statuses = ['active', 'inactive', 'suspended']
  const statusNames = { active: '正常', inactive: '停用', suspended: '暂停' }
  
  for (let i = 1; i <= 45; i++) {
    const status = statuses[Mock.Random.integer(0, 2)]
    matters.push({
      id: i,
      code: `MATTER${String(i).padStart(4, '0')}`,
      name: Mock.mock('@ctitle(8, 20)'),
      category: categories[Mock.Random.integer(0, 4)],
      department: Mock.mock('@ctitle(4, 8)') + '局',
      status,
      statusName: statusNames[status],
      description: Mock.mock('@cparagraph(1, 2)'),
      requiredMaterials: Mock.mock('@ctitle(5, 10)'),
      processTime: Mock.Random.integer(1, 30) + '个工作日',
      isOnline: Mock.Random.boolean(),
      isFree: Mock.Random.boolean(),
      fee: Mock.Random.float(0, 500, 2, 2),
      viewCount: Mock.Random.integer(50, 5000),
      createTime: Mock.mock('@datetime'),
      updateTime: Mock.mock('@datetime')
    })
  }
  return matters
}

const matterList = generateMatters()

// 获取事项列表
Mock.mock(/\/api\/matter\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword')
  const category = url.searchParams.get('category')
  const status = url.searchParams.get('status')
  
  let filteredList = [...matterList]
  
  if (keyword) {
    filteredList = filteredList.filter(item => 
      item.name.includes(keyword) || item.code.includes(keyword)
    )
  }
  
  if (category) {
    filteredList = filteredList.filter(item => item.category === category)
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

// 获取事项详情
Mock.mock(/\/api\/matter\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.match(/\/matter\/(\d+)/)[1])
  const matter = matterList.find(m => m.id === id) || matterList[0]
  
  return {
    code: 200,
    message: 'success',
    data: matter
  }
})

// 创建事项
Mock.mock(/\/api\/matter$/, 'post', {
  code: 200,
  message: '创建成功',
  data: { id: Mock.Random.integer(100, 999) }
})

// 更新事项
Mock.mock(/\/api\/matter\/\d+$/, 'put', {
  code: 200,
  message: '更新成功',
  data: null
})

// 删除事项
Mock.mock(/\/api\/matter\/\d+$/, 'delete', {
  code: 200,
  message: '删除成功',
  data: null
})

// 更新事项状态
Mock.mock(/\/api\/matter\/\d+\/status/, 'patch', {
  code: 200,
  message: '状态更新成功',
  data: null
})

// 获取事项分类
Mock.mock(/\/api\/matter\/category\/list/, 'get', {
  code: 200,
  message: 'success',
  data: [
    { id: 1, name: '行政许可', code: 'license' },
    { id: 2, name: '公共服务', code: 'service' },
    { id: 3, name: '行政确认', code: 'confirm' },
    { id: 4, name: '行政给付', code: 'payment' },
    { id: 5, name: '其他', code: 'other' }
  ]
})

// 获取办理流程
Mock.mock(/\/api\/matter\/\d+\/process/, 'get', {
  code: 200,
  message: 'success',
  data: [
    { id: 1, name: '申请提交', description: '用户在线提交申请材料', sort: 1 },
    { id: 2, name: '材料审核', description: '工作人员审核申请材料', sort: 2 },
    { id: 3, name: '受理通知', description: '发送受理通知书', sort: 3 },
    { id: 4, name: '业务办理', description: '进行业务审批处理', sort: 4 },
    { id: 5, name: '结果反馈', description: '反馈办理结果', sort: 5 }
  ]
})

// 更新办理流程
Mock.mock(/\/api\/matter\/\d+\/process/, 'put', {
  code: 200,
  message: '流程更新成功',
  data: null
})
