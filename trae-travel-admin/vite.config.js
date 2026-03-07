import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    // 代理配置，解决开发环境跨域问题
    proxy: {
      '/api': {
        // 这里的 target 是你后端的实际地址
        target: 'http://localhost:9090',
        // 是否允许跨域
        changeOrigin: true,
        // 如果后端接口没有 /api 前缀，可以开启下面的 rewrite
        // rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
