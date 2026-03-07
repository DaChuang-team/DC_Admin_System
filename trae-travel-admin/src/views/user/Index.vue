<template>
  <div class="user-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>用户与权限管理</span>
          <el-button v-if="activeTab === 'users'" type="primary" @click="handleAdd">添加用户</el-button>
        </div>
      </template>

      <!-- 使用标签页区分普通用户和管理员 -->
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <!-- 1. 普通用户标签页 -->
        <el-tab-pane label="用户列表" name="users">
          <el-table :data="userList" style="width: 100%" v-loading="loading">
            <el-table-column label="ID" width="100">
              <template #default="scope">
                {{ scope.row.userId || scope.row.user_id || scope.row.id || '无' }}
              </template>
            </el-table-column>
            <el-table-column label="用户名" width="150">
              <template #default="scope">
                {{ scope.row.userName || scope.row.user_name || '无' }}
              </template>
            </el-table-column>
            <el-table-column label="手机号" width="150">
              <template #default="scope">
                {{ scope.row.userPhone || scope.row.user_phone || '无' }}
              </template>
            </el-table-column>
            <el-table-column label="性别" width="100">
              <template #default="scope">
                {{ formatGender(scope.row) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.userPermissions === -1 ? 'danger' : 'success'">
                  {{ scope.row.userPermissions === -1 ? '已封禁' : '正常' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="最近登录" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.lastLoginAt || scope.row.last_login) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" min-width="180">
              <template #default="scope">
                <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container" v-if="total > 0">
            <el-pagination
              background
              layout="total, sizes, prev, pager, next, jumper"
              :total="total"
              :page-size="pageSize"
              :current-page="currentPage"
              :page-sizes="[5, 10, 20, 50]"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-tab-pane>

        <!-- 2. 管理员账号标签页 (新增) -->
        <el-tab-pane label="管理员列表" name="admins">
          <el-table :data="adminList" style="width: 100%" v-loading="adminLoading">
            <el-table-column property="admin_id" label="ID" width="100" />
            <el-table-column property="admin_name" label="管理员账号" width="180" />
            <el-table-column property="admin_role" label="角色权限" width="180">
              <template #default="scope">
                <el-tag :type="scope.row.admin_role === '最高管理员' ? 'danger' : 'warning'">
                  {{ scope.row.admin_role }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="最后登录日期" width="200">
              <template #default="scope">
                {{ formatDate(scope.row.last_login) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="120">
              <template #default>
                <el-tag type="success">活跃</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <!-- 用户表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '添加用户' : '编辑用户'"
      width="500px"
    >
      <el-form :model="userForm" label-width="100px" :rules="rules" ref="userFormRef">
        <el-form-item label="用户名" prop="userName">
          <el-input v-model="userForm.userName" />
        </el-form-item>
        <el-form-item label="手机号" prop="userPhone">
          <el-input v-model="userForm.userPhone" />
        </el-form-item>
        <el-form-item label="性别" prop="userGender">
          <el-radio-group v-model="userForm.userGender">
            <el-radio label="M">男</el-radio>
            <el-radio label="F">女</el-radio>
            <el-radio label="U">未知</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="密码" prop="userPassword" v-if="dialogType === 'add'">
          <el-input v-model="userForm.userPassword" type="password" />
        </el-form-item>
        <el-form-item label="权限角色" prop="userPermissions">
          <el-select v-model="userForm.userPermissions" placeholder="请选择角色">
            <el-option label="管理员" :value="1" />
            <el-option label="普通用户" :value="0" />
            <el-option label="禁用" :value="-1" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
// 1. 引入我们刚刚创建的请求工具
import request from '@/utils/request'

// 标签页控制
const activeTab = ref('users')

// 普通用户表格数据
const loading = ref(false)
const allUserData = ref([]) 
const total = ref(0)
const pageSize = ref(10)
const currentPage = ref(1)

// 管理员表格数据 (新增)
const adminLoading = ref(false)
const adminList = ref([])

// 切换标签页时的处理
const handleTabClick = (tab) => {
  if (tab.paneName === 'admins') {
    fetchAdminList() // 切换到管理员标签时获取数据
  } else {
    fetchUserList() // 切换回用户标签时获取数据
  }
}

// 获取管理员列表的函数 (新增)
const fetchAdminList = async () => {
  adminLoading.value = true
  try {
    // 调用后端管理员列表接口：http://localhost:8082/api/admins/all
    const res = await request.get('/api/admins/all')
    console.log('管理员数据:', res)
    adminList.value = Array.isArray(res) ? res : (res.data || [])
  } catch (error) {
    console.error('获取管理员列表失败:', error)
    ElMessage.error('获取管理员列表失败')
  } finally {
    adminLoading.value = false
  }
}

// 计算属性：根据当前页码和每页条数，从 allUserData 中截取要显示的数据
const userList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return allUserData.value.slice(start, end)
})

// 日期格式化函数：处理字符串或数组格式 [YYYY, M, D, h, m, s, ns]
const formatDate = (dateValue) => {
  if (!dateValue) return '无'
  
  // 如果后端返回的是数组格式 [2026, 1, 20, 11, 5, 34, ...]
  if (Array.isArray(dateValue)) {
    const year = dateValue[0]
    const month = String(dateValue[1]).padStart(2, '0')
    const day = String(dateValue[2]).padStart(2, '0')
    return `${year}-${month}-${day}`
  }
  
  const date = new Date(dateValue)
  // 检查是否是有效日期
  if (isNaN(date.getTime())) {
    return dateValue || '无'
  }
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 性别格式化函数
const formatGender = (row) => {
  // 获取可能的性别字段值
  const gender = row.userGender || row.user_gender || row.gender
  
  if (!gender) return '无'
  
  // 如果是 M/F/U 这种代码，转换成中文显示，否则直接显示原始数据
  const genderMap = {
    'M': '男',
    'F': '女',
    'U': '未知',
    'm': '男',
    'f': '女',
    'u': '未知'
  }
  
  return genderMap[gender] || gender
}

// 对话框控制
const dialogVisible = ref(false)
const dialogType = ref('add') // 'add' 或 'edit'
const userFormRef = ref(null)
const userForm = reactive({
  userId: '',
  userName: '',
  userPhone: '',
  userPassword: '',
  userPermissions: 0,
  userGender: 'U'
})

// 表单验证规则
const rules = {
  userName: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  userPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  userPassword: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
  ]
}

// 初始化数据
onMounted(() => {
  fetchUserList()
})

// 2. 获取用户列表的真实函数
const fetchUserList = async () => {
  // 开始加载，显示加载动画
  loading.value = true
  try {
    // 使用 request 发送 GET 请求到后端接口
    const res = await request.get('/api/users/all')
    
    let rawData = []
    // 兼容处理后端返回的不同格式
    if (Array.isArray(res)) {
      rawData = res
    } else if (res && typeof res === 'object') {
      rawData = res.data || res.list || res.users || []
    }
    
    // 将获取到的所有数据存入 allUserData
    allUserData.value = rawData
    // 设置总条数为获取到的数据总量
    total.value = rawData.length
    
    console.log('解析后的总用户数:', total.value)
  } catch (error) {
    // 如果请求失败，弹出错误提示
    console.error('获取用户列表失败:', error)
    ElMessage.error('获取用户列表失败，请检查后端服务是否启动')
  } finally {
    // 无论成功还是失败，最后都要关闭加载动画
    loading.value = false
  }
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
  // 前端分页不需要重新请求接口，计算属性会自动更新
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  // 前端分页不需要重新请求接口，计算属性会自动更新
}

// 添加用户
const handleAdd = () => {
  dialogType.value = 'add'
  resetForm()
  dialogVisible.value = true
}

// 编辑用户
const handleEdit = (row) => {
  dialogType.value = 'edit'
  Object.assign(userForm, row)
  dialogVisible.value = true
}

// 删除用户
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除用户 ${row.userName} 吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      // 模拟删除操作，更新原始数据集
      allUserData.value = allUserData.value.filter(item => {
        const id = item.userId || item.user_id || item.id
        const targetId = row.userId || row.user_id || row.id
        return id !== targetId
      })
      total.value = allUserData.value.length
      ElMessage({
        type: 'success',
        message: '删除成功',
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消删除',
      })
    })
}

// 提交表单
const submitForm = () => {
  userFormRef.value.validate((valid) => {
    if (valid) {
      if (dialogType.value === 'add') {
        // 模拟添加操作
        const newUser = {
          ...userForm,
          userId: Date.now(), // 使用时间戳作为临时ID
          createTime: new Date().toISOString()
        }
        allUserData.value.unshift(newUser) // 添加到列表最前面
        total.value = allUserData.value.length
        ElMessage.success('添加成功')
      } else {
        // 模拟编辑操作
        const index = allUserData.value.findIndex(item => {
          const id = item.userId || item.user_id || item.id
          const targetId = userForm.userId || userForm.user_id || userForm.id
          return id === targetId
        })
        if (index !== -1) {
          allUserData.value[index] = { ...allUserData.value[index], ...userForm }
          ElMessage.success('更新成功')
        }
      }
      dialogVisible.value = false
    } else {
      return false
    }
  })
}

// 重置表单
const resetForm = () => {
  userForm.userId = ''
  userForm.userName = ''
  userForm.userPhone = ''
  userForm.userPassword = ''
  userForm.userPermissions = 0
  userForm.userGender = 'U'
  if (userFormRef.value) {
    userFormRef.value.resetFields()
  }
}
</script>

<style scoped>


.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}
</style>