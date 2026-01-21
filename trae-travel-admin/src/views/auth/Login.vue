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
        <el-form-item prop="username">
          <el-input 
            v-model="loginForm.username" 
            prefix-icon="User" 
            placeholder="请输入管理员账号" 
            size="large"
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="loginForm.password" 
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
        <el-form-item prop="username">
          <el-input 
            v-model="registerForm.username" 
            prefix-icon="User" 
            placeholder="请设置管理员账号" 
            size="large"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="registerForm.password" 
            prefix-icon="Lock" 
            type="password" 
            placeholder="请设置密码" 
            size="large"
            show-password
          />
        </el-form-item>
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
import { User, Lock } from '@element-plus/icons-vue'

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
    loginForm.username = savedUser
    loginForm.password = savedPass
    rememberMe.value = true
  }
}

onMounted(() => {
  loadSavedCredentials()
})

const loginForm = reactive({
  username: 'admin',
  password: 'admin'
})

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

const loginRules = {
  username: [
    { required: true, message: '请输入管理员账号', trigger: 'blur' },
    { min: 3, message: '用户名长度至少为3个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 5, message: '密码长度至少为5个字符', trigger: 'blur' }
  ]
}

const registerRules = {
  username: [
    { required: true, message: '请设置管理员账号', trigger: 'blur' },
    { min: 3, message: '用户名长度至少为3个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请设置密码', trigger: 'blur' },
    { min: 5, message: '密码长度至少为5个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: any) => {
        if (value === '') {
          callback(new Error('请再次输入密码'))
        } else if (value !== registerForm.password) {
          callback(new Error('两次输入密码不一致!'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        // 保存记住的用户名和密码
        if (rememberMe.value) {
          localStorage.setItem('savedUsername', loginForm.username)
          localStorage.setItem('savedPassword', loginForm.password)
        } else {
          localStorage.removeItem('savedUsername')
          localStorage.removeItem('savedPassword')
        }
        
        // 模拟登录成功
        localStorage.setItem('token', 'mock-token')
        localStorage.setItem('user', JSON.stringify({
          id: 1,
          username: loginForm.username,
          nickname: '管理员',
          avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
          role: 'admin'
        }))
        
        ElMessage.success('登录成功，欢迎回来！')
        router.push('/layout/dashboard')
      } catch (error) {
        console.error('登录失败:', error)
        ElMessage.error('登录失败，请检查用户名 and 密码')
      } finally {
        loading.value = false
      }
    }
  })
}

const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  await registerFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      loading.value = true
      try {
        // 模拟注册成功
        console.log('注册信息:', registerForm)
        
        // 注册成功后自动填充登录表单并切换到登录
        loginForm.username = registerForm.username
        loginForm.password = registerForm.password
        
        ElMessage.success('注册成功，请登录！')
        isLogin.value = true
        
        // 重置注册表单
        registerForm.username = ''
        registerForm.password = ''
        registerForm.confirmPassword = ''
      } catch (error) {
        console.error('注册失败:', error)
        ElMessage.error('注册失败，请稍后再试')
      } finally {
        loading.value = false
      }
    }
  })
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