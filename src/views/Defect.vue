<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">缺陷处理</div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增缺陷
        </el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-input v-model="filters.keyword" placeholder="缺陷编号/设备编号/使用单位" clearable style="width: 240px">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="filters.status" placeholder="处理状态" clearable style="width: 150px">
        <el-option label="待整改" value="待整改" />
        <el-option label="待复查" value="待复查" />
        <el-option label="已复查" value="已复查" />
        <el-option label="已关闭" value="已关闭" />
      </el-select>
      <el-select v-model="filters.level" placeholder="缺陷等级" clearable style="width: 150px">
        <el-option label="严重" value="严重" />
        <el-option label="一般" value="一般" />
        <el-option label="轻微" value="轻微" />
      </el-select>
      <el-date-picker v-model="filters.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 280px" />
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <el-table :data="filteredList" stripe border>
      <el-table-column prop="defectNo" label="缺陷编号" width="140" fixed />
      <el-table-column prop="inspectionNo" label="检验记录" width="140" />
      <el-table-column prop="equipmentNo" label="设备编号" width="140" />
      <el-table-column prop="equipmentName" label="设备名称" width="120" />
      <el-table-column prop="useUnit" label="使用单位" min-width="200" show-overflow-tooltip />
      <el-table-column prop="defectLevel" label="等级" width="80">
        <template #default="{ row }">
          <el-tag :type="getLevelType(row.defectLevel)">{{ row.defectLevel }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="defectType" label="缺陷类型" width="120" />
      <el-table-column prop="defectLocation" label="缺陷位置" width="150" />
      <el-table-column prop="foundDate" label="发现日期" width="120" />
      <el-table-column prop="deadline" label="整改期限" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="260" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="row.status === '待整改'" type="success" size="small" @click="handleRectify(row)">整改</el-button>
            <el-button v-if="row.status === '待复查'" type="success" size="small" @click="handleReview(row)">复查</el-button>
            <el-button type="warning" size="small" @click="handleNotify(row)">通知</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="800px" destroy-on-close>
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="关联检验" prop="inspectionId">
          <el-select v-model="formData.inspectionId" style="width: 100%" @change="handleInspectionChange">
            <el-option 
              v-for="ins in inspectionList" 
              :key="ins.id" 
              :label="`${ins.inspectionNo} - ${ins.equipmentName} - ${ins.useUnit}`" 
              :value="ins.id" 
            />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备名称">
              <el-input v-model="formData.equipmentName" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="使用单位">
              <el-input v-model="formData.useUnit" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="缺陷等级" prop="defectLevel">
              <el-select v-model="formData.defectLevel" style="width: 100%">
                <el-option label="严重" value="严重" />
                <el-option label="一般" value="一般" />
                <el-option label="轻微" value="轻微" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="缺陷类型" prop="defectType">
              <el-select v-model="formData.defectType" style="width: 100%">
                <el-option label="表面裂纹" value="表面裂纹" />
                <el-option label="内部缺陷" value="内部缺陷" />
                <el-option label="腐蚀" value="腐蚀" />
                <el-option label="变形" value="变形" />
                <el-option label="渗漏" value="渗漏" />
                <el-option label="结垢" value="结垢" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="缺陷位置" prop="defectLocation">
          <el-input v-model="formData.defectLocation" placeholder="如: 锅筒焊缝处" />
        </el-form-item>
        <el-form-item label="缺陷描述" prop="description">
          <el-input v-model="formData.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发现日期" prop="foundDate">
              <el-date-picker v-model="formData.foundDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="整改期限" prop="deadline">
              <el-date-picker v-model="formData.deadline" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="整改要求" prop="rectificationRequired">
          <el-input v-model="formData.rectificationRequired" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="rectifyVisible" title="整改反馈" width="600px">
      <el-form label-width="100px">
        <el-form-item label="整改结果">
          <el-input v-model="rectifyData.result" type="textarea" :rows="4" placeholder="请输入整改结果" />
        </el-form-item>
        <el-form-item label="整改日期">
          <el-date-picker v-model="rectifyData.date" type="date" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rectifyVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRectify">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="reviewVisible" title="复查确认" width="600px">
      <el-form label-width="100px">
        <el-form-item label="复查结果">
          <el-select v-model="reviewData.result" style="width: 100%">
            <el-option label="整改合格" value="合格" />
            <el-option label="需继续整改" value="不合格" />
          </el-select>
        </el-form-item>
        <el-form-item label="复查意见">
          <el-input v-model="reviewData.opinion" type="textarea" :rows="4" placeholder="请输入复查意见" />
        </el-form-item>
        <el-form-item label="复查人">
          <el-input v-model="reviewData.reviewer" />
        </el-form-item>
        <el-form-item label="复查日期">
          <el-date-picker v-model="reviewData.date" type="date" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmReview">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="notifyVisible" title="整改通知" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="缺陷编号">{{ notifyData.defectNo }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ notifyData.equipmentName }}</el-descriptions-item>
        <el-descriptions-item label="使用单位">{{ notifyData.useUnit }}</el-descriptions-item>
        <el-descriptions-item label="缺陷等级">
          <el-tag :type="getLevelType(notifyData.defectLevel)">{{ notifyData.defectLevel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="缺陷描述">{{ notifyData.description }}</el-descriptions-item>
        <el-descriptions-item label="整改要求">{{ notifyData.rectificationRequired }}</el-descriptions-item>
        <el-descriptions-item label="整改期限">{{ notifyData.deadline }}</el-descriptions-item>
      </el-descriptions>
      <div style="margin-top: 20px; text-align: right;">
        <el-button @click="notifyVisible = false">关闭</el-button>
        <el-button type="primary" @click="printNotice">打印通知</el-button>
      </div>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="缺陷详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="缺陷编号">{{ detailData.defectNo }}</el-descriptions-item>
        <el-descriptions-item label="检验记录">{{ detailData.inspectionNo }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ detailData.equipmentName }}</el-descriptions-item>
        <el-descriptions-item label="使用单位">{{ detailData.useUnit }}</el-descriptions-item>
        <el-descriptions-item label="缺陷等级">
          <el-tag :type="getLevelType(detailData.defectLevel)">{{ detailData.defectLevel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="缺陷类型">{{ detailData.defectType }}</el-descriptions-item>
        <el-descriptions-item label="缺陷位置">{{ detailData.defectLocation }}</el-descriptions-item>
        <el-descriptions-item label="发现日期">{{ detailData.foundDate }}</el-descriptions-item>
        <el-descriptions-item label="整改期限">{{ detailData.deadline }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getStatusType(detailData.status)">{{ detailData.status }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="缺陷描述" :span="2">{{ detailData.description }}</el-descriptions-item>
        <el-descriptions-item label="整改要求" :span="2">{{ detailData.rectificationRequired }}</el-descriptions-item>
        <el-descriptions-item v-if="detailData.rectificationResult" label="整改结果" :span="2">{{ detailData.rectificationResult }}</el-descriptions-item>
        <el-descriptions-item v-if="detailData.rectificationDate" label="整改日期">{{ detailData.rectificationDate }}</el-descriptions-item>
        <el-descriptions-item v-if="detailData.reviewer" label="复查人">{{ detailData.reviewer }}</el-descriptions-item>
        <el-descriptions-item v-if="detailData.reviewDate" label="复查日期">{{ detailData.reviewDate }}</el-descriptions-item>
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
import { useInspectionStore } from '@/store'
import dayjs from 'dayjs'

const store = useInspectionStore()
const { defectList, inspectionList } = store

const filters = reactive({
  keyword: '',
  status: '',
  level: '',
  dateRange: []
})

const dialogVisible = ref(false)
const rectifyVisible = ref(false)
const reviewVisible = ref(false)
const notifyVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增缺陷')
const formRef = ref(null)
const currentDefect = ref(null)

const formData = reactive({
  inspectionId: '',
  inspectionNo: '',
  equipmentId: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  defectLevel: '',
  defectType: '',
  defectLocation: '',
  description: '',
  foundDate: '',
  deadline: '',
  rectificationRequired: ''
})

const rectifyData = reactive({
  result: '',
  date: ''
})

const reviewData = reactive({
  result: '',
  opinion: '',
  reviewer: '',
  date: ''
})

const notifyData = reactive({
  defectNo: '',
  equipmentName: '',
  useUnit: '',
  defectLevel: '',
  description: '',
  rectificationRequired: '',
  deadline: ''
})

const detailData = reactive({
  defectNo: '',
  inspectionNo: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  defectLevel: '',
  defectType: '',
  defectLocation: '',
  description: '',
  foundDate: '',
  deadline: '',
  rectificationRequired: '',
  rectificationResult: '',
  rectificationDate: '',
  reviewer: '',
  reviewDate: '',
  status: ''
})

const formRules = {
  inspectionId: [{ required: true, message: '请选择关联检验', trigger: 'change' }],
  defectLevel: [{ required: true, message: '请选择缺陷等级', trigger: 'change' }],
  defectType: [{ required: true, message: '请选择缺陷类型', trigger: 'change' }],
  defectLocation: [{ required: true, message: '请输入缺陷位置', trigger: 'blur' }],
  description: [{ required: true, message: '请输入缺陷描述', trigger: 'blur' }],
  foundDate: [{ required: true, message: '请选择发现日期', trigger: 'change' }],
  deadline: [{ required: true, message: '请选择整改期限', trigger: 'change' }],
  rectificationRequired: [{ required: true, message: '请输入整改要求', trigger: 'blur' }]
}

const getLevelType = (level) => {
  const types = {
    '严重': 'danger',
    '一般': 'warning',
    '轻微': 'success'
  }
  return types[level] || 'info'
}

const getStatusType = (status) => {
  const types = {
    '待整改': 'danger',
    '待复查': 'warning',
    '已复查': 'success',
    '已关闭': 'info'
  }
  return types[status] || 'info'
}

const filteredList = computed(() => {
  return defectList.filter(item => {
    const matchKeyword = !filters.keyword || 
      item.defectNo.includes(filters.keyword) ||
      item.useUnit.includes(filters.keyword) ||
      item.equipmentNo.includes(filters.keyword)
    const matchStatus = !filters.status || item.status === filters.status
    const matchLevel = !filters.level || item.defectLevel === filters.level
    let matchDate = true
    if (filters.dateRange && filters.dateRange.length === 2) {
      const date = dayjs(item.foundDate)
      matchDate = date.isAfter(filters.dateRange[0]) && date.isBefore(filters.dateRange[1])
    }
    return matchKeyword && matchStatus && matchLevel && matchDate
  })
})

const handleSearch = () => {}
const handleReset = () => {
  filters.keyword = ''
  filters.status = ''
  filters.level = ''
  filters.dateRange = []
}

const handleInspectionChange = (val) => {
  const ins = inspectionList.find(i => i.id === val)
  if (ins) {
    formData.inspectionNo = ins.inspectionNo
    formData.equipmentId = ins.equipmentId
    formData.equipmentNo = ins.equipmentNo
    formData.equipmentName = ins.equipmentName
    formData.useUnit = ins.useUnit
    formData.foundDate = ins.inspectionDate
  }
}

const resetForm = () => {
  Object.keys(formData).forEach(key => { formData[key] = '' })
  formRef.value?.resetFields()
}

const handleAdd = () => {
  dialogTitle.value = '新增缺陷'
  resetForm()
  dialogVisible.value = true
}

const handleView = (row) => {
  Object.assign(detailData, row)
  detailVisible.value = true
}

const handleRectify = (row) => {
  currentDefect.value = row
  rectifyData.result = ''
  rectifyData.date = ''
  rectifyVisible.value = true
}

const confirmRectify = () => {
  if (!rectifyData.result) {
    ElMessage.warning('请输入整改结果')
    return
  }
  store.updateDefect(currentDefect.value.id, {
    rectificationResult: rectifyData.result,
    rectificationDate: rectifyData.date || dayjs().format('YYYY-MM-DD'),
    status: '待复查'
  })
  ElMessage.success('整改已提交')
  rectifyVisible.value = false
}

const handleReview = (row) => {
  currentDefect.value = row
  reviewData.result = ''
  reviewData.opinion = ''
  reviewData.reviewer = '管理员'
  reviewData.date = ''
  reviewVisible.value = true
}

const confirmReview = () => {
  if (!reviewData.result) {
    ElMessage.warning('请选择复查结果')
    return
  }
  store.updateDefect(currentDefect.value.id, {
    status: reviewData.result === '合格' ? '已复查' : '待整改',
    rectificationResult: reviewData.result === '合格' ? currentDefect.value.rectificationResult : reviewData.opinion,
    reviewer: reviewData.reviewer,
    reviewDate: reviewData.date || dayjs().format('YYYY-MM-DD')
  })
  ElMessage.success('复查已完成')
  reviewVisible.value = false
}

const handleNotify = (row) => {
  Object.assign(notifyData, row)
  notifyVisible.value = true
}

const printNotice = () => {
  ElMessage.success('整改通知已生成')
  notifyVisible.value = false
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  store.addDefect(formData)
  ElMessage.success('缺陷登记成功')
  dialogVisible.value = false
}
</script>
