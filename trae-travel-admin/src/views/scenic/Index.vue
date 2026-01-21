<template>
  <div class="scenic-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span>景点管理</span>
            <el-input
              v-model="searchQuery"
              placeholder="搜索景点名称/描述/地区"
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
            <el-button type="primary" icon="Plus" @click="handleAdd" style="margin-left: 10px">添加景点</el-button>
          </div>
        </div>
      </template>

      <el-table :data="filteredScenicList" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="名称" width="150" show-overflow-tooltip />
        <el-table-column prop="region" label="所属地区" width="120" />
        <el-table-column prop="description" label="描述" width="250" show-overflow-tooltip />
        <el-table-column label="位置 (经/纬)" width="150">
          <template #default="scope">
            {{ scope.row.longitude }} / {{ scope.row.latitude }}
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
        <el-table-column prop="rating" label="评分" width="100">
          <template #default="scope">
            <el-rate v-model="scope.row.rating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column prop="tags" label="标签" width="150">
          <template #default="scope">
            <el-tag 
              v-for="tag in scope.row.tags.split(',')" 
              :key="tag" 
              size="small" 
              style="margin-right: 5px"
            >
              {{ tag }}
            </el-tag>
          </template>
        </el-table-column>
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
      :title="dialogType === 'add' ? '添加景点' : '编辑景点'"
      width="600px"
    >
      <el-form :model="scenicForm" label-width="100px" :rules="rules" ref="scenicFormRef">
        <el-form-item label="景点名称" prop="name">
          <el-input v-model="scenicForm.name" />
        </el-form-item>
        <el-form-item label="所属地区" prop="region">
          <el-input v-model="scenicForm.region" />
        </el-form-item>
        <el-form-item label="景点描述" prop="description">
          <el-input v-model="scenicForm.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="经度" prop="longitude">
              <el-input v-model="scenicForm.longitude" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="纬度" prop="latitude">
              <el-input v-model="scenicForm.latitude" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="大众评分" prop="rating">
              <el-input-number v-model="scenicForm.rating" :precision="1" :step="0.1" :max="5" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标签" prop="tags">
              <el-input v-model="scenicForm.tags" placeholder="多个标签逗号分隔" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="图片链接" prop="imageUrl">
          <el-input v-model="scenicForm.imageUrl" />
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
const scenicList = ref([])
const searchQuery = ref('')
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const dialogType = ref('add')
const scenicFormRef = ref(null)

const scenicForm = reactive({
  id: null,
  name: '',
  region: '',
  description: '',
  longitude: '',
  latitude: '',
  imageUrl: '',
  rating: 4.5,
  tags: ''
})

const rules = {
  name: [{ required: true, message: '请输入景点名称', trigger: 'blur' }],
  region: [{ required: true, message: '请输入所属地区', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }]
}

const filteredScenicList = computed(() => {
  return scenicList.value.filter(item => 
    item.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    item.region.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

onMounted(() => {
  fetchScenicList()
})

const fetchScenicList = () => {
  loading.value = true
  // 模拟 API 请求
  setTimeout(() => {
    scenicList.value = [
      {
        id: 1,
        name: '故宫博物院',
        region: '北京市东城区',
        description: '世界五大宫之首，国家5A级旅游景区',
        longitude: '116.39',
        latitude: '39.91',
        imageUrl: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=500&q=80',
        rating: 4.9,
        tags: '古建筑,博物馆,历史文化'
      },
      {
        id: 2,
        name: '张家界国家森林公园',
        region: '湖南省张家界市',
        description: '中国第一个国家森林公园，电影《阿凡达》取景地',
        longitude: '110.43',
        latitude: '29.32',
        imageUrl: 'https://images.unsplash.com/photo-1505245208761-ba47250f368c?w=500&q=80',
        rating: 4.8,
        tags: '自然风光,奇峰异石'
      }
    ]
    total.value = scenicList.value.length
    loading.value = false
  }, 500)
}

const handleAdd = () => {
  dialogType.value = 'add'
  Object.assign(scenicForm, {
    id: null,
    name: '',
    region: '',
    description: '',
    longitude: '',
    latitude: '',
    imageUrl: '',
    rating: 4.5,
    tags: ''
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogType.value = 'edit'
  Object.assign(scenicForm, row)
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该景点吗？', '提示', {
    type: 'warning'
  }).then(() => {
    scenicList.value = scenicList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  })
}

const submitForm = () => {
  scenicFormRef.value.validate(valid => {
    if (valid) {
      if (dialogType.value === 'add') {
        const newScenic = {
          ...scenicForm,
          id: scenicList.value.length + 1
        }
        scenicList.value.push(newScenic)
        ElMessage.success('添加成功')
      } else {
        const index = scenicList.value.findIndex(item => item.id === scenicForm.id)
        if (index !== -1) {
          scenicList.value[index] = { ...scenicForm }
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
    const importedScenic = {
      id: scenicList.value.length + 1,
      name: '导入的景点 ' + (scenicList.value.length + 1),
      region: '地区示例',
      description: '描述示例',
      longitude: '110.00',
      latitude: '30.00',
      imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&q=80',
      rating: 4.0,
      tags: '导入标签'
    }
    scenicList.value.unshift(importedScenic)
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
