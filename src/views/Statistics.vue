<template>
  <div class="statistics-page">
    <el-row :gutter="20">
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <el-icon><Box /></el-icon>
          </div>
          <div class="stat-content">
            <div class="label">设备总数</div>
            <div class="value">{{ statisticsData.totalEquipment }}</div>
            <div class="trend up">↑ 12% 较上年</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <el-icon><DocumentAdd /></el-icon>
          </div>
          <div class="stat-content">
            <div class="label">本年报检</div>
            <div class="value">{{ statisticsData.thisYearApplications }}</div>
            <div class="trend up">↑ 8% 较上年</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <el-icon><DocumentChecked /></el-icon>
          </div>
          <div class="stat-content">
            <div class="label">本年检验</div>
            <div class="value">{{ statisticsData.thisYearInspections }}</div>
            <div class="trend up">↑ 5% 较上年</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
            <el-icon><Medal /></el-icon>
          </div>
          <div class="stat-content">
            <div class="label">签发证书</div>
            <div class="value">{{ statisticsData.issuedCertificates }}</div>
            <div class="trend up">↑ 10% 较上年</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="8">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-content">
            <div class="label">超期未检</div>
            <div class="value">{{ statisticsData.overdueEquipment }}</div>
            <div class="trend down">↓ 5% 较上月</div>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #30cfd0 0%, #330867 100%);">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="label">待受理报检</div>
            <div class="value">{{ statisticsData.pendingApplications }}</div>
            <div class="trend up">↑ 3 较昨日</div>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);">
            <el-icon><Promotion /></el-icon>
          </div>
          <div class="stat-content">
            <div class="label">整改中缺陷</div>
            <div class="value">{{ statisticsData.rectificationDefects }}</div>
            <div class="trend down">↓ 2 较昨日</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="16">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">年度业务趋势</div>
            <el-radio-group v-model="chartType" size="small">
              <el-radio-button value="bar">柱状图</el-radio-button>
              <el-radio-button value="line">折线图</el-radio-button>
            </el-radio-group>
          </div>
          <div ref="trendChart" style="width: 100%; height: 400px;"></div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">设备类型分布</div>
          </div>
          <div ref="typeChart" style="width: 100%; height: 400px;"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="8">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">检验结果统计</div>
          </div>
          <div ref="resultChart" style="width: 100%; height: 300px;"></div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">缺陷等级分布</div>
          </div>
          <div ref="defectChart" style="width: 100%; height: 300px;"></div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">超期未检设备</div>
            <el-button type="danger" size="small" @click="handleRemindAll">批量催办</el-button>
          </div>
          <el-table :data="overdueList" size="small">
            <el-table-column prop="equipmentNo" label="设备编号" width="120" />
            <el-table-column prop="name" label="设备名称" width="100" />
            <el-table-column prop="useUnit" label="使用单位" show-overflow-tooltip />
            <el-table-column prop="nextInspectionDate" label="应检日期" width="110" />
            <el-table-column label="操作" width="80">
              <template #default="{ row }">
                <el-button type="danger" size="small" link @click="handleRemind(row)">催办</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="24">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">年度数据汇总</div>
            <div class="header-actions">
              <el-button type="primary" @click="handleExport">
                <el-icon><Download /></el-icon>导出报表
              </el-button>
            </div>
          </div>
          <el-table :data="summaryData" border>
            <el-table-column prop="item" label="统计项目" width="200" />
            <el-table-column prop="count" label="数量" width="120" />
            <el-table-column prop="rate" label="占比" width="120" />
            <el-table-column prop="lastYear" label="上年同期" width="120" />
            <el-table-column prop="change" label="同比" width="120">
              <template #default="{ row }">
                <span :class="row.change.startsWith('+') ? 'text-green-600' : 'text-red-600'">
                  {{ row.change }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" />
          </el-table>
        </div>
      </el-col>
    </el-row>

    <el-dialog v-model="remindVisible" title="催办通知" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="设备编号">{{ remindData.equipmentNo }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ remindData.name }}</el-descriptions-item>
        <el-descriptions-item label="使用单位">{{ remindData.useUnit }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ remindData.contact }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ remindData.phone }}</el-descriptions-item>
        <el-descriptions-item label="应检日期">{{ remindData.nextInspectionDate }}</el-descriptions-item>
        <el-descriptions-item label="超期天数">{{ overdueDays }}天</el-descriptions-item>
      </el-descriptions>
      <el-form label-width="100px" style="margin-top: 20px;">
        <el-form-item label="通知方式">
          <el-checkbox-group v-model="notifyMethods">
            <el-checkbox label="sms">短信</el-checkbox>
            <el-checkbox label="email">邮件</el-checkbox>
            <el-checkbox label="phone">电话</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="通知内容">
          <el-input v-model="notifyContent" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="remindVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRemind">发送通知</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useInspectionStore } from '@/store'
import * as echarts from 'echarts'
import dayjs from 'dayjs'

const store = useInspectionStore()
const { statisticsData, equipmentList } = store

const chartType = ref('bar')
const trendChart = ref(null)
const typeChart = ref(null)
const resultChart = ref(null)
const defectChart = ref(null)

const remindVisible = ref(false)
const remindData = reactive({
  equipmentNo: '',
  name: '',
  useUnit: '',
  contact: '',
  phone: '',
  nextInspectionDate: ''
})
const notifyMethods = ref(['sms'])
const notifyContent = ref('')

const overdueList = computed(() => 
  equipmentList.filter(e => e.status === '已超期' || e.status === '超期预警')
)

const overdueDays = computed(() => {
  if (!remindData.nextInspectionDate) return 0
  return dayjs().diff(remindData.nextInspectionDate, 'day')
})

const summaryData = [
  { item: '设备台账总数', count: '156台', rate: '100%', lastYear: '139台', change: '+12.2%', remark: '含蒸汽锅炉86台、热水锅炉42台等' },
  { item: '本年度报检数', count: '89台', rate: '57.1%', lastYear: '82台', change: '+8.5%', remark: '其中定期检验72台、监督检验17台' },
  { item: '本年度完成检验', count: '78台', rate: '87.6%', lastYear: '74台', change: '+5.4%', remark: '检验完成率87.6%' },
  { item: '检验合格数', count: '65台', rate: '83.3%', lastYear: '62台', change: '+4.8%', remark: '合格率83.3%' },
  { item: '有条件合格', count: '10台', rate: '12.8%', lastYear: '9台', change: '+11.1%', remark: '存在缺陷已整改' },
  { item: '检验不合格', count: '3台', rate: '3.8%', lastYear: '4台', change: '-25.0%', remark: '已下达整改通知书' },
  { item: '发现缺陷数', count: '55处', rate: '-', lastYear: '52处', change: '+5.8%', remark: '其中严重2处、一般18处、轻微35处' },
  { item: '已整改完成', count: '49处', rate: '89.1%', lastYear: '47处', change: '+4.3%', remark: '整改完成率89.1%' },
  { item: '签发证书数', count: '75张', rate: '96.2%', lastYear: '68张', change: '+10.3%', remark: '含合格证书73张、有条件合格2张' },
  { item: '超期未检设备', count: '8台', rate: '5.1%', lastYear: '10台', change: '-20.0%', remark: '已全部下达催办通知' },
]

let trendChartInstance = null
let typeChartInstance = null
let resultChartInstance = null
let defectChartInstance = null

const initCharts = () => {
  trendChartInstance = echarts.init(trendChart.value)
  renderTrendChart()

  typeChartInstance = echarts.init(typeChart.value)
  typeChartInstance.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c}台 ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['60%', '50%'],
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      data: statisticsData.equipmentByType
    }]
  })

  resultChartInstance = echarts.init(resultChart.value)
  resultChartInstance.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c}台 ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: '60%',
      center: ['60%', '50%'],
      data: statisticsData.inspectionByResult.map(d => ({
        ...d,
        itemStyle: {
          color: d.name === '合格' ? '#10b981' : d.name === '有条件合格' ? '#f59e0b' : '#ef4444'
        }
      }))
    }]
  })

  defectChartInstance = echarts.init(defectChart.value)
  defectChartInstance.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c}处 ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: '60%',
      center: ['60%', '50%'],
      data: statisticsData.defectByLevel.map(d => ({
        ...d,
        itemStyle: {
          color: d.name === '严重' ? '#ef4444' : d.name === '一般' ? '#f59e0b' : '#10b981'
        }
      }))
    }]
  })
}

const renderTrendChart = () => {
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['报检数', '检验数', '发证数'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: statisticsData.monthlyData.map(d => d.month) },
    yAxis: { type: 'value' },
    series: [
      { 
        name: '报检数', 
        type: chartType.value, 
        data: statisticsData.monthlyData.map(d => d.applications),
        color: '#f5576c',
        smooth: true,
        barWidth: 20
      },
      { 
        name: '检验数', 
        type: chartType.value, 
        data: statisticsData.monthlyData.map(d => d.inspections),
        color: '#4facfe',
        smooth: true,
        barWidth: 20
      },
      { 
        name: '发证数', 
        type: chartType.value, 
        data: statisticsData.monthlyData.map(d => d.certificates),
        color: '#43e97b',
        smooth: true,
        barWidth: 20
      }
    ]
  }
  trendChartInstance.setOption(option)
}

const handleRemind = (row) => {
  Object.assign(remindData, row)
  notifyContent.value = `贵单位${row.name}（设备编号：${row.equipmentNo}）已超期未检，请尽快安排报检。下次检验日期为${row.nextInspectionDate}。`
  remindVisible.value = true
}

const handleRemindAll = () => {
  if (overdueList.value.length === 0) {
    ElMessage.info('没有超期未检设备')
    return
  }
  ElMessage.success(`已向${overdueList.value.length}家单位发送催办通知`)
}

const confirmRemind = () => {
  if (notifyMethods.value.length === 0) {
    ElMessage.warning('请选择通知方式')
    return
  }
  ElMessage.success('催办通知已发送')
  remindVisible.value = false
}

const handleExport = () => {
  ElMessage.success('年度统计报表已导出')
}

onMounted(() => {
  initCharts()
  
  window.addEventListener('resize', () => {
    trendChartInstance?.resize()
    typeChartInstance?.resize()
    resultChartInstance?.resize()
    defectChartInstance?.resize()
  })
})

watch(chartType, () => {
  renderTrendChart()
})
</script>

<style scoped>
.statistics-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.text-green-600 {
  color: #059669;
}

.text-red-600 {
  color: #dc2626;
}
</style>
