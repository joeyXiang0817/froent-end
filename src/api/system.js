// 系统设置相关接口
import request from '@/utils/request'

export const systemApi = {
  // 获取系统配置
  getSystemConfig() {
    return request.get('/system/config')
  },
  
  // 更新系统配置
  updateSystemConfig(data) {
    return request.put('/system/config', data)
  },
  
  // 获取日志列表
  getLogList(params) {
    return request.get('/system/log/list', { params })
  },
  
  // 删除日志
  deleteLog(id) {
    return request.delete(`/system/log/${id}`)
  },
  
  // 清空日志
  clearLogs() {
    return request.post('/system/log/clear')
  },
  
  // 导出日志
  exportLogs(params) {
    return request.get('/system/log/export', { 
      params,
      responseType: 'blob'
    })
  },
  
  // 获取安全策略
  getSecurityPolicy() {
    return request.get('/system/security/policy')
  },
  
  // 更新安全策略
  updateSecurityPolicy(data) {
    return request.put('/system/security/policy', data)
  }
}
