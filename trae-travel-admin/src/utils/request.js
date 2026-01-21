import axios from 'axios'
import { ElMessage } from "element-plus";

// 注意：这里不再从 main.js 引入 globals，以避免循环依赖导致程序崩溃

// 创建一个 axios 实例
const service = axios.create({
  // 开发环境下使用相对路径，配合 vite.config.js 的 proxy 代理解决跨域
  // 注意：这里改为相对路径 '/' 或空，这样请求就会先发给前端开发服务器，再由开发服务器转发给后端
  baseURL: '/', 
  // 请求超时时间
  timeout: 5000 
})

// 请求拦截器：在发送请求之前做些什么
service.interceptors.request.use(
  config => {
    // 从本地存储获取 token
    const token = localStorage.getItem('token')
    if (token) {
      // 如果 token 存在，就把它加到请求头里
      // 注意：这里需要根据你后端的实际要求来设置请求头名称，常见的有 'Authorization' 或 'token'
      config.headers['token'] = token
    }
    return config
  },
  error => {
    // 对请求错误做些什么
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器：在接收到响应之后做些什么
service.interceptors.response.use(
  response => {
    // 这里的 response.data 就是后端返回的实际数据
    return response.data
  },
  error => {
    // 对响应错误做些什么（比如 404, 500 等）
    console.error('响应错误:', error)
    return Promise.reject(error)
  }
)

export default service
