<template>
  <div class="data-analysis">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>数据分析</span>
              <div>
                <el-select v-model="timeRange" placeholder="时间范围" style="width: 120px; margin-right: 10px">
                  <el-option label="今日" value="today" />
                  <el-option label="本周" value="week" />
                  <el-option label="本月" value="month" />
                  <el-option label="本季度" value="quarter" />
                  <el-option label="本年" value="year" />
                </el-select>
                <el-button type="primary" @click="refreshData">刷新数据</el-button>
              </div>
            </div>
          </template>
          
          <el-tabs v-model="activeTab">
            <el-tab-pane label="销售分析" name="sales">
              <div class="chart-container">
                <div id="sales-chart" style="width: 100%; height: 400px"></div>
              </div>
            </el-tab-pane>
            
            <el-tab-pane label="用户分析" name="user">
              <div class="chart-container">
                <div id="user-chart" style="width: 100%; height: 400px"></div>
              </div>
            </el-tab-pane>
            
            <el-tab-pane label="产品分析" name="product">
              <div class="chart-container">
                <div id="product-chart" style="width: 100%; height: 400px"></div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>关键指标</span>
            </div>
          </template>
          <el-table :data="kpiData" style="width: 100%">
            <el-table-column prop="name" label="指标名称" />
            <el-table-column prop="value" label="当前值" />
            <el-table-column prop="change" label="环比变化">
              <template #default="scope">
                <span :style="{ color: scope.row.change >= 0 ? '#67C23A' : '#F56C6C' }">
                  {{ scope.row.change >= 0 ? '+' : '' }}{{ scope.row.change }}%
                  <i :class="scope.row.change >= 0 ? 'el-icon-top' : 'el-icon-bottom'"></i>
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>转化漏斗</span>
            </div>
          </template>
          <div id="funnel-chart" style="width: 100%; height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 数据状态
const timeRange = ref('month')
const activeTab = ref('sales')
const kpiData = ref([])

// 图表实例
let salesChart = null
let userChart = null
let productChart = null
let funnelChart = null

// 监听标签页切换
watch(activeTab, (newValue) => {
  // 延迟执行以确保DOM已更新
  setTimeout(() => {
    if (newValue === 'sales' && !salesChart) {
      initSalesChart()
    } else if (newValue === 'user' && !userChart) {
      initUserChart()
    } else if (newValue === 'product' && !productChart) {
      initProductChart()
    }
  }, 100)
})

// 初始化数据
onMounted(() => {
  fetchAnalysisData()
  initSalesChart()
  initFunnelChart()
  
  // 响应窗口大小变化
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  // 清理图表实例
  disposeCharts()
  window.removeEventListener('resize', handleResize)
})

// 处理窗口大小变化
const handleResize = () => {
  salesChart && salesChart.resize()
  userChart && userChart.resize()
  productChart && productChart.resize()
  funnelChart && funnelChart.resize()
}

// 清理图表实例
const disposeCharts = () => {
  salesChart && salesChart.dispose()
  userChart && userChart.dispose()
  productChart && productChart.dispose()
  funnelChart && funnelChart.dispose()
}

// 获取分析数据
const fetchAnalysisData = () => {
  // 模拟API请求
  setTimeout(() => {
    // KPI数据
    kpiData.value = [
              { name: '总销售额', value: '¥1,234,567', change: 12.5 },
              { name: '订单数', value: '1,234', change: 8.3 },
              { name: '酒店/民宿数', value: '856', change: 5.4 },
              { name: '旅游景点数', value: '423', change: 2.1 },
              { name: '客单价', value: '¥1,000', change: 3.7 },
              { name: '新增用户', value: '567', change: -2.1 },
              { name: '活跃用户', value: '3,456', change: 5.6 }
            ]
  }, 500)
}

// 刷新数据
const refreshData = () => {
  ElMessage.success(`已刷新${timeRange.value}数据`)
  fetchAnalysisData()
  
  // 重新初始化当前显示的图表
  if (activeTab.value === 'sales') {
    initSalesChart()
  } else if (activeTab.value === 'user') {
    initUserChart()
  } else if (activeTab.value === 'product') {
    initProductChart()
  }
  
  initFunnelChart()
}

// 初始化销售分析图表
const initSalesChart = () => {
  const chartDom = document.getElementById('sales-chart')
  if (!chartDom) return
  
  salesChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '销售趋势分析'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['销售额', '订单量'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '25%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        axisLabel: {
          formatter: '{value} 万'
        }
      },
      {
        type: 'value',
        name: '订单量',
        axisLabel: {
          formatter: '{value} 单'
        }
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        yAxisIndex: 0,
        data: [120, 132, 101, 134, 90, 230, 210, 182, 191, 234, 290, 330]
      },
      {
        name: '订单量',
        type: 'bar',
        yAxisIndex: 1,
        data: [220, 182, 191, 234, 290, 330, 310, 123, 442, 321, 90, 149]
      }
    ]
  }
  
  salesChart.setOption(option)
}

// 初始化用户分析图表
const initUserChart = () => {
  const chartDom = document.getElementById('user-chart')
  if (!chartDom) return
  
  userChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '用户增长与活跃度'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增用户', '活跃用户', '留存率'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '25%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: [
      {
        type: 'value',
        name: '用户数',
        axisLabel: {
          formatter: '{value}'
        }
      },
      {
        type: 'value',
        name: '留存率',
        min: 0,
        max: 100,
        axisLabel: {
          formatter: '{value}%'
        }
      }
    ],
    series: [
      {
        name: '新增用户',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230]
      },
      {
        name: '活跃用户',
        type: 'line',
        data: [220, 182, 191, 234, 290, 330]
      },
      {
        name: '留存率',
        type: 'line',
        yAxisIndex: 1,
        data: [45, 52, 53, 60, 65, 62]
      }
    ]
  }
  
  userChart.setOption(option)
}

// 初始化产品分析图表
const initProductChart = () => {
  const chartDom = document.getElementById('product-chart')
  if (!chartDom) return
  
  productChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '产品销售分析'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'horizontal',
      top: '10%',
      left: 'center'
    },
    series: [
      {
        name: '销售额占比',
        type: 'pie',
        radius: '50%',
        center: ['50%', '60%'],
        data: [
          { value: 1048, name: '三亚旅游' },
          { value: 735, name: '丽江古城' },
          { value: 580, name: '西藏拉萨' },
          { value: 484, name: '张家界' },
          { value: 300, name: '九寨沟' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  productChart.setOption(option)
}

// 初始化转化漏斗图表
const initFunnelChart = () => {
  const chartDom = document.getElementById('funnel-chart')
  if (!chartDom) return
  
  funnelChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '用户转化漏斗'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c}%'
    },
    series: [
      {
        name: '转化率',
        type: 'funnel',
        left: '10%',
        top: 60,
        bottom: 60,
        width: '80%',
        min: 0,
        max: 100,
        minSize: '0%',
        maxSize: '100%',
        sort: 'descending',
        gap: 2,
        label: {
          show: true,
          position: 'inside'
        },
        labelLine: {
          length: 10,
          lineStyle: {
            width: 1,
            type: 'solid'
          }
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1
        },
        emphasis: {
          label: {
            fontSize: 20
          }
        },
        data: [
          { value: 100, name: '访问' },
          { value: 80, name: '浏览' },
          { value: 60, name: '加入购物车' },
          { value: 40, name: '下单' },
          { value: 30, name: '支付' },
          { value: 20, name: '复购' }
        ]
      }
    ]
  }
  
  funnelChart.setOption(option)
}
</script>

<style scoped>

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  margin-top: 20px;
}
</style>