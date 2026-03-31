// Mock 数据入口
import Mock from 'mockjs'

// 设置延迟
Mock.setup({
  timeout: '200-500'
})

// 导入各模块 mock
import './auth'
import './user'
import './content'
import './matter'
import './statistics'
import './feedback'
import './system'

export default Mock
