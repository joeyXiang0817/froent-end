import Mock from 'mockjs'

// 生成内容数据
const generateContents = () => {
  const contents = []
  const types = ['news', 'notice', 'policy']
  const typeNames = { news: '新闻', notice: '公告', policy: '政策文件' }
  const statuses = ['draft', 'published', 'archived']
  const statusNames = { draft: '草稿', published: '已发布', archived: '已归档' }
  
  for (let i = 1; i <= 60; i++) {
    const type = types[Mock.Random.integer(0, 2)]
    const status = statuses[Mock.Random.integer(0, 2)]
    contents.push({
      id: i,
      title: Mock.mock('@ctitle(10, 30)'),
      type,
      typeName: typeNames[type],
      summary: Mock.mock('@cparagraph(1, 3)'),
      content: Mock.mock('@cparagraph(5, 20)'),
      cover: Mock.Random.image('300x200', '#4A90E2', '#FFF', typeNames[type]),
      author: Mock.mock('@cname'),
      status,
      statusName: statusNames[status],
      viewCount: Mock.Random.integer(100, 10000),
      publishTime: status === 'published' ? Mock.mock('@datetime') : null,
      createTime: Mock.mock('@datetime'),
      updateTime: Mock.mock('@datetime')
    })
  }
  return contents
}

const contentList = generateContents()

// 获取内容列表
Mock.mock(/\/api\/content\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword')
  const type = url.searchParams.get('type')
  const status = url.searchParams.get('status')
  
  let filteredList = [...contentList]
  
  if (keyword) {
    filteredList = filteredList.filter(item => item.title.includes(keyword))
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

// 获取内容详情
Mock.mock(/\/api\/content\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.match(/\/content\/(\d+)/)[1])
  const content = contentList.find(c => c.id === id) || contentList[0]
  
  return {
    code: 200,
    message: 'success',
    data: content
  }
})

// 创建内容
Mock.mock(/\/api\/content$/, 'post', {
  code: 200,
  message: '创建成功',
  data: { id: Mock.Random.integer(100, 999) }
})

// 更新内容
Mock.mock(/\/api\/content\/\d+$/, 'put', {
  code: 200,
  message: '更新成功',
  data: null
})

// 删除内容
Mock.mock(/\/api\/content\/\d+$/, 'delete', {
  code: 200,
  message: '删除成功',
  data: null
})

// 发布内容
Mock.mock(/\/api\/content\/\d+\/publish/, 'post', {
  code: 200,
  message: '发布成功',
  data: null
})

// 下架内容
Mock.mock(/\/api\/content\/\d+\/unpublish/, 'post', {
  code: 200,
  message: '下架成功',
  data: null
})

// 获取分类列表
Mock.mock(/\/api\/content\/category\/list/, 'get', {
  code: 200,
  message: 'success',
  data: [
    { id: 1, name: '新闻动态', code: 'news', sort: 1 },
    { id: 2, name: '通知公告', code: 'notice', sort: 2 },
    { id: 3, name: '政策文件', code: 'policy', sort: 3 },
    { id: 4, name: '办事指南', code: 'guide', sort: 4 },
    { id: 5, name: '常见问题', code: 'faq', sort: 5 }
  ]
})
