import Mock from 'mockjs'

// 生成意见数据
const generateFeedbacks = () => {
  const feedbacks = []
  const types = ['suggestion', 'complaint', 'praise', 'consult']
  const typeNames = { suggestion: '意见建议', complaint: '投诉举报', praise: '表扬感谢', consult: '咨询求助' }
  const statuses = ['pending', 'processing', 'resolved', 'closed']
  const statusNames = { pending: '待处理', processing: '处理中', resolved: '已解决', closed: '已关闭' }
  
  for (let i = 1; i <= 40; i++) {
    const type = types[Mock.Random.integer(0, 3)]
    const status = statuses[Mock.Random.integer(0, 3)]
    feedbacks.push({
      id: i,
      title: Mock.mock('@ctitle(10, 25)'),
      content: Mock.mock('@cparagraph(2, 5)'),
      type,
      typeName: typeNames[type],
      status,
      statusName: statusNames[status],
      submitter: Mock.mock('@cname'),
      phone: Mock.mock(/^1[3-9]\d{9}$/),
      submitTime: Mock.mock('@datetime'),
      reply: status === 'resolved' || status === 'closed' ? Mock.mock('@cparagraph(1, 3)') : null,
      replyTime: status === 'resolved' || status === 'closed' ? Mock.mock('@datetime') : null,
      replyBy: status === 'resolved' || status === 'closed' ? Mock.mock('@cname') : null
    })
  }
  return feedbacks
}

const feedbackList = generateFeedbacks()

// 生成投票数据
const generateVotes = () => {
  const votes = []
  const statuses = ['draft', 'ongoing', 'ended']
  const statusNames = { draft: '草稿', ongoing: '进行中', ended: '已结束' }
  
  for (let i = 1; i <= 25; i++) {
    const status = statuses[Mock.Random.integer(0, 2)]
    const totalVotes = Mock.Random.integer(100, 5000)
    const options = []
    const optionCount = Mock.Random.integer(2, 5)
    
    for (let j = 1; j <= optionCount; j++) {
      const optionVotes = Mock.Random.integer(10, Math.floor(totalVotes / optionCount))
      options.push({
        id: j,
        text: Mock.mock('@ctitle(5, 15)'),
        votes: optionVotes,
        percentage: Math.floor((optionVotes / totalVotes) * 100)
      })
    }
    
    votes.push({
      id: i,
      title: Mock.mock('@ctitle(10, 30)'),
      description: Mock.mock('@cparagraph(1, 2)'),
      status,
      statusName: statusNames[status],
      startTime: Mock.mock('@datetime'),
      endTime: status === 'ended' ? Mock.mock('@datetime') : null,
      totalVotes,
      options,
      createTime: Mock.mock('@datetime')
    })
  }
  return votes
}

const voteList = generateVotes()

// 获取意见列表
Mock.mock(/\/api\/feedback\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword')
  const type = url.searchParams.get('type')
  const status = url.searchParams.get('status')
  
  let filteredList = [...feedbackList]
  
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

// 获取意见详情
Mock.mock(/\/api\/feedback\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.match(/\/feedback\/(\d+)/)[1])
  const feedback = feedbackList.find(f => f.id === id) || feedbackList[0]
  
  return {
    code: 200,
    message: 'success',
    data: feedback
  }
})

// 回复意见
Mock.mock(/\/api\/feedback\/\d+\/reply/, 'post', {
  code: 200,
  message: '回复成功',
  data: null
})

// 删除意见
Mock.mock(/\/api\/feedback\/\d+$/, 'delete', {
  code: 200,
  message: '删除成功',
  data: null
})

// 获取投票列表
Mock.mock(/\/api\/vote\/list/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const page = parseInt(url.searchParams.get('page')) || 1
  const pageSize = parseInt(url.searchParams.get('pageSize')) || 10
  const keyword = url.searchParams.get('keyword')
  const status = url.searchParams.get('status')
  
  let filteredList = [...voteList]
  
  if (keyword) {
    filteredList = filteredList.filter(item => item.title.includes(keyword))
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

// 获取投票详情
Mock.mock(/\/api\/vote\/\d+/, 'get', (options) => {
  const id = parseInt(options.url.match(/\/vote\/(\d+)/)[1])
  const vote = voteList.find(v => v.id === id) || voteList[0]
  
  return {
    code: 200,
    message: 'success',
    data: vote
  }
})

// 创建投票
Mock.mock(/\/api\/vote$/, 'post', {
  code: 200,
  message: '创建成功',
  data: { id: Mock.Random.integer(100, 999) }
})

// 更新投票
Mock.mock(/\/api\/vote\/\d+$/, 'put', {
  code: 200,
  message: '更新成功',
  data: null
})

// 删除投票
Mock.mock(/\/api\/vote\/\d+$/, 'delete', {
  code: 200,
  message: '删除成功',
  data: null
})

// 结束投票
Mock.mock(/\/api\/vote\/\d+\/end/, 'post', {
  code: 200,
  message: '投票已结束',
  data: null
})
