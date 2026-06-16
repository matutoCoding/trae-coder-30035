<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">设备台账</div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增设备
        </el-button>
        <el-button>
          <el-icon><Download /></el-icon>导出
        </el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-input v-model="filters.keyword" placeholder="设备编号/名称/使用单位" clearable style="width: 240px">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="filters.status" placeholder="设备状态" clearable style="width: 150px">
        <el-option label="正常" value="正常" />
        <el-option label="超期预警" value="超期预警" />
        <el-option label="已超期" value="已超期" />
        <el-option label="停用" value="停用" />
      </el-select>
      <el-select v-model="filters.type" placeholder="设备类型" clearable style="width: 150px">
        <el-option label="蒸汽锅炉" value="蒸汽锅炉" />
        <el-option label="热水锅炉" value="热水锅炉" />
        <el-option label="有机热载体锅炉" value="有机热载体锅炉" />
      </el-select>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <el-table :data="filteredList" stripe border>
      <el-table-column prop="equipmentNo" label="设备编号" width="140" fixed />
      <el-table-column prop="name" label="设备名称" width="120" />
      <el-table-column prop="type" label="设备型号" width="180" />
      <el-table-column prop="model" label="结构形式" width="140" />
      <el-table-column prop="capacity" label="容量/功率" width="100" />
      <el-table-column prop="pressure" label="额定压力" width="100" />
      <el-table-column prop="useUnit" label="使用单位" min-width="180" show-overflow-tooltip />
      <el-table-column prop="contact" label="联系人" width="100" />
      <el-table-column prop="phone" label="联系电话" width="130" />
      <el-table-column prop="lastInspectionDate" label="上次检验日期" width="130" />
      <el-table-column prop="nextInspectionDate" label="下次检验日期" width="130" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button type="success" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="900px" destroy-on-close>
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备编号" prop="equipmentNo">
              <el-input v-model="formData.equipmentNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备名称" prop="name">
              <el-select v-model="formData.name" style="width: 100%">
                <el-option label="蒸汽锅炉" value="蒸汽锅炉" />
                <el-option label="热水锅炉" value="热水锅炉" />
                <el-option label="有机热载体锅炉" value="有机热载体锅炉" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备型号" prop="type">
              <el-input v-model="formData.type" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结构形式" prop="model">
              <el-input v-model="formData.model" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="容量/功率" prop="capacity">
              <el-input v-model="formData.capacity" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="额定压力" prop="pressure">
              <el-input v-model="formData.pressure" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="使用单位" prop="useUnit">
              <el-input v-model="formData.useUnit" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="单位地址" prop="address">
              <el-input v-model="formData.address" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="formData.contact" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="formData.phone" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制造日期" prop="manufactureDate">
              <el-date-picker v-model="formData.manufactureDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="安装日期" prop="installDate">
              <el-date-picker v-model="formData.installDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上次检验日期" prop="lastInspectionDate">
              <el-date-picker v-model="formData.lastInspectionDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下次检验日期" prop="nextInspectionDate">
              <el-date-picker v-model="formData.nextInspectionDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="注册代码" prop="registrationNo">
              <el-input v-model="formData.registrationNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备状态" prop="status">
              <el-select v-model="formData.status" style="width: 100%">
                <el-option label="正常" value="正常" />
                <el-option label="超期预警" value="超期预警" />
                <el-option label="已超期" value="已超期" />
                <el-option label="停用" value="停用" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="设备详情" width="900px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="设备编号">{{ detailData.equipmentNo }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="设备型号">{{ detailData.type }}</el-descriptions-item>
        <el-descriptions-item label="结构形式">{{ detailData.model }}</el-descriptions-item>
        <el-descriptions-item label="容量/功率">{{ detailData.capacity }}</el-descriptions-item>
        <el-descriptions-item label="额定压力">{{ detailData.pressure }}</el-descriptions-item>
        <el-descriptions-item label="使用单位">{{ detailData.useUnit }}</el-descriptions-item>
        <el-descriptions-item label="单位地址">{{ detailData.address }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ detailData.contact }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone }}</el-descriptions-item>
        <el-descriptions-item label="制造日期">{{ detailData.manufactureDate }}</el-descriptions-item>
        <el-descriptions-item label="安装日期">{{ detailData.installDate }}</el-descriptions-item>
        <el-descriptions-item label="上次检验日期">{{ detailData.lastInspectionDate }}</el-descriptions-item>
        <el-descriptions-item label="下次检验日期">{{ detailData.nextInspectionDate }}</el-descriptions-item>
        <el-descriptions-item label="注册代码">{{ detailData.registrationNo }}</el-descriptions-item>
        <el-descriptions-item label="设备状态">
          <el-tag :type="getStatusType(detailData.status)">{{ detailData.status }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useInspectionStore } from '@/store'

const store = useInspectionStore()
const { equipmentList } = store

const filters = reactive({
  keyword: '',
  status: '',
  type: ''
})

const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增设备')
const formRef = ref(null)
const isEdit = ref(false)
const currentId = ref('')

const formData = reactive({
  equipmentNo: '',
  name: '',
  type: '',
  model: '',
  capacity: '',
  pressure: '',
  useUnit: '',
  address: '',
  contact: '',
  phone: '',
  manufactureDate: '',
  installDate: '',
  lastInspectionDate: '',
  nextInspectionDate: '',
  registrationNo: '',
  status: '正常'
})

const detailData = reactive({
  equipmentNo: '',
  name: '',
  type: '',
  model: '',
  capacity: '',
  pressure: '',
  useUnit: '',
  address: '',
  contact: '',
  phone: '',
  manufactureDate: '',
  installDate: '',
  lastInspectionDate: '',
  nextInspectionDate: '',
  registrationNo: '',
  status: ''
})

const formRules = {
  equipmentNo: [{ required: true, message: '请输入设备编号', trigger: 'blur' }],
  name: [{ required: true, message: '请选择设备名称', trigger: 'change' }],
  useUnit: [{ required: true, message: '请输入使用单位', trigger: 'blur' }],
  contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
}

const getStatusType = (status) => {
  const types = {
    '正常': 'success',
    '超期预警': 'warning',
    '已超期': 'danger',
    '停用': 'info'
  }
  return types[status] || 'info'
}

const filteredList = computed(() => {
  return equipmentList.filter(item => {
    const matchKeyword = !filters.keyword || 
      item.equipmentNo.includes(filters.keyword) ||
      item.name.includes(filters.keyword) ||
      item.useUnit.includes(filters.keyword)
    const matchStatus = !filters.status || item.status === filters.status
    const matchType = !filters.type || item.name === filters.type
    return matchKeyword && matchStatus && matchType
  })
})

const handleSearch = () => {}
const handleReset = () => {
  filters.keyword = ''
  filters.status = ''
  filters.type = ''
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增设备'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑设备'
  currentId.value = row.id
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleView = (row) => {
  Object.assign(detailData, row)
  detailVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该设备吗？', '提示', {
    type: 'warning'
  }).then(() => {
    store.deleteEquipment(row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const resetForm = () => {
  Object.keys(formData).forEach(key => {
    formData[key] = key === 'status' ? '正常' : ''
  })
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  if (isEdit.value) {
    store.updateEquipment(currentId.value, formData)
    ElMessage.success('更新成功')
  } else {
    store.addEquipment(formData)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
}
</script>
