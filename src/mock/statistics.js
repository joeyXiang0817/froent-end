import Mock from 'mockjs'

// 获取首页统计数据
Mock.mock(/\/api\/statistics\/dashboard/, 'get', {
  code: 200,
  message: 'success',
  data: {
    // 核心指标
    totalUsers: Mock.Random.integer(5000, 50000),
    totalMatters: Mock.Random.integer(100, 500),
    totalContents: Mock.Random.integer(200, 1000),
    todayVisits: Mock.Random.integer(500, 5000),
    
    // 增长数据
    userGrowth: Mock.Random.float(-20, 50, 1, 1),
    matterGrowth: Mock.Random.float(-10, 30, 1, 1),
    contentGrowth: Mock.Random.float(-15, 40, 1, 1),
    visitGrowth: Mock.Random.float(-25, 60, 1, 1),
    
    // 待办事项
    pendingMatters: Mock.Random.integer(10, 100),
    pendingFeedbacks: Mock.Random.integer(5, 50),
    pendingAudits: Mock.Random.integer(10, 80)
  }
})

// 获取办件量统计
Mock.mock(/\/api\/statistics\/matter/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const type = url.searchParams.get('type') || 'month'
  
  const data = []
  const labels = []
  
  if (type === 'week') {
    labels.push('周一', '周二', '周三', '周四', '周五', '周六', '周日')
  } else if (type === 'month') {
    for (let i = 1; i <= 30; i++) {
      labels.push(`${i}日`)
    }
  } else {
    for (let i = 1; i <= 12; i++) {
      labels.push(`${i}月`)
    }
  }
  
  labels.forEach(() => {
    data.push(Mock.Random.integer(50, 500))
  })
  
  return {
    code: 200,
    message: 'success',
    data: {
      labels,
      data,
      total: data.reduce((a, b) => a + b, 0),
      completed: Math.floor(data.reduce((a, b) => a + b, 0) * 0.85)
    }
  }
})

// 获取用户活跃度统计
Mock.mock(/\/api\/statistics\/user-activity/, 'get', {
  code: 200,
  message: 'success',
  data: {
    dailyActive: Mock.Random.integer(1000, 10000),
    weeklyActive: Mock.Random.integer(5000, 50000),
    monthlyActive: Mock.Random.integer(20000, 200000),
    newUsersToday: Mock.Random.integer(50, 500),
    
    // 活跃用户趋势
    trend: {
      labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      data: Array.from({ length: 7 }, () => Mock.Random.integer(1000, 5000))
    }
  }
})

// 获取满意度统计
Mock.mock(/\/api\/statistics\/satisfaction/, 'get', {
  code: 200,
  message: 'success',
  data: {
    overall: Mock.Random.float(85, 99, 1, 1),
    verySatisfied: Mock.Random.integer(40, 60),
    satisfied: Mock.Random.integer(30, 50),
    neutral: Mock.Random.integer(5, 15),
    dissatisfied: Mock.Random.integer(1, 10),
    
    // 各维度评分
    dimensions: [
      { name: '服务态度', score: Mock.Random.float(80, 100, 1, 1) },
      { name: '办事效率', score: Mock.Random.float(75, 95, 1, 1) },
      { name: '流程便捷', score: Mock.Random.float(78, 98, 1, 1) },
      { name: '结果满意', score: Mock.Random.float(82, 100, 1, 1) }
    ]
  }
})

// 获取趋势数据
Mock.mock(/\/api\/statistics\/trend/, 'get', (options) => {
  const url = new URL(options.url, 'http://localhost')
  const days = parseInt(url.searchParams.get('days')) || 7
  
  const labels = []
  const visitData = []
  const matterData = []
  const userData = []
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    labels.push(`${date.getMonth() + 1}/${date.getDate()}`)
    
    visitData.push(Mock.Random.integer(500, 3000))
    matterData.push(Mock.Random.integer(50, 300))
    userData.push(Mock.Random.integer(20, 200))
  }
  
  return {
    code: 200,
    message: 'success',
    data: {
      labels,
      datasets: [
        { name: '访问量', data: visitData },
        { name: '办件量', data: matterData },
        { name: '新用户', data: userData }
      ]
    }
  }
})

// 获取区域分布数据
Mock.mock(/\/api\/statistics\/region/, 'get', {
  code: 200,
  message: 'success',
  data: [
    { name: '东城区', value: Mock.Random.integer(500, 2000) },
    { name: '西城区', value: Mock.Random.integer(500, 2000) },
    { name: '朝阳区', value: Mock.Random.integer(800, 3000) },
    { name: '丰台区', value: Mock.Random.integer(400, 1500) },
    { name: '石景山区', value: Mock.Random.integer(300, 1200) },
    { name: '海淀区', value: Mock.Random.integer(1000, 4000) },
    { name: '门头沟区', value: Mock.Random.integer(200, 800) },
    { name: '房山区', value: Mock.Random.integer(300, 1000) },
    { name: '通州区', value: Mock.Random.integer(400, 1500) },
    { name: '顺义区', value: Mock.Random.integer(300, 1200) }
  ]
})
