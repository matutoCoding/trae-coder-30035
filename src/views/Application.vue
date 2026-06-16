<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">报检受理</div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增报检
        </el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-input v-model="filters.keyword" placeholder="报检编号/使用单位/设备编号" clearable style="width: 240px">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="filters.status" placeholder="受理状态" clearable style="width: 150px">
        <el-option label="待受理" value="待受理" />
        <el-option label="已受理" value="已受理" />
        <el-option label="已驳回" value="已驳回" />
      </el-select>
      <el-select v-model="filters.inspectionType" placeholder="检验类型" clearable style="width: 150px">
        <el-option label="定期检验" value="定期检验" />
        <el-option label="监督检验" value="监督检验" />
        <el-option label="首次检验" value="首次检验" />
      </el-select>
      <el-date-picker v-model="filters.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 280px" />
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <el-table :data="filteredList" stripe border>
      <el-table-column prop="applicationNo" label="报检编号" width="140" fixed />
      <el-table-column prop="equipmentNo" label="设备编号" width="140" />
      <el-table-column prop="equipmentName" label="设备名称" width="120" />
      <el-table-column prop="useUnit" label="使用单位" min-width="200" show-overflow-tooltip />
      <el-table-column prop="inspectionType" label="检验类型" width="100">
        <template #default="{ row }">
          <el-tag type="info">{{ row.inspectionType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="applicationDate" label="申请日期" width="120" />
      <el-table-column prop="contact" label="联系人" width="100" />
      <el-table-column prop="phone" label="联系电话" width="130" />
      <el-table-column prop="handler" label="经办人" width="100" />
      <el-table-column prop="handleDate" label="处理日期" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="240" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="row.status === '待受理'" type="success" size="small" @click="handleAccept(row)">受理</el-button>
            <el-button v-if="row.status === '待受理'" type="warning" size="small" @click="handleReject(row)">驳回</el-button>
            <el-button v-if="row.status === '已受理'" type="success" size="small" @click="handleSchedule(row)">排期</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px" destroy-on-close>
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="选择设备" prop="equipmentId">
          <el-select v-model="formData.equipmentId" style="width: 100%" @change="handleEquipmentChange">
            <el-option 
              v-for="eq in availableEquipment" 
              :key="eq.id" 
              :label="`${eq.equipmentNo} - ${eq.name} - ${eq.useUnit}`" 
              :value="eq.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="设备编号">
          <el-input v-model="formData.equipmentNo" disabled />
        </el-form-item>
        <el-form-item label="设备名称">
          <el-input v-model="formData.equipmentName" disabled />
        </el-form-item>
        <el-form-item label="使用单位">
          <el-input v-model="formData.useUnit" disabled />
        </el-form-item>
        <el-form-item label="检验类型" prop="inspectionType">
          <el-select v-model="formData.inspectionType" style="width: 100%">
            <el-option label="定期检验" value="定期检验" />
            <el-option label="监督检验" value="监督检验" />
            <el-option label="首次检验" value="首次检验" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系人" prop="contact">
          <el-input v-model="formData.contact" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="formData.phone" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="formData.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="rejectVisible" title="驳回申请" width="500px">
      <el-form label-width="100px">
        <el-form-item label="驳回原因">
          <el-input v-model="rejectReason" type="textarea" :rows="4" placeholder="请输入驳回原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认驳回</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="报检详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="报检编号">{{ detailData.applicationNo }}</el-descriptions-item>
        <el-descriptions-item label="设备编号">{{ detailData.equipmentNo }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ detailData.equipmentName }}</el-descriptions-item>
        <el-descriptions-item label="使用单位">{{ detailData.useUnit }}</el-descriptions-item>
        <el-descriptions-item label="检验类型">
          <el-tag type="info">{{ detailData.inspectionType }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请日期">{{ detailData.applicationDate }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ detailData.contact }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone }}</el-descriptions-item>
        <el-descriptions-item label="经办人">{{ detailData.handler || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理日期">{{ detailData.handleDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="受理状态">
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
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { useInspectionStore } from '@/store'
import dayjs from 'dayjs'

const router = useRouter()
const store = useInspectionStore()
const { applicationList, equipmentList } = store

const filters = reactive({
  keyword: '',
  status: '',
  inspectionType: '',
  dateRange: []
})

const dialogVisible = ref(false)
const rejectVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增报检')
const formRef = ref(null)
const rejectReason = ref('')
const currentApplication = ref(null)

const availableEquipment = computed(() => equipmentList.filter(e => e.status !== '停用'))

const formData = reactive({
  equipmentId: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  inspectionType: '',
  contact: '',
  phone: '',
  remark: ''
})

const detailData = reactive({
  applicationNo: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  inspectionType: '',
  applicationDate: '',
  contact: '',
  phone: '',
  handler: '',
  handleDate: '',
  status: '',
  remark: ''
})

const formRules = {
  equipmentId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  inspectionType: [{ required: true, message: '请选择检验类型', trigger: 'change' }],
  contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
}

const getStatusType = (status) => {
  const types = {
    '待受理': 'warning',
    '已受理': 'success',
    '已驳回': 'danger'
  }
  return types[status] || 'info'
}

const filteredList = computed(() => {
  return applicationList.filter(item => {
    const matchKeyword = !filters.keyword || 
      item.applicationNo.includes(filters.keyword) ||
      item.useUnit.includes(filters.keyword) ||
      item.equipmentNo.includes(filters.keyword)
    const matchStatus = !filters.status || item.status === filters.status
    const matchType = !filters.inspectionType || item.inspectionType === filters.inspectionType
    let matchDate = true
    if (filters.dateRange && filters.dateRange.length === 2) {
      const date = dayjs(item.applicationDate)
      matchDate = date.isAfter(filters.dateRange[0]) && date.isBefore(filters.dateRange[1])
    }
    return matchKeyword && matchStatus && matchType && matchDate
  })
})

const handleSearch = () => {}
const handleReset = () => {
  filters.keyword = ''
  filters.status = ''
  filters.inspectionType = ''
  filters.dateRange = []
}

const handleEquipmentChange = (val) => {
  const eq = equipmentList.find(e => e.id === val)
  if (eq) {
    formData.equipmentNo = eq.equipmentNo
    formData.equipmentName = eq.name
    formData.useUnit = eq.useUnit
    formData.contact = eq.contact
    formData.phone = eq.phone
  }
}

const handleAdd = () => {
  dialogTitle.value = '新增报检'
  Object.keys(formData).forEach(key => { formData[key] = '' })
  formRef.value?.resetFields()
  dialogVisible.value = true
}

const handleView = (row) => {
  Object.assign(detailData, row)
  detailVisible.value = true
}

const handleAccept = (row) => {
  store.updateApplication(row.id, {
    status: '已受理',
    handler: '管理员',
    handleDate: dayjs().format('YYYY-MM-DD')
  })
  ElMessage.success('受理成功')
}

const handleReject = (row) => {
  currentApplication.value = row
  rejectReason.value = ''
  rejectVisible.value = true
}

const confirmReject = () => {
  if (!rejectReason.value) {
    ElMessage.warning('请输入驳回原因')
    return
  }
  store.updateApplication(currentApplication.value.id, {
    status: '已驳回',
    handler: '管理员',
    handleDate: dayjs().format('YYYY-MM-DD'),
    remark: rejectReason.value
  })
  ElMessage.success('已驳回')
  rejectVisible.value = false
}

const handleSchedule = (row) => {
  router.push({ path: '/schedule', query: { applicationId: row.id } })
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  store.addApplication({
    ...formData,
    applicationDate: dayjs().format('YYYY-MM-DD')
  })
  ElMessage.success('提交成功')
  dialogVisible.value = false
}
</script>
