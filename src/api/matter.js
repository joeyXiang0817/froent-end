// 事项管理相关接口
import request from '@/utils/request'

export const matterApi = {
  // 获取事项列表
  getMatterList(params) {
    return request.get('/matter/list', { params })
  },
  
  // 获取事项详情
  getMatterDetail(id) {
    return request.get(`/matter/${id}`)
  },
  
  // 创建事项
  createMatter(data) {
    return request.post('/matter', data)
  },
  
  // 更新事项
  updateMatter(id, data) {
    return request.put(`/matter/${id}`, data)
  },
  
  // 删除事项
  deleteMatter(id) {
    return request.delete(`/matter/${id}`)
  },
  
  // 更新事项状态
  updateMatterStatus(id, status) {
    return request.patch(`/matter/${id}/status`, { status })
  },
  
  // 获取事项分类
  getMatterCategoryList() {
    return request.get('/matter/category/list')
  },
  
  // 获取办理流程
  getMatterProcess(id) {
    return request.get(`/matter/${id}/process`)
  },
  
  // 更新办理流程
  updateMatterProcess(id, data) {
    return request.put(`/matter/${id}/process`, data)
  }
}
