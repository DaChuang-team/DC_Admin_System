<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <img src="../../assets/logo.png" alt="Logo" class="logo" v-if="false">
        <h2>旅游管理系统</h2>
        <p class="subtitle">{{ isLogin ? '管理员登录' : '管理员注册' }}</p>
      </div>
      
      <!-- 登录表单 -->
      <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef" v-if="isLogin">
        <el-form-item prop="adminName">
          <el-input 
            v-model="loginForm.adminName" 
            prefix-icon="User" 
            placeholder="请输入管理员账号" 
            size="large"
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-form-item prop="adminPassword">
          <el-input 
            v-model="loginForm.adminPassword" 
            prefix-icon="Lock" 
            type="password" 
            placeholder="请输入密码" 
            size="large"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <div class="login-options">
          <el-checkbox v-model="rememberMe">记住密码</el-checkbox>
          <a href="javascript:void(0)" class="forgot-password">忘记密码?</a>
        </div>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="handleLogin" class="login-button" size="large">登录系统</el-button>
        </el-form-item>
        <div class="switch-mode">
          <span>还没有账号？</span>
          <a href="javascript:void(0)" @click="isLogin = false">立即注册</a>
        </div>
      </el-form>

      <!-- 注册表单 -->
      <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef" v-else>
        <!-- 管理员账号输入框 -->
        <el-form-item prop="adminName">
          <el-input 
            v-model="registerForm.adminName" 
            prefix-icon="User" 
            placeholder="请设置管理员账号" 
            size="large"
          />
        </el-form-item>
        <!-- 密码输入框 -->
        <el-form-item prop="adminPassword">
          <el-input 
            v-model="registerForm.adminPassword" 
            prefix-icon="Lock" 
            type="password" 
            placeholder="请设置密码" 
            size="large"
            show-password
          />
        </el-form-item>
        <!-- 确认密码输入框 -->
        <el-form-item prop="confirmPassword">
          <el-input 
            v-model="registerForm.confirmPassword" 
            prefix-icon="Lock" 
            type="password" 
            placeholder="请再次输入密码" 
            size="large"
            show-password
          />
        </el-form-item>
        <!-- 邀请码输入框 (新增) -->
        <el-form-item prop="inviteCode">
          <el-input 
            v-model="registerForm.inviteCode" 
            prefix-icon="Ticket" 
            placeholder="请输入管理员邀请码" 
            size="large"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="success" :loading="loading" @click="handleRegister" class="login-button" size="large">注册账号</el-button>
        </el-form-item>
        <div class="switch-mode">
          <span>已有账号？</span>
          <a href="javascript:void(0)" @click="isLogin = true">返回登录</a>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Ticket } from '@element-plus/icons-vue'
// 导入我们封装好的请求工具，用于和后端通信
// 使用 axios 作为请求工具，避免模块未找到问题
import axios from 'axios'

// 创建 axios 实例，配置基础路径和超时时间
const request = axios.create({
  // baseURL 设置为 '/'，这样我们在下面写接口路径时就可以直接写完整路径（如 /api/admins/login）
  // 这样可以避免出现 /api/api/admins/login 这种重复前缀导致的错误
  baseURL: '/', 
  timeout: 10000
})

// 添加请求拦截器，统一处理 token
request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// 添加响应拦截器，统一处理错误
request.interceptors.response.use(
  response => response.data,
  error => {
    // 统一错误提示
    // 如果后端返回了错误信息，就用后端的；否则根据错误状态给出提示
    let msg = '服务器异常，请检查后端服务是否启动'
    if (error.response) {
      msg = error.response.data?.message || `请求失败，状态码: ${error.response.status}`
    } else if (error.request) {
      msg = '网络异常，无法连接到服务器，请检查后端端口 9090 是否开放'
    }
    console.error('请求错误详情:', error)
    return Promise.reject(error)
  }
)

const router = useRouter()
const loginFormRef = ref()
const registerFormRef = ref()
const loading = ref(false)
const rememberMe = ref(false)
const isLogin = ref(true)

// 从本地存储加载用户名和密码
const loadSavedCredentials = () => {
  const savedUser = localStorage.getItem('savedUsername')
  const savedPass = localStorage.getItem('savedPassword')
  
  if (savedUser && savedPass) {
    loginForm.adminName = savedUser
    loginForm.adminPassword = savedPass
    rememberMe.value = true
  }
}

onMounted(() => {
  loadSavedCredentials()
})

const loginForm = reactive({
  adminName: 'admin',      // 这里的字段名改为 adminName，与后端注册保持一致
  adminPassword: 'admin'   // 这里的字段名改为 adminPassword
})

// 注册表单的数据模型，字段名需要和后端接口保持一致
const registerForm = reactive({
  adminName: '',      // 管理员账号
  adminPassword: '',  // 密码
  confirmPassword: '', // 确认密码（仅前端校验用）
  inviteCode: '',     // 邀请码 (新增)
  adminRole: '管理员'  // 角色，默认设置为“管理员”
})

const loginRules = {
  adminName: [
    { required: true, message: '请输入管理员账号', trigger: 'blur' },
    { min: 3, message: '用户名长度至少为3个字符', trigger: 'blur' }
  ],
  adminPassword: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 5, message: '密码长度至少为5个字符', trigger: 'blur' }
  ]
}

const registerRules = {
  adminName: [
    { required: true, message: '请设置管理员账号', trigger: 'blur' },
    { min: 3, message: '用户名长度至少为3个字符', trigger: 'blur' }
  ],
  adminPassword: [
    { required: true, message: '请设置密码', trigger: 'blur' },
    { min: 5, message: '密码长度至少为5个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: any) => {
        if (value === '') {
          callback(new Error('请再次输入密码'))
        } else if (value !== registerForm.adminPassword) {
          callback(new Error('两次输入密码不一致!'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  inviteCode: [
    { required: true, message: '请输入管理员邀请码', trigger: 'blur' }
  ]
}

// 处理登录逻辑
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    // 使用 await 等待表单校验结果
    await loginFormRef.value.validate()
    
    loading.value = true
    const submitData = {
      adminName: loginForm.adminName,
      adminPassword: loginForm.adminPassword
    }

    const res: any = await request.post('/api/admins/login', submitData)
    console.log('登录成功返回:', res)

    if (rememberMe.value) {
      localStorage.setItem('savedUsername', loginForm.adminName)
      localStorage.setItem('savedPassword', loginForm.adminPassword)
    } else {
      localStorage.removeItem('savedUsername')
      localStorage.removeItem('savedPassword')
    }
    
    const token = res.token || (res.data && res.data.token) || 'mock-token'
    localStorage.setItem('token', token)
    
    // 构造存储的用户信息，确保包含 adminName
    const userInfo = {
      adminName: loginForm.adminName,
      nickname: loginForm.adminName,
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
      ...(res.admin || res.data || {}) // 合并后端返回的其他数据
    }
    
    // 强制覆盖：不管后端返回什么，我们都确保 nickname 和 adminName 是当前登录的账号
    userInfo.adminName = loginForm.adminName
    userInfo.nickname = loginForm.adminName
    
    localStorage.setItem('user', JSON.stringify(userInfo))
    
    ElMessage.success('登录成功，欢迎回来！')
    
    // 使用 setTimeout 稍微延迟跳转，确保消息提示能被看到，且跳转逻辑更稳定
    setTimeout(() => {
      router.push('/layout/dashboard')
    }, 500)
    
  } catch (error: any) {
    // 如果是表单校验失败，error 会是校验结果对象，不需要提示服务器异常
    if (error && typeof error === 'object' && !error.response) {
      return
    }
    
    console.error('登录失败详情:', error)
    let errorMsg = '登录失败'
    
    if (error.response) {
      // 后端返回了响应，但状态码不是 2xx
      errorMsg = error.response.data?.message || error.response.data?.error || `账号或密码错误(${error.response.status})`
    } else if (error.request) {
      // 请求发送了，但没收到响应
      errorMsg = '无法连接到服务器，请检查后端 9090 端口是否启动'
    } else {
      // 其他错误
      errorMsg = error.message || '登录请求发起失败'
    }
    
    ElMessage.error(errorMsg)
  } finally {
    loading.value = false
  }
}

// 处理注册逻辑
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  try {
    // 使用 await 等待表单校验结果
    await registerFormRef.value.validate()
    
    loading.value = true
    // 构造提交给后端的 JSON 数据，仅包含后端要求的字段
    const submitData = {
      adminName: registerForm.adminName,
      adminPassword: registerForm.adminPassword,
      inviteCode: registerForm.inviteCode
    }
    
    const res = await request.post('/api/admins/register', submitData)
    console.log('注册结果:', res)
    
    ElMessage.success('注册成功，请登录！')
    
    loginForm.adminName = registerForm.adminName
    loginForm.adminPassword = registerForm.adminPassword
    isLogin.value = true
    
    registerForm.adminName = ''
    registerForm.adminPassword = ''
    registerForm.confirmPassword = ''
    registerForm.inviteCode = '' // 清空邀请码
  } catch (error: any) {
    // 如果是表单校验失败，直接返回
    if (error && typeof error === 'object' && !error.response) {
      return
    }
    
    console.error('注册失败详情:', error)
    let errorMsg = '注册失败'
    
    if (error.response) {
      // 后端返回了响应，但状态码不是 2xx
      errorMsg = error.response.data?.message || error.response.data?.error || `服务器错误(${error.response.status})`
      console.log('后端错误响应:', error.response.data)
    } else if (error.request) {
      // 请求发送了，但没收到响应
      errorMsg = '无法连接到服务器，请检查后端 9090 端口是否启动'
    } else {
      // 其他错误
      errorMsg = error.message || '注册请求发起失败'
    }
    
    ElMessage.error(errorMsg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #1976d2, #64b5f6);
  background-size: cover;
}

.login-box {
  width: 420px;
  padding: 40px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  width: 80px;
  margin-bottom: 15px;
}

.login-header h2 {
  font-weight: 600;
  color: #1976d2;
  margin-bottom: 8px;
  font-size: 28px;
}

.subtitle {
  color: #666;
  font-size: 16px;
  margin-top: 0;
}

.login-button {
  width: 100%;
  height: 50px;
  font-size: 16px;
  margin-top: 10px;
  border-radius: 6px;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  color: #606266;
}

.forgot-password {
  color: #1976d2;
  text-decoration: none;
}

.forgot-password:hover {
  text-decoration: underline;
}

.switch-mode {
  text-align: center;
  margin-top: 15px;
  font-size: 14px;
  color: #606266;
}

.switch-mode a {
  color: #1976d2;
  text-decoration: none;
  margin-left: 5px;
  font-weight: 500;
}

.switch-mode a:hover {
  text-decoration: underline;
}

/* 响应式调整 */
@media (max-width: 480px) {
  .login-box {
    width: 90%;
    padding: 30px;
  }
}
</style>