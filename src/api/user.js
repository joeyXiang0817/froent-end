// 用户管理相关接口
import request from '@/utils/request'

export const userApi = {
  // 获取用户列表
  getUserList(params) {
    return request.get('/user/list', { params })
  },
  
  // 获取用户详情
  getUserDetail(id) {
    return request.get(`/user/${id}`)
  },
  
  // 创建用户
  createUser(data) {
    return request.post('/user', data)
  },
  
  // 更新用户
  updateUser(id, data) {
    return request.put(`/user/${id}`, data)
  },
  
  // 删除用户
  deleteUser(id) {
    return request.delete(`/user/${id}`)
  },
  
  // 批量删除用户
  batchDeleteUser(ids) {
    return request.post('/user/batch-delete', { ids })
  },
  
  // 更新用户状态
  updateUserStatus(id, status) {
    return request.patch(`/user/${id}/status`, { status })
  },
  
  // 重置用户密码
  resetUserPassword(id) {
    return request.post(`/user/${id}/reset-password`)
  },
  
  // 获取角色列表
  getRoleList() {
    return request.get('/role/list')
  },
  
  // 获取权限列表
  getPermissionList() {
    return request.get('/permission/list')
  }
}
