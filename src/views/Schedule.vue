<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">检验排期</div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增排期
        </el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-input v-model="filters.keyword" placeholder="排期编号/使用单位/设备编号" clearable style="width: 240px">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="filters.status" placeholder="排期状态" clearable style="width: 150px">
        <el-option label="待分派" value="待分派" />
        <el-option label="待检验" value="待检验" />
        <el-option label="已完成" value="已完成" />
      </el-select>
      <el-select v-model="filters.inspector" placeholder="检验员" clearable style="width: 150px">
        <el-option label="李检验员" value="李检验员" />
        <el-option label="王检验员" value="王检验员" />
        <el-option label="张检验员" value="张检验员" />
      </el-select>
      <el-date-picker v-model="filters.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 280px" />
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <el-table :data="filteredList" stripe border>
      <el-table-column prop="scheduleNo" label="排期编号" width="140" fixed />
      <el-table-column prop="applicationNo" label="报检编号" width="140" />
      <el-table-column prop="equipmentNo" label="设备编号" width="140" />
      <el-table-column prop="equipmentName" label="设备名称" width="120" />
      <el-table-column prop="useUnit" label="使用单位" min-width="200" show-overflow-tooltip />
      <el-table-column prop="inspectionType" label="检验类型" width="100">
        <template #default="{ row }">
          <el-tag type="info">{{ row.inspectionType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="inspectionDate" label="检验日期" width="120" />
      <el-table-column prop="inspectionTime" label="时间" width="120" />
      <el-table-column prop="inspector" label="主检员" width="100" />
      <el-table-column prop="assistant" label="协助" width="100" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="260" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="row.status === '待分派'" type="success" size="small" @click="handleAssign(row)">分派</el-button>
            <el-button v-if="row.status === '待检验'" type="success" size="small" @click="handleInspection(row)">记录</el-button>
            <el-button v-if="row.status === '待检验'" type="warning" size="small" @click="handleEdit(row)">调整</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px" destroy-on-close>
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="关联报检" prop="applicationId">
          <el-select v-model="formData.applicationId" style="width: 100%" @change="handleApplicationChange">
            <el-option 
              v-for="app in acceptedApplications" 
              :key="app.id" 
              :label="`${app.applicationNo} - ${app.equipmentName} - ${app.useUnit}`" 
              :value="app.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="设备名称">
          <el-input v-model="formData.equipmentName" disabled />
        </el-form-item>
        <el-form-item label="使用单位">
          <el-input v-model="formData.useUnit" disabled />
        </el-form-item>
        <el-form-item label="检验类型">
          <el-input v-model="formData.inspectionType" disabled />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="检验日期" prop="inspectionDate">
              <el-date-picker v-model="formData.inspectionDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检验时间" prop="inspectionTime">
              <el-time-select v-model="formData.inspectionTime" style="width: 100%" format="HH:mm" value-format="HH:mm" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="主检员" prop="inspector">
              <el-select v-model="formData.inspector" style="width: 100%">
                <el-option label="李检验员" value="李检验员" />
                <el-option label="王检验员" value="王检验员" />
                <el-option label="张检验员" value="张检验员" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="协助检验员" prop="assistant">
              <el-select v-model="formData.assistant" style="width: 100%">
                <el-option label="李检验员" value="李检验员" />
                <el-option label="王检验员" value="王检验员" />
                <el-option label="张检验员" value="张检验员" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="formData.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="assignVisible" title="检验员分派" width="500px">
      <el-form label-width="100px">
        <el-form-item label="主检员">
          <el-select v-model="assignData.inspector" style="width: 100%">
            <el-option label="李检验员" value="李检验员" />
            <el-option label="王检验员" value="王检验员" />
            <el-option label="张检验员" value="张检验员" />
          </el-select>
        </el-form-item>
        <el-form-item label="协助检验员">
          <el-select v-model="assignData.assistant" style="width: 100%">
            <el-option label="李检验员" value="李检验员" />
            <el-option label="王检验员" value="王检验员" />
            <el-option label="张检验员" value="张检验员" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAssign">确认分派</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="排期详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="排期编号">{{ detailData.scheduleNo }}</el-descriptions-item>
        <el-descriptions-item label="报检编号">{{ detailData.applicationNo }}</el-descriptions-item>
        <el-descriptions-item label="设备编号">{{ detailData.equipmentNo }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ detailData.equipmentName }}</el-descriptions-item>
        <el-descriptions-item label="使用单位">{{ detailData.useUnit }}</el-descriptions-item>
        <el-descriptions-item label="检验类型">
          <el-tag type="info">{{ detailData.inspectionType }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="检验日期">{{ detailData.inspectionDate }}</el-descriptions-item>
        <el-descriptions-item label="检验时间">{{ detailData.inspectionTime }}</el-descriptions-item>
        <el-descriptions-item label="主检员">{{ detailData.inspector || '-' }}</el-descriptions-item>
        <el-descriptions-item label="协助检验员">{{ detailData.assistant || '-' }}</el-descriptions-item>
        <el-descriptions-item label="排期状态">
          <el-tag :type="getStatusType(detailData.status)">{{ detailData.status }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ detailData.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useInspectionStore } from '@/store'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const store = useInspectionStore()
const { scheduleList, applicationList } = store

const filters = reactive({
  keyword: '',
  status: '',
  inspector: '',
  dateRange: []
})

const dialogVisible = ref(false)
const assignVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增排期')
const formRef = ref(null)
const isEdit = ref(false)
const currentId = ref('')
const currentSchedule = ref(null)

const acceptedApplications = computed(() => 
  applicationList.filter(a => a.status === '已受理')
)

const formData = reactive({
  applicationId: '',
  applicationNo: '',
  equipmentId: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  inspectionType: '',
  inspectionDate: '',
  inspectionTime: '',
  inspector: '',
  assistant: '',
  remark: ''
})

const assignData = reactive({
  inspector: '',
  assistant: ''
})

const detailData = reactive({
  scheduleNo: '',
  applicationNo: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  inspectionType: '',
  inspectionDate: '',
  inspectionTime: '',
  inspector: '',
  assistant: '',
  status: '',
  remark: ''
})

const formRules = {
  applicationId: [{ required: true, message: '请选择关联报检', trigger: 'change' }],
  inspectionDate: [{ required: true, message: '请选择检验日期', trigger: 'change' }],
  inspectionTime: [{ required: true, message: '请选择检验时间', trigger: 'change' }],
  inspector: [{ required: true, message: '请选择主检员', trigger: 'change' }]
}

const getStatusType = (status) => {
  const types = {
    '待分派': 'info',
    '待检验': 'warning',
    '已完成': 'success'
  }
  return types[status] || 'info'
}

const filteredList = computed(() => {
  return scheduleList.filter(item => {
    const matchKeyword = !filters.keyword || 
      item.scheduleNo.includes(filters.keyword) ||
      item.useUnit.includes(filters.keyword) ||
      item.equipmentNo.includes(filters.keyword)
    const matchStatus = !filters.status || item.status === filters.status
    const matchInspector = !filters.inspector || 
      item.inspector === filters.inspector || 
      item.assistant === filters.inspector
    let matchDate = true
    if (filters.dateRange && filters.dateRange.length === 2) {
      const date = dayjs(item.inspectionDate)
      matchDate = date.isAfter(filters.dateRange[0]) && date.isBefore(filters.dateRange[1])
    }
    return matchKeyword && matchStatus && matchInspector && matchDate
  })
})

onMounted(() => {
  if (route.query.applicationId) {
    const app = applicationList.find(a => a.id === route.query.applicationId)
    if (app) {
      handleAdd()
      formData.applicationId = app.id
      handleApplicationChange(app.id)
    }
  }
})

const handleSearch = () => {}
const handleReset = () => {
  filters.keyword = ''
  filters.status = ''
  filters.inspector = ''
  filters.dateRange = []
}

const handleApplicationChange = (val) => {
  const app = applicationList.find(a => a.id === val)
  if (app) {
    formData.applicationNo = app.applicationNo
    formData.equipmentId = app.equipmentId
    formData.equipmentNo = app.equipmentNo
    formData.equipmentName = app.equipmentName
    formData.useUnit = app.useUnit
    formData.inspectionType = app.inspectionType
  }
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增排期'
  Object.keys(formData).forEach(key => { formData[key] = '' })
  formRef.value?.resetFields()
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '调整排期'
  currentId.value = row.id
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleView = (row) => {
  Object.assign(detailData, row)
  detailVisible.value = true
}

const handleAssign = (row) => {
  currentSchedule.value = row
  assignData.inspector = row.inspector
  assignData.assistant = row.assistant
  assignVisible.value = true
}

const confirmAssign = () => {
  if (!assignData.inspector) {
    ElMessage.warning('请选择主检员')
    return
  }
  store.updateSchedule(currentSchedule.value.id, {
    inspector: assignData.inspector,
    assistant: assignData.assistant,
    status: '待检验'
  })
  ElMessage.success('分派成功')
  assignVisible.value = false
}

const handleInspection = (row) => {
  router.push({ path: '/inspection', query: { scheduleId: row.id } })
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  if (isEdit.value) {
    store.updateSchedule(currentId.value, formData)
    ElMessage.success('更新成功')
  } else {
    store.addSchedule(formData)
    ElMessage.success('排期成功')
  }
  dialogVisible.value = false
}
</script>
