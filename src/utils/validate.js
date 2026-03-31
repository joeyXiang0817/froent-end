// 表单验证工具

// 手机号验证
export const validatePhone = (rule, value, callback) => {
  const phoneReg = /^1[3-9]\d{9}$/
  if (!value) {
    callback(new Error('请输入手机号'))
  } else if (!phoneReg.test(value)) {
    callback(new Error('手机号格式不正确'))
  } else {
    callback()
  }
}

// 邮箱验证
export const validateEmail = (rule, value, callback) => {
  const emailReg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  if (!value) {
    callback(new Error('请输入邮箱'))
  } else if (!emailReg.test(value)) {
    callback(new Error('邮箱格式不正确'))
  } else {
    callback()
  }
}

// 密码验证（6-20位，必须包含字母和数字）
export const validatePassword = (rule, value, callback) => {
  const passwordReg = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,20}$/
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (!passwordReg.test(value)) {
    callback(new Error('密码需6-20位，包含字母和数字'))
  } else {
    callback()
  }
}

// 确认密码验证
export const createConfirmPasswordValidator = (passwordRef) => {
  return (rule, value, callback) => {
    if (!value) {
      callback(new Error('请确认密码'))
    } else if (value !== passwordRef.value) {
      callback(new Error('两次输入的密码不一致'))
    } else {
      callback()
    }
  }
}

// 验证码验证
export const validateCode = (rule, value, callback) => {
  const codeReg = /^\d{4,6}$/
  if (!value) {
    callback(new Error('请输入验证码'))
  } else if (!codeReg.test(value)) {
    callback(new Error('验证码格式不正确'))
  } else {
    callback()
  }
}

// 身份证号验证
export const validateIdCard = (rule, value, callback) => {
  const idCardReg = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/
  if (!value) {
    callback(new Error('请输入身份证号'))
  } else if (!idCardReg.test(value)) {
    callback(new Error('身份证号格式不正确'))
  } else {
    callback()
  }
}

// 常用验证规则
export const rules = {
  required: { required: true, message: '此项为必填项', trigger: 'blur' },
  phone: { validator: validatePhone, trigger: 'blur' },
  email: { validator: validateEmail, trigger: 'blur' },
  password: { validator: validatePassword, trigger: 'blur' },
  code: { validator: validateCode, trigger: 'blur' },
  idCard: { validator: validateIdCard, trigger: 'blur' }
}
