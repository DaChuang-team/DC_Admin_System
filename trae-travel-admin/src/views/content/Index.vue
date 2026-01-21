<template>
  <div class="content-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>内容管理</span>
          <el-button type="primary" @click="handleAdd">添加内容</el-button>
        </div>
      </template>
      
      <el-table :data="contentList" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" width="180" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column prop="author" label="作者" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column prop="viewCount" label="浏览量" width="100" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          :page-size="pageSize"
          :current-page="currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 表格数据
const loading = ref(false)
const contentList = ref([])
const total = ref(0)
const pageSize = ref(10)
const currentPage = ref(1)

// 初始化数据
onMounted(() => {
  fetchContentList()
})

// 获取内容列表
const fetchContentList = () => {
  loading.value = true
  // 模拟API请求
  setTimeout(() => {
    contentList.value = [
      {
        id: 1,
        title: '三亚旅游攻略：最美海岛度假胜地',
        type: '攻略',
        author: '旅行家',
        status: 'published',
        createTime: '2023-01-01 12:00:00',
        viewCount: 1520
      },
      {
        id: 2,
        title: '云南丽江古城：邂逅最美的风景',
        type: '游记',
        author: '摄影师小王',
        status: 'published',
        createTime: '2023-01-02 12:00:00',
        viewCount: 980
      },
      {
        id: 3,
        title: '西藏拉萨：朝圣之旅',
        type: '攻略',
        author: '探险家',
        status: 'draft',
        createTime: '2023-01-03 12:00:00',
        viewCount: 0
      }
    ]
    total.value = 3
    loading.value = false
  }, 500)
}

// 状态处理
const getStatusType = (status) => {
  const statusMap = {
    'published': 'success',
    'draft': 'info',
    'pending': 'warning',
    'rejected': 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status) => {
  const statusMap = {
    'published': '已发布',
    'draft': '草稿',
    'pending': '待审核',
    'rejected': '已拒绝'
  }
  return statusMap[status] || '未知'
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
  fetchContentList()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchContentList()
}

// 添加内容
const handleAdd = () => {
  ElMessage.info('添加内容功能开发中...')
}

// 编辑内容
const handleEdit = (row) => {
  ElMessage.info(`编辑内容：${row.title}`)
}

// 删除内容
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除内容 "${row.title}" 吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      // 模拟删除操作
      contentList.value = contentList.value.filter(item => item.id !== row.id)
      total.value -= 1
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
</script>

<style scoped>
.content-management {
}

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