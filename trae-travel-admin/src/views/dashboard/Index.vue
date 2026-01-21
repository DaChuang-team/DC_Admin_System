<<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="8" v-for="(item, index) in statCards" :key="index">
        <el-card class="stat-card" :body-style="{ padding: '20px', display: 'flex', alignItems: 'center' }">
          <div class="stat-icon" :style="{ backgroundColor: item.color, width: '50px', height: '50px' }">
            <el-icon :size="24"><component :is="item.icon" /></el-icon>
          </div>
          <div class="stat-info" style="margin-left: 20px">
            <div class="stat-title" style="font-size: 14px; color: #909399">{{ item.title }}</div>
            <div class="stat-value" style="font-size: 24px; font-weight: bold; margin: 4px 0">{{ item.value }}</div>
            <div class="stat-change" :class="item.isUp ? 'up' : 'down'" style="font-size: 13px">
              <el-icon><component :is="item.isUp ? 'ArrowUp' : 'ArrowDown'" /></el-icon>
              <span>{{ item.change }}% 较上月</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>订单趋势</span>
              <el-radio-group v-model="timeRange" size="small">
                <el-radio-button label="week">本周</el-radio-button>
                <el-radio-button label="month">本月</el-radio-button>
                <el-radio-button label="year">全年</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="orderChartRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>热门产品</span>
            </div>
          </template>
          <div ref="productChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>实时监控</span>
              <el-tag type="success">在线</el-tag>
            </div>
          </template>
          <div class="realtime-list">
            <div v-for="(item, index) in realtimeData" :key="index" class="realtime-item">
              <div class="realtime-time">{{ item.time }}</div>
              <div class="realtime-content">
                <el-tag size="small" :type="item.type">{{ item.tag }}</el-tag>
                {{ item.content }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import * as echarts from 'echarts'
import { 
  ShoppingCart, 
  User, 
  Wallet, 
  View,
  ArrowUp,
  ArrowDown,
  OfficeBuilding,
  MapLocation
} from '@element-plus/icons-vue'

const timeRange = ref('week')
const orderChartRef = ref()
const productChartRef = ref()

const statCards = reactive([
  {
    title: '总订单量',
    value: '1,234',
    change: '8.3',
    isUp: true,
    icon: 'ShoppingCart',
    color: '#409EFF'
  },
  {
    title: '用户总数',
    value: '12,846',
    change: '15.2',
    isUp: true,
    icon: 'User',
    color: '#67C23A'
  },
  {
    title: '酒店/民宿',
    value: '856',
    change: '5.4',
    isUp: true,
    icon: 'OfficeBuilding',
    color: '#909399'
  },
  {
    title: '旅游景点',
    value: '423',
    change: '2.1',
    isUp: true,
    icon: 'MapLocation',
    color: '#F56C6C'
  },
  {
    title: '总收入',
    value: '¥1,234,567',
    change: '12.5',
    isUp: true,
    icon: 'Wallet',
    color: '#E6A23C'
  },
  {
    title: '日访问量',
    value: '4,256',
    change: '3.8',
    isUp: true,
    icon: 'View',
    color: '#F56C6C'
  }
])

const realtimeData = reactive([
  {
    time: '10:12:45',
    tag: '订单',
    type: 'success',
    content: '用户 138****2345 完成了一笔 ¥1,280 的订单'
  },
  {
    time: '10:10:23',
    tag: '用户',
    type: 'info',
    content: '新增用户 186****5678，来自北京'
  },
  {
    time: '10:08:56',
    tag: '系统',
    type: 'warning',
    content: '系统检测到异常登录尝试，IP: 192.168.1.1'
  },
  {
    time: '10:05:12',
    tag: '评论',
    type: 'primary',
    content: '用户 152****7890 发表了新的评论'
  },
  {
    time: '10:02:45',
    tag: '订单',
    type: 'success',
    content: '用户 177****4321 完成了一笔 ¥860 的订单'
  }
])

onMounted(() => {
  fetchDashboardData()
  initOrderChart()
  initProductChart()
})

const fetchDashboardData = () => {
  // 模拟从其他页面统计数据
  setTimeout(() => {
    // 这里可以添加更新逻辑，如果需要动态的话
    // 目前已在 reactive 中定义了初始值
  }, 500)
}

const initOrderChart = () => {
  const chartDom = orderChartRef.value
  const myChart = echarts.init(chartDom)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['订单量', '销售额'],
      top: '5%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '20%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '订单量',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210],
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#409EFF'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(64, 158, 255, 0.7)'
            },
            {
              offset: 1,
              color: 'rgba(64, 158, 255, 0.1)'
            }
          ])
        }
      },
      {
        name: '销售额',
        type: 'line',
        data: [220, 182, 191, 234, 290, 330, 310],
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#67C23A'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(103, 194, 58, 0.7)'
            },
            {
              offset: 1,
              color: 'rgba(103, 194, 58, 0.1)'
            }
          ])
        }
      }
    ]
  }
  
  myChart.setOption(option)
  
  window.addEventListener('resize', () => {
    myChart.resize()
  })
}

const initProductChart = () => {
  const chartDom = productChartRef.value
  const myChart = echarts.init(chartDom)
  
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'horizontal',
      top: '5%',
      left: 'center'
    },
    series: [
      {
        name: '热门产品',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '60%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 1048, name: '三亚旅游' },
          { value: 735, name: '北京故宫' },
          { value: 580, name: '丽江古城' },
          { value: 484, name: '张家界' },
          { value: 300, name: '九寨沟' }
        ]
      }
    ]
  }
  
  myChart.setOption(option)
  
  window.addEventListener('resize', () => {
    myChart.resize()
  })
}
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.stat-card {
  margin-bottom: 20px;
  border: none;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 15px;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 30px;
  color: #fff;
}

.stat-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-change {
  font-size: 14px;
  display: flex;
  align-items: center;
}

.stat-change .el-icon {
  margin-right: 4px;
}

.stat-change.up {
  color: #67C23A;
}

.stat-change.down {
  color: #F56C6C;
}

.chart-row {
  margin-bottom: 20px;
}

.chart-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart {
  height: 300px;
}

.realtime-list {
  height: 300px;
  overflow-y: auto;
}

.realtime-item {
  padding: 10px 0;
  border-bottom: 1px solid #EBEEF5;
  display: flex;
}

.realtime-time {
  width: 80px;
  color: #909399;
  font-size: 12px;
}

.realtime-content {
  flex: 1;
  display: flex;
  align-items: center;
}

.realtime-content .el-tag {
  margin-right: 8px;
}
</style>