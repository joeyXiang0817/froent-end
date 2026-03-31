// 内容管理相关接口
import request from '@/utils/request'

export const contentApi = {
  // 获取内容列表
  getContentList(params) {
    return request.get('/content/list', { params })
  },
  
  // 获取内容详情
  getContentDetail(id) {
    return request.get(`/content/${id}`)
  },
  
  // 创建内容
  createContent(data) {
    return request.post('/content', data)
  },
  
  // 更新内容
  updateContent(id, data) {
    return request.put(`/content/${id}`, data)
  },
  
  // 删除内容
  deleteContent(id) {
    return request.delete(`/content/${id}`)
  },
  
  // 发布内容
  publishContent(id) {
    return request.post(`/content/${id}/publish`)
  },
  
  // 下架内容
  unpublishContent(id) {
    return request.post(`/content/${id}/unpublish`)
  },
  
  // 获取分类列表
  getCategoryList() {
    return request.get('/content/category/list')
  }
}
