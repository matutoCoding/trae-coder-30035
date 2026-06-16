<template>
  <div class="page-container">
    <div class="page-header">
      <div class="page-title">检验记录</div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增记录
        </el-button>
      </div>
    </div>

    <div class="filter-bar">
      <el-input v-model="filters.keyword" placeholder="记录编号/设备编号/使用单位" clearable style="width: 240px">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-select v-model="filters.conclusion" placeholder="检验结论" clearable style="width: 150px">
        <el-option label="合格" value="合格" />
        <el-option label="有条件合格" value="有条件合格" />
        <el-option label="不合格" value="不合格" />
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
      <el-table-column prop="inspectionNo" label="记录编号" width="140" fixed />
      <el-table-column prop="scheduleNo" label="排期编号" width="140" />
      <el-table-column prop="equipmentNo" label="设备编号" width="140" />
      <el-table-column prop="equipmentName" label="设备名称" width="120" />
      <el-table-column prop="useUnit" label="使用单位" min-width="200" show-overflow-tooltip />
      <el-table-column prop="inspectionType" label="检验类型" width="100">
        <template #default="{ row }">
          <el-tag type="info">{{ row.inspectionType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="inspectionDate" label="检验日期" width="120" />
      <el-table-column prop="inspector" label="检验员" width="100" />
      <el-table-column prop="conclusion" label="检验结论" width="100">
        <template #default="{ row }">
          <el-tag :type="getConclusionType(row.conclusion)">{{ row.conclusion }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <div class="table-actions">
            <el-button type="primary" size="small" @click="handleView(row)">查看</el-button>
            <el-button type="success" size="small" @click="handleCertificate(row)">发证</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="1000px" destroy-on-close>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本信息" name="basic">
          <el-form :model="formData" :rules="formRules" ref="formRef" label-width="120px">
            <el-form-item label="关联排期" prop="scheduleId">
              <el-select v-model="formData.scheduleId" style="width: 100%" @change="handleScheduleChange">
                <el-option 
                  v-for="s in pendingSchedules" 
                  :key="s.id" 
                  :label="`${s.scheduleNo} - ${s.equipmentName} - ${s.useUnit}`" 
                  :value="s.id" 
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
                <el-form-item label="检验日期" prop="inspectionDate">
                  <el-date-picker v-model="formData.inspectionDate" type="date" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="检验员" prop="inspector">
                  <el-input v-model="formData.inspector" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="协助检验员" prop="assistant">
                  <el-input v-model="formData.assistant" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="水压试验" name="pressure">
          <el-form :model="formData.pressureTest" label-width="140px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="试验压力">
                  <el-input v-model="formData.pressureTest.testPressure" placeholder="如: 2.0MPa" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="保压时间">
                  <el-input v-model="formData.pressureTest.testDuration" placeholder="如: 30分钟" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="压力降">
                  <el-input v-model="formData.pressureTest.pressureDrop" placeholder="如: 0.02MPa" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="试验结果">
                  <el-select v-model="formData.pressureTest.result" style="width: 100%">
                    <el-option label="合格" value="合格" />
                    <el-option label="不合格" value="不合格" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="备注">
              <el-input v-model="formData.pressureTest.remark" type="textarea" :rows="2" />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="安全阀校验" name="valve">
          <el-form :model="formData.safetyValve" label-width="140px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="整定压力">
                  <el-input v-model="formData.safetyValve.settingPressure" placeholder="如: 1.65MPa" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="密封压力">
                  <el-input v-model="formData.safetyValve.sealingPressure" placeholder="如: 1.49MPa" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="阀座泄漏">
                  <el-input v-model="formData.safetyValve.seatLeakage" placeholder="如: 无" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="校验结果">
                  <el-select v-model="formData.safetyValve.result" style="width: 100%">
                    <el-option label="合格" value="合格" />
                    <el-option label="不合格" value="不合格" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="校验日期">
                  <el-date-picker v-model="formData.safetyValve.calibrationDate" type="date" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="下次校验日期">
                  <el-date-picker v-model="formData.safetyValve.nextCalibrationDate" type="date" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="其他检验" name="other">
          <el-form label-width="140px">
            <el-form-item label="外观检查">
              <el-input v-model="formData.appearanceInspection" type="textarea" :rows="2" />
            </el-form-item>
            <el-form-item label="壁厚测量">
              <el-input v-model="formData.thicknessMeasurement" type="textarea" :rows="2" />
            </el-form-item>
            <el-form-item label="无损检测">
              <el-input v-model="formData.ndtInspection" type="textarea" :rows="2" />
            </el-form-item>
            <el-form-item label="水质化验">
              <el-input v-model="formData.waterQuality" type="textarea" :rows="2" />
            </el-form-item>
            <el-form-item label="安全附件">
              <el-input v-model="formData.safetyAccessories" type="textarea" :rows="2" />
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="检验结论" name="conclusion">
          <el-form label-width="120px">
            <el-form-item label="检验结论" prop="conclusion">
              <el-select v-model="formData.conclusion" style="width: 300px">
                <el-option label="合格" value="合格" />
                <el-option label="有条件合格" value="有条件合格" />
                <el-option label="不合格" value="不合格" />
              </el-select>
            </el-form-item>
            <el-form-item label="备注">
              <el-input v-model="formData.remark" type="textarea" :rows="4" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="检验记录详情" width="1000px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="记录编号">{{ detailData.inspectionNo }}</el-descriptions-item>
        <el-descriptions-item label="排期编号">{{ detailData.scheduleNo }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ detailData.equipmentName }}</el-descriptions-item>
        <el-descriptions-item label="使用单位">{{ detailData.useUnit }}</el-descriptions-item>
        <el-descriptions-item label="检验类型">
          <el-tag type="info">{{ detailData.inspectionType }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="检验日期">{{ detailData.inspectionDate }}</el-descriptions-item>
        <el-descriptions-item label="检验员">{{ detailData.inspector }}</el-descriptions-item>
        <el-descriptions-item label="协助">{{ detailData.assistant }}</el-descriptions-item>
        <el-descriptions-item label="检验结论">
          <el-tag :type="getConclusionType(detailData.conclusion)">{{ detailData.conclusion }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <el-divider>水压试验</el-divider>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="试验压力">{{ detailData.pressureTest?.testPressure }}</el-descriptions-item>
        <el-descriptions-item label="保压时间">{{ detailData.pressureTest?.testDuration }}</el-descriptions-item>
        <el-descriptions-item label="压力降">{{ detailData.pressureTest?.pressureDrop }}</el-descriptions-item>
        <el-descriptions-item label="试验结果">
          <el-tag :type="detailData.pressureTest?.result === '合格' ? 'success' : 'danger'">{{ detailData.pressureTest?.result }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detailData.pressureTest?.remark }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>安全阀校验</el-divider>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="整定压力">{{ detailData.safetyValve?.settingPressure }}</el-descriptions-item>
        <el-descriptions-item label="密封压力">{{ detailData.safetyValve?.sealingPressure }}</el-descriptions-item>
        <el-descriptions-item label="阀座泄漏">{{ detailData.safetyValve?.seatLeakage }}</el-descriptions-item>
        <el-descriptions-item label="校验结果">
          <el-tag :type="detailData.safetyValve?.result === '合格' ? 'success' : 'danger'">{{ detailData.safetyValve?.result }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="校验日期">{{ detailData.safetyValve?.calibrationDate }}</el-descriptions-item>
        <el-descriptions-item label="下次校验日期">{{ detailData.safetyValve?.nextCalibrationDate }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>其他检验</el-divider>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="外观检查">{{ detailData.appearanceInspection }}</el-descriptions-item>
        <el-descriptions-item label="壁厚测量">{{ detailData.thicknessMeasurement }}</el-descriptions-item>
        <el-descriptions-item label="无损检测">{{ detailData.ndtInspection }}</el-descriptions-item>
        <el-descriptions-item label="水质化验">{{ detailData.waterQuality }}</el-descriptions-item>
        <el-descriptions-item label="安全附件">{{ detailData.safetyAccessories }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ detailData.remark }}</el-descriptions-item>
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
const { inspectionList, scheduleList } = store

const filters = reactive({
  keyword: '',
  conclusion: '',
  inspector: '',
  dateRange: []
})

const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增检验记录')
const formRef = ref(null)
const activeTab = ref('basic')

const pendingSchedules = computed(() => 
  scheduleList.filter(s => s.status === '待检验')
)

const formData = reactive({
  scheduleId: '',
  scheduleNo: '',
  equipmentId: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  inspectionType: '',
  inspectionDate: '',
  inspector: '',
  assistant: '',
  pressureTest: {
    testPressure: '',
    testDuration: '',
    pressureDrop: '',
    result: '',
    remark: ''
  },
  safetyValve: {
    settingPressure: '',
    sealingPressure: '',
    seatLeakage: '',
    result: '',
    calibrationDate: '',
    nextCalibrationDate: ''
  },
  appearanceInspection: '',
  thicknessMeasurement: '',
  ndtInspection: '',
  waterQuality: '',
  safetyAccessories: '',
  conclusion: '',
  remark: ''
})

const detailData = reactive({
  inspectionNo: '',
  scheduleNo: '',
  equipmentNo: '',
  equipmentName: '',
  useUnit: '',
  inspectionType: '',
  inspectionDate: '',
  inspector: '',
  assistant: '',
  pressureTest: null,
  safetyValve: null,
  appearanceInspection: '',
  thicknessMeasurement: '',
  ndtInspection: '',
  waterQuality: '',
  safetyAccessories: '',
  conclusion: '',
  remark: ''
})

const formRules = {
  scheduleId: [{ required: true, message: '请选择关联排期', trigger: 'change' }],
  inspectionDate: [{ required: true, message: '请选择检验日期', trigger: 'change' }],
  inspector: [{ required: true, message: '请输入检验员', trigger: 'blur' }],
  conclusion: [{ required: true, message: '请选择检验结论', trigger: 'change' }]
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
  return inspectionList.filter(item => {
    const matchKeyword = !filters.keyword || 
      item.inspectionNo.includes(filters.keyword) ||
      item.useUnit.includes(filters.keyword) ||
      item.equipmentNo.includes(filters.keyword)
    const matchConclusion = !filters.conclusion || item.conclusion === filters.conclusion
    const matchInspector = !filters.inspector || 
      item.inspector === filters.inspector
    let matchDate = true
    if (filters.dateRange && filters.dateRange.length === 2) {
      const date = dayjs(item.inspectionDate)
      matchDate = date.isAfter(filters.dateRange[0]) && date.isBefore(filters.dateRange[1])
    }
    return matchKeyword && matchConclusion && matchInspector && matchDate
  })
})

onMounted(() => {
  if (route.query.scheduleId) {
    const s = scheduleList.find(s => s.id === route.query.scheduleId)
    if (s) {
      handleAdd()
      formData.scheduleId = s.id
      handleScheduleChange(s.id)
    }
  }
})

const handleSearch = () => {}
const handleReset = () => {
  filters.keyword = ''
  filters.conclusion = ''
  filters.inspector = ''
  filters.dateRange = []
}

const handleScheduleChange = (val) => {
  const s = scheduleList.find(s => s.id === val)
  if (s) {
    formData.scheduleNo = s.scheduleNo
    formData.equipmentId = s.equipmentId
    formData.equipmentNo = s.equipmentNo
    formData.equipmentName = s.equipmentName
    formData.useUnit = s.useUnit
    formData.inspectionType = s.inspectionType
    formData.inspectionDate = s.inspectionDate
    formData.inspector = s.inspector
    formData.assistant = s.assistant
  }
}

const resetForm = () => {
  formData.scheduleId = ''
  formData.scheduleNo = ''
  formData.equipmentId = ''
  formData.equipmentNo = ''
  formData.equipmentName = ''
  formData.useUnit = ''
  formData.inspectionType = ''
  formData.inspectionDate = ''
  formData.inspector = ''
  formData.assistant = ''
  formData.pressureTest = {
    testPressure: '',
    testDuration: '',
    pressureDrop: '',
    result: '',
    remark: ''
  }
  formData.safetyValve = {
    settingPressure: '',
    sealingPressure: '',
    seatLeakage: '',
    result: '',
    calibrationDate: '',
    nextCalibrationDate: ''
  }
  formData.appearanceInspection = ''
  formData.thicknessMeasurement = ''
  formData.ndtInspection = ''
  formData.waterQuality = ''
  formData.safetyAccessories = ''
  formData.conclusion = ''
  formData.remark = ''
  activeTab.value = 'basic'
  formRef.value?.resetFields()
}

const handleAdd = () => {
  dialogTitle.value = '新增检验记录'
  resetForm()
  dialogVisible.value = true
}

const handleView = (row) => {
  Object.assign(detailData, row)
  detailVisible.value = true
}

const handleCertificate = (row) => {
  router.push({ path: '/certificate', query: { inspectionId: row.id } })
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  store.addInspection(formData)
  if (formData.scheduleId) {
    store.updateSchedule(formData.scheduleId, { status: '已完成' })
  }
  ElMessage.success('检验记录保存成功')
  dialogVisible.value = false
}
</script>
