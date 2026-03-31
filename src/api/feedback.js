// 意见/投票管理相关接口
import request from '@/utils/request'

export const feedbackApi = {
  // 获取意见列表
  getFeedbackList(params) {
    return request.get('/feedback/list', { params })
  },
  
  // 获取意见详情
  getFeedbackDetail(id) {
    return request.get(`/feedback/${id}`)
  },
  
  // 回复意见
  replyFeedback(id, data) {
    return request.post(`/feedback/${id}/reply`, data)
  },
  
  // 删除意见
  deleteFeedback(id) {
    return request.delete(`/feedback/${id}`)
  },
  
  // 获取投票列表
  getVoteList(params) {
    return request.get('/vote/list', { params })
  },
  
  // 获取投票详情
  getVoteDetail(id) {
    return request.get(`/vote/${id}`)
  },
  
  // 创建投票
  createVote(data) {
    return request.post('/vote', data)
  },
  
  // 更新投票
  updateVote(id, data) {
    return request.put(`/vote/${id}`, data)
  },
  
  // 删除投票
  deleteVote(id) {
    return request.delete(`/vote/${id}`)
  },
  
  // 结束投票
  endVote(id) {
    return request.post(`/vote/${id}/end`)
  }
}
