<template>
  <div class="hotel-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span>酒店/民宿管理</span>
            <el-input
              v-model="searchQuery"
              placeholder="搜索酒店名称/地址"
              style="width: 250px; margin-left: 20px"
              clearable
            />
          </div>
          <div class="header-right">
            <el-upload
              class="import-upload"
              action="#"
              :auto-upload="false"
              :on-change="handleImport"
              :show-file-list="false"
              accept=".csv, .xlsx, .xls"
            >
              <el-button type="success" icon="Upload">导入数据</el-button>
            </el-upload>
            <el-button type="primary" icon="Plus" @click="handleAdd" style="margin-left: 10px">添加酒店/民宿</el-button>
          </div>
        </div>
      </template>

      <el-table :data="filteredHotelList" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="名称" width="150" show-overflow-tooltip />
        <el-table-column prop="address" label="地址" width="200" show-overflow-tooltip />
        <el-table-column label="位置 (经/纬)" width="150">
          <template #default="scope">
            {{ scope.row.longitude }} / {{ scope.row.latitude }}
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="100">
          <template #default="scope">
            ¥{{ scope.row.price }}
          </template>
        </el-table-column>
        <el-table-column label="图片" width="100">
          <template #default="scope">
            <el-image 
              style="width: 50px; height: 50px; border-radius: 4px" 
              :src="scope.row.imageUrl" 
              :preview-src-list="[scope.row.imageUrl]"
              preview-teleported
              fit="cover"
            />
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话" width="120" />
        <el-table-column prop="isAccepting" label="是否接待" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isAccepting ? 'success' : 'danger'">
              {{ scope.row.isAccepting ? '接待中' : '暂停接待' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="数据来源" width="120" />
        <el-table-column prop="updateTime" label="更新时间" width="160" />
        <el-table-column label="操作" width="150" fixed="right">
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
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
        />
      </div>
    </el-card>

    <!-- 编辑/添加对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '添加酒店/民宿' : '编辑酒店/民宿'"
      width="600px"
    >
      <el-form :model="hotelForm" label-width="100px" :rules="rules" ref="hotelFormRef">
        <el-form-item label="酒店名称" prop="name">
          <el-input v-model="hotelForm.name" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="hotelForm.address" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="经度" prop="longitude">
              <el-input v-model="hotelForm.longitude" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="纬度" prop="latitude">
              <el-input v-model="hotelForm.latitude" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="价格" prop="price">
              <el-input-number v-model="hotelForm.price" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否接待" prop="isAccepting">
              <el-switch v-model="hotelForm.isAccepting" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="hotelForm.phone" />
        </el-form-item>
        <el-form-item label="图片链接" prop="imageUrl">
          <el-input v-model="hotelForm.imageUrl" />
        </el-form-item>
        <el-form-item label="第三方链接" prop="thirdPartyLink">
          <el-input v-model="hotelForm.thirdPartyLink" />
        </el-form-item>
        <el-form-item label="数据来源" prop="source">
          <el-input v-model="hotelForm.source" />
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
import { Plus, Upload } from '@element-plus/icons-vue'

const loading = ref(false)
const hotelList = ref([])
const searchQuery = ref('')
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const dialogType = ref('add')
const hotelFormRef = ref(null)

const hotelForm = reactive({
  id: null,
  name: '',
  address: '',
  longitude: '',
  latitude: '',
  price: 0,
  imageUrl: '',
  phone: '',
  thirdPartyLink: '',
  isAccepting: true,
  source: '手动录入'
})

const rules = {
  name: [{ required: true, message: '请输入酒店名称', trigger: 'blur' }],
  address: [{ required: true, message: '请输入地址', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }]
}

const filteredHotelList = computed(() => {
  return hotelList.value.filter(item => 
    item.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    item.address.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

onMounted(() => {
  fetchHotelList()
})

const fetchHotelList = () => {
  loading.value = true
  // 模拟 API 请求
  setTimeout(() => {
    hotelList.value = [
      {
        id: 1,
        name: '三亚亚特兰蒂斯酒店',
        address: '海南省三亚市海棠湾海棠北路36号',
        longitude: '109.73',
        latitude: '18.33',
        price: 2588,
        imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&q=80',
        phone: '0898-88986666',
        thirdPartyLink: 'https://www.ctrip.com',
        isAccepting: true,
        source: '携程导入',
        updateTime: '2023-10-20 12:00:00'
      },
      {
        id: 2,
        name: '丽江悦榕庄',
        address: '云南省丽江市束河悦榕路',
        longitude: '100.20',
        latitude: '26.92',
        price: 3200,
        imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4df85b?w=500&q=80',
        phone: '0888-5331111',
        thirdPartyLink: 'https://www.meituan.com',
        isAccepting: true,
        source: '美团导入',
        updateTime: '2023-10-21 10:00:00'
      }
    ]
    total.value = hotelList.value.length
    loading.value = false
  }, 500)
}

const handleAdd = () => {
  dialogType.value = 'add'
  Object.assign(hotelForm, {
    id: null,
    name: '',
    address: '',
    longitude: '',
    latitude: '',
    price: 0,
    imageUrl: '',
    phone: '',
    thirdPartyLink: '',
    isAccepting: true,
    source: '手动录入'
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogType.value = 'edit'
  Object.assign(hotelForm, row)
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该酒店/民宿吗？', '提示', {
    type: 'warning'
  }).then(() => {
    hotelList.value = hotelList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  })
}

const submitForm = () => {
  hotelFormRef.value.validate(valid => {
    if (valid) {
      if (dialogType.value === 'add') {
        const newHotel = {
          ...hotelForm,
          id: hotelList.value.length + 1,
          updateTime: new Date().toLocaleString()
        }
        hotelList.value.push(newHotel)
        ElMessage.success('添加成功')
      } else {
        const index = hotelList.value.findIndex(item => item.id === hotelForm.id)
        if (index !== -1) {
          hotelList.value[index] = { ...hotelForm, updateTime: new Date().toLocaleString() }
          ElMessage.success('修改成功')
        }
      }
      dialogVisible.value = false
    }
  })
}

const handleImport = (file) => {
  ElMessage.info(`正在模拟导入文件: ${file.name}`)
  setTimeout(() => {
    ElMessage.success('导入成功（模拟）')
    // 模拟增加一条数据
    const importedHotel = {
      id: hotelList.value.length + 1,
      name: '导入的酒店 ' + (hotelList.value.length + 1),
      address: '地址示例',
      longitude: '120.00',
      latitude: '30.00',
      price: 999,
      imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500&q=80',
      phone: '13800000000',
      thirdPartyLink: '#',
      isAccepting: true,
      source: '外部导入',
      updateTime: new Date().toLocaleString()
    }
    hotelList.value.unshift(importedHotel)
  }, 1000)
}
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header-left {
  display: flex;
  align-items: center;
}
.header-right {
  display: flex;
  align-items: center;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
.import-upload {
  display: inline-block;
}
</style>
