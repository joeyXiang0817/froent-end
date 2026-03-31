// 数据统计相关接口
import request from '@/utils/request'

export const statisticsApi = {
  // 获取首页统计数据
  getDashboardStats() {
    return request.get('/statistics/dashboard')
  },
  
  // 获取办件量统计
  getMatterStats(params) {
    return request.get('/statistics/matter', { params })
  },
  
  // 获取用户活跃度统计
  getUserActivityStats(params) {
    return request.get('/statistics/user-activity', { params })
  },
  
  // 获取满意度统计
  getSatisfactionStats(params) {
    return request.get('/statistics/satisfaction', { params })
  },
  
  // 获取趋势数据
  getTrendData(params) {
    return request.get('/statistics/trend', { params })
  },
  
  // 获取区域分布数据
  getRegionDistribution(params) {
    return request.get('/statistics/region', { params })
  }
}
