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
            <el-button type="primary" icon="Plus" @click="handleAdd">添加景点</el-button>
          </div>
        </div>
      </template>

      <el-table :data="filteredScenicList" style="width: 100%" v-loading="loading">
        <el-table-column prop="attractionId" label="ID" width="80" />
        <el-table-column prop="attractionName" label="名称" width="150" show-overflow-tooltip />
        <el-table-column prop="attractionRegion" label="所属地区" width="120" />
        <el-table-column prop="attractionDescription" label="描述" width="250" show-overflow-tooltip />
        <el-table-column label="位置 (经/纬)" width="150">
          <template #default="scope">
            {{ scope.row.longitude }} / {{ scope.row.latitude }}
          </template>
        </el-table-column>
        <el-table-column label="图片" width="100">
          <template #default="scope">
            <el-image 
              style="width: 50px; height: 50px; border-radius: 4px" 
              :src="scope.row.attractionImageURL" 
              :preview-src-list="[scope.row.attractionImageURL]"
              preview-teleported
              fit="cover"
            />
          </template>
        </el-table-column>
        <el-table-column prop="attractionRating" label="评分" width="150">
          <template #default="scope">
            <el-rate v-model="scope.row.attractionRating" disabled show-score text-color="#ff9900" :max="5" />
          </template>
        </el-table-column>
        <el-table-column prop="attractionTag" label="标签" width="150">
          <template #default="scope">
            <el-tag size="small" style="margin-right: 5px">
              {{ scope.row.attractionTag }}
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
        <el-form-item label="景点名称" prop="attractionName">
          <el-input v-model="scenicForm.attractionName" :disabled="dialogType === 'edit'" />
        </el-form-item>
        <el-form-item label="所属地区" prop="attractionRegion">
          <el-input v-model="scenicForm.attractionRegion" />
        </el-form-item>
        <el-form-item label="景点描述" prop="attractionDescription">
          <el-input v-model="scenicForm.attractionDescription" type="textarea" :rows="3" />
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
            <el-form-item label="大众评分" prop="attractionRating">
              <el-input-number v-model="scenicForm.attractionRating" :precision="1" :step="0.1" :max="5" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标签" prop="attractionTag">
              <el-select v-model="scenicForm.attractionTag" placeholder="选择标签">
                <el-option label="自然" value="自然" />
                <el-option label="乡村" value="乡村" />
                <el-option label="主题公园" value="主题公园" />
                <el-option label="湿地" value="湿地" />
                <el-option label="文化" value="文化" />
                <el-option label="历史" value="历史" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="图片链接" prop="attractionImageURL">
          <el-input v-model="scenicForm.attractionImageURL" />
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
import request from '@/utils/request'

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
  attractionId: null,
  attractionName: '',
  attractionDescription: '',
  latitude: '',
  longitude: '',
  attractionImageURL: '',
  attractionTag: '自然',
  attractionRating: 4.5,
  attractionRegion: ''
})

const rules = {
  attractionName: [{ required: true, message: '请输入景点名称', trigger: 'blur' }],
  attractionRegion: [{ required: true, message: '请输入所属地区', trigger: 'blur' }],
  attractionDescription: [{ required: true, message: '请输入描述', trigger: 'blur' }]
}

const filteredScenicList = computed(() => {
  const filtered = scenicList.value.filter(item => 
    item.attractionName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    item.attractionRegion.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    item.attractionDescription.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
  // 实现前端分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

onMounted(() => {
  fetchScenicList()
})

const fetchScenicList = () => {
  loading.value = true
  request.get('/api/attractions/all')
    .then(response => {
      if (response.code === 200) {
        scenicList.value = response.data
        total.value = scenicList.value.length
      } else {
        ElMessage.error('获取景点数据失败')
      }
    })
    .catch(error => {
      ElMessage.error('网络错误，请稍后重试')
      console.error('获取景点数据失败:', error)
    })
    .finally(() => {
      loading.value = false
    })
}

const handleAdd = () => {
  dialogType.value = 'add'
  Object.assign(scenicForm, {
    attractionId: null,
    attractionName: '',
    attractionDescription: '',
    latitude: '',
    longitude: '',
    attractionImageURL: '',
    attractionTag: '自然',
    attractionRating: 4.5,
    attractionRegion: ''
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
    // 暂时使用前端模拟删除，避免API调用导致的登录问题
    loading.value = true
    setTimeout(() => {
      scenicList.value = scenicList.value.filter(item => item.attractionId !== row.attractionId)
      total.value = scenicList.value.length
      ElMessage.success('删除成功')
      loading.value = false
    }, 500)
  })
}

const submitForm = () => {
  scenicFormRef.value.validate(valid => {
    if (valid) {
      if (dialogType.value === 'add') {
        // 暂时使用前端模拟添加，避免API调用导致的登录问题
        loading.value = true
        setTimeout(() => {
          const newScenic = {
            ...scenicForm,
            attractionId: scenicList.value.length + 1
          }
          scenicList.value.push(newScenic)
          total.value = scenicList.value.length
          ElMessage.success('添加成功')
          loading.value = false
          dialogVisible.value = false
        }, 500)
      } else {
        // 暂时使用前端模拟编辑，避免API调用导致的登录问题
        loading.value = true
        setTimeout(() => {
          const index = scenicList.value.findIndex(item => item.attractionId === scenicForm.attractionId)
          if (index !== -1) {
            scenicList.value[index] = { ...scenicForm }
            ElMessage.success('修改成功')
          }
          loading.value = false
          dialogVisible.value = false
        }, 500)
      }
    }
  })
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