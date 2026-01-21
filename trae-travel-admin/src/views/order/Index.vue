<template>
  <div class="order-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <el-input
            v-model="searchInput"
            placeholder="搜索订单号/用户名"
            style="width: 300px"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button @click="handleSearch">搜索</el-button>
            </template>
          </el-input>
        </div>
      </template>
      
      <el-table :data="orderList" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="订单号" width="120" />
        <el-table-column prop="productName" label="产品名称" width="180" />
        <el-table-column prop="username" label="用户" width="120" />
        <el-table-column prop="amount" label="金额" width="100">
          <template #default="scope">
            ¥{{ scope.row.amount.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getOrderStatusType(scope.row.status)">
              {{ getOrderStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="支付方式" width="120" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button size="small" @click="handleDetail(scope.row)">详情</el-button>
            <el-button 
              size="small" 
              type="primary" 
              v-if="scope.row.status === 'pending'"
              @click="handleConfirm(scope.row)">确认</el-button>
            <el-button 
              size="small" 
              type="danger" 
              v-if="scope.row.status === 'pending'"
              @click="handleCancel(scope.row)">取消</el-button>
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
const orderList = ref([])
const total = ref(0)
const pageSize = ref(10)
const currentPage = ref(1)
const searchInput = ref('')

// 初始化数据
onMounted(() => {
  fetchOrderList()
})

// 获取订单列表
const fetchOrderList = () => {
  loading.value = true
  // 模拟API请求
  setTimeout(() => {
    orderList.value = [
      {
        id: 'ORD20230101001',
        productName: '三亚5日4晚自由行',
        username: '张三',
        amount: 3999.00,
        status: 'completed',
        paymentMethod: '微信支付',
        createTime: '2023-01-01 12:00:00'
      },
      {
        id: 'ORD20230102002',
        productName: '丽江古城3日游',
        username: '李四',
        amount: 2499.00,
        status: 'pending',
        paymentMethod: '支付宝',
        createTime: '2023-01-02 12:00:00'
      },
      {
        id: 'ORD20230103003',
        productName: '西藏拉萨7日深度游',
        username: '王五',
        amount: 5999.00,
        status: 'cancelled',
        paymentMethod: '银行卡',
        createTime: '2023-01-03 12:00:00'
      }
    ]
    total.value = 3
    loading.value = false
  }, 500)
}

// 订单状态处理
const getOrderStatusType = (status) => {
  const statusMap = {
    'completed': 'success',
    'pending': 'warning',
    'processing': 'info',
    'cancelled': 'danger',
    'refunded': 'info'
  }
  return statusMap[status] || 'info'
}

const getOrderStatusText = (status) => {
  const statusMap = {
    'completed': '已完成',
    'pending': '待支付',
    'processing': '处理中',
    'cancelled': '已取消',
    'refunded': '已退款'
  }
  return statusMap[status] || '未知'
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
  fetchOrderList()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchOrderList()
}

// 搜索订单
const handleSearch = () => {
  if (searchInput.value) {
    ElMessage.info(`搜索关键词: ${searchInput.value}`)
    // 实际应用中这里会调用API进行搜索
    fetchOrderList()
  }
}

// 查看订单详情
const handleDetail = (row) => {
  ElMessage.info(`查看订单详情: ${row.id}`)
}

// 确认订单
const handleConfirm = (row) => {
  ElMessageBox.confirm(
    `确定要确认订单 ${row.id} 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info',
    }
  )
    .then(() => {
      // 模拟确认操作
      const index = orderList.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        orderList.value[index].status = 'completed'
        ElMessage({
          type: 'success',
          message: '订单已确认',
        })
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消操作',
      })
    })
}

// 取消订单
const handleCancel = (row) => {
  ElMessageBox.confirm(
    `确定要取消订单 ${row.id} 吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      // 模拟取消操作
      const index = orderList.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        orderList.value[index].status = 'cancelled'
        ElMessage({
          type: 'success',
          message: '订单已取消',
        })
      }
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消操作',
      })
    })
}
</script>

<style scoped>
.order-management {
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