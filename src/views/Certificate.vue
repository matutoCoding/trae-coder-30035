<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">证书签发</div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增证书
        </el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-input v-model="filters.keyword" placeholder="证书编号/报告编号/设备编号" clearable style="width: 240px">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="filters.status" placeholder="签发状态" clearable style="width: 150px">
        <el-option label="待签发" value="待签发" />
        <el-option label="已签发" value="已签发" />
      </el-select>
      <el-select v-model="filters.conclusion" placeholder="检验结论" clearable style="width: 150px">
        <el-option label="合格" value="合格" />
        <el-option label="有条件合格" value="有条件合格" />
        <el-option label="不合格" value="不合格" />
      </el-select>
      <el-date-picker v-model="filters.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 280px" />
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <el-table :data="filteredList" stripe border>
      <el-table-column prop="certificateNo" label="证书编号" width="180" fixed />
      <el-table-column prop="reportNo" label="报告编号" width="140" />
      <el-table-column prop="inspectionNo" label="检验记录" width="140" />
      <el-table-column prop="equipmentNo" label="设备编号" width="140" />
      <el-table-column prop="equipmentName" label="设备名称" width="120" />
      <el-table-column prop="useUnit" label="使用单位" min-width="200" show-overflow-tooltip />
      <el-table-column prop="inspectionType" label="检验类型" width="100">
        <template #default="{ row }">
          <el-tag type="info">{{ row.inspectionType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="conclusion" label="检验结论" width="100">
        <template #default="{ row }">
          <el-tag :type="getConclusionType(row.conclusion)">{{ row.conclusion }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="reportDate" label="报告日期" width="120" />
      <el-table-column prop="certificateDate" label="签发日期" width="120" />
      <el-table-column prop="validUntil" label="有效期至" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === '已签发' ? 'success' : 'warning'">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="260" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button v-if="row.status === '待签发'" type="success" size="small" @click="handleIssue(row)">签发</el-button>
            <el-button type="info" size="small" @click="handlePrint(row)">打印</el-button>
            <el-button type="warning" size="small" @click="handleDownload(row)">下载</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="900px" destroy-on-close>
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="关联检验" prop="inspectionId">
          <el-select v-model="formData.inspectionId" style="width: 100%" @change="handleInspectionChange">
            <el-option 
              v-for="ins in qualifiedInspections" 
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
          <el-col :span="12">
            <el-form-item label="检验类型">
              <el-input v-model="formData.inspectionType" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检验日期">
              <el-input v-model="formData.inspectionDate" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="检验结论" prop="conclusion">
          <el-select v-model="formData.conclusion" style="width: 300px">
            <el-option label="合格" value="合格" />
            <el-option label="有条件合格" value="有条件合格" />
            <el-option label="不合格" value="不合格" />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="报告编号" prop="reportNo">
              <el-input v-model="formData.reportNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报告日期" prop="reportDate">
              <el-date-picker v-model="formData.reportDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="检验报告内容" prop="reportContent">
          <el-input v-model="formData.reportContent" type="textarea" :rows="4" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="有效期至" prop="validUntil">
              <el-date-picker v-model="formData.validUntil" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="签发人" prop="issuer">
              <el-input v-model="formData.issuer" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="issueVisible" title="证书签发" width="500px">
      <el-form label-width="100px">
        <el-form-item label="证书编号">
          <el-input v-model="issueData.certificateNo" />
        </el-form-item>
        <el-form-item label="签发日期">
          <el-date-picker v-model="issueData.date" type="date" style="width: 100%" />
        </el-form-item>
        <el-form-item label="审核人">
          <el-input v-model="issueData.reviewer" />
        </el-form-item>
        <el-form-item label="签发人">
          <el-input v-model="issueData.issuer" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="issueVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmIssue">确认签发</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" title="证书预览" width="800px">
      <div class="certificate-preview">
        <div class="cert-header">
          <h2>特种设备检验证书</h2>
          <p class="cert-no">证书编号: {{ previewData.certificateNo }}</p>
        </div>
        <el-divider />
        <el-descriptions :column="2" border>
          <el-descriptions-item label="使用单位">{{ previewData.useUnit }}</el-descriptions-item>
          <el-descriptions-item label="设备名称">{{ previewData.equipmentName }}</el-descriptions-item>
          <el-descriptions-item label="设备编号">{{ previewData.equipmentNo }}</el-descriptions-item>
          <el-descriptions-item label="检验类型">{{ previewData.inspectionType }}</el-descriptions-item>
          <el-descriptions-item label="检验日期">{{ previewData.inspectionDate }}</el-descriptions-item>
          <el-descriptions-item label="检验结论">
            <el-tag :type="getConclusionType(previewData.conclusion)">{{ previewData.conclusion }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="报告编号">{{ previewData.reportNo }}</el-descriptions-item>
          <el-descriptions-item label="报告日期">{{ previewData.reportDate }}</el-descriptions-item>
          <el-descriptions-item label="有效期至">{{ previewData.validUntil }}</el-descriptions-item>
          <el-descriptions-item label="签发日期">{{ previewData.certificateDate }}</el-descriptions-item>
          <el-descriptions-item label="检验报告内容" :span="2">{{ previewData.reportContent }}</el-descriptions-item>
        </el-descriptions>
        <div class="cert-footer">
          <div class="sign">
            <p>审核人: {{ previewData.reviewer }}</p>
            <p>签发人: {{ previewData.issuer }}</p>
          </div>
          <div class="date">
            <p>签发日期: {{ previewData.certificateDate }}</p>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
        <el-button type="primary" @click="handlePrintCertificate">打印证书</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useInspectionStore } from '@/store'
import dayjs from 'dayjs'

const route = useRoute()
const store = useInspectionStore()
const { certificateList, inspectionList } = store

const filters = reactive({
  keyword: '',
  status: '',
  conclusion: '',
  dateRange: []
})

const dialogVisible = ref(false)
const issueVisible = ref(false)
const previewVisible = ref(false)
const dialogTitle = ref('新增证书')
const formRef = ref(null)
const currentCert = ref(null)

const qualifiedInspections = computed(() => 
  inspectionList.filter(i => i.conclusion && i.conclusion !== '不合格')
)

const formData = reactive({
  inspectionId: '',
  inspectionNo: '',
  equipmentId: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  inspectionType: '',
  inspectionDate: '',
  conclusion: '',
  reportNo: '',
  reportDate: '',
  reportContent: '',
  validUntil: '',
  issuer: '',
  remark: ''
})

const issueData = reactive({
  certificateNo: '',
  date: '',
  reviewer: '',
  issuer: ''
})

const previewData = reactive({
  certificateNo: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  inspectionType: '',
  inspectionDate: '',
  conclusion: '',
  reportNo: '',
  reportDate: '',
  reportContent: '',
  certificateDate: '',
  validUntil: '',
  issuer: '',
  reviewer: ''
})

const formRules = {
  inspectionId: [{ required: true, message: '请选择关联检验', trigger: 'change' }],
  conclusion: [{ required: true, message: '请选择检验结论', trigger: 'change' }],
  reportNo: [{ required: true, message: '请输入报告编号', trigger: 'blur' }],
  reportDate: [{ required: true, message: '请选择报告日期', trigger: 'change' }],
  reportContent: [{ required: true, message: '请输入检验报告内容', trigger: 'blur' }],
  validUntil: [{ required: true, message: '请选择有效期', trigger: 'change' }],
  issuer: [{ required: true, message: '请输入签发人', trigger: 'blur' }]
}

const getConclusionType = (conclusion) => {
  const types = {
    '合格': 'success',
    '有条件合格': 'warning',
    '不合格': 'danger'
  }
  return types[conclusion] || 'info'
}

const filteredList = computed(() => {
  return certificateList.filter(item => {
    const matchKeyword = !filters.keyword || 
      item.certificateNo.includes(filters.keyword) ||
      item.reportNo.includes(filters.keyword) ||
      item.equipmentNo.includes(filters.keyword)
    const matchStatus = !filters.status || item.status === filters.status
    const matchConclusion = !filters.conclusion || item.conclusion === filters.conclusion
    let matchDate = true
    if (filters.dateRange && filters.dateRange.length === 2) {
      const date = dayjs(item.certificateDate || item.reportDate)
      matchDate = date.isAfter(filters.dateRange[0]) && date.isBefore(filters.dateRange[1])
    }
    return matchKeyword && matchStatus && matchConclusion && matchDate
  })
})

onMounted(() => {
  if (route.query.inspectionId) {
    const ins = inspectionList.find(i => i.id === route.query.inspectionId)
    if (ins) {
      handleAdd()
      formData.inspectionId = ins.id
      handleInspectionChange(ins.id)
    }
  }
})

const handleSearch = () => {}
const handleReset = () => {
  filters.keyword = ''
  filters.status = ''
  filters.conclusion = ''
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
    formData.inspectionType = ins.inspectionType
    formData.inspectionDate = ins.inspectionDate
    formData.conclusion = ins.conclusion
    formData.reportContent = ins.remark
    formData.validUntil = ins.safetyValve?.nextCalibrationDate
  }
}

const resetForm = () => {
  Object.keys(formData).forEach(key => { formData[key] = '' })
  formRef.value?.resetFields()
}

const handleAdd = () => {
  dialogTitle.value = '新增证书'
  resetForm()
  dialogVisible.value = true
}

const handleView = (row) => {
  Object.assign(previewData, row)
  previewVisible.value = true
}

const handleIssue = (row) => {
  currentCert.value = row
  issueData.certificateNo = `ZYGS-${dayjs().format('YYYY')}-${String(certificateList.length + 1).padStart(4, '0')}`
  issueData.date = dayjs().format('YYYY-MM-DD')
  issueData.reviewer = '李主任'
  issueData.issuer = row.issuer || '管理员'
  issueVisible.value = true
}

const confirmIssue = () => {
  if (!issueData.certificateNo) {
    ElMessage.warning('请输入证书编号')
    return
  }
  store.updateCertificate(currentCert.value.id, {
    certificateNo: issueData.certificateNo,
    certificateDate: issueData.date || dayjs().format('YYYY-MM-DD'),
    reviewer: issueData.reviewer,
    issuer: issueData.issuer,
    status: '已签发'
  })
  ElMessage.success('证书已签发')
  issueVisible.value = false
}

const handlePrint = (row) => {
  Object.assign(previewData, row)
  previewVisible.value = true
}

const handleDownload = () => {
  ElMessage.success('证书已开始下载')
}

const handlePrintCertificate = () => {
  ElMessage.success('证书已发送至打印机')
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  store.addCertificate(formData)
  ElMessage.success('证书信息保存成功')
  dialogVisible.value = false
}
</script>

<style scoped>
.certificate-preview {
  padding: 40px;
  background: #fff;
  border: 1px solid #e5e7eb;
}

.cert-header {
  text-align: center;
  margin-bottom: 20px;
}

.cert-header h2 {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 10px;
}

.cert-no {
  color: #6b7280;
}

.cert-footer {
  margin-top: 40px;
  display: flex;
  justify-content: space-between;
}

.sign p {
  margin-bottom: 8px;
}
</style>
