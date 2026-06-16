<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <el-icon><Box /></el-icon>
          </div>
          <div class="stat-content">
            <div class="label">设备总数</div>
            <div class="value">{{ statisticsData.totalEquipment }}</div>
            <div class="trend up">↑ 12% 较上月</div>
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
      <el-col :span="12">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">业务趋势</div>
          </div>
          <div ref="trendChart" style="width: 100%; height: 300px;"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">设备类型分布</div>
          </div>
          <div ref="typeChart" style="width: 100%; height: 300px;"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="8">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">待办提醒</div>
          </div>
          <div class="todo-list">
            <div class="todo-item">
              <el-badge :value="statisticsData.overdueEquipment" type="danger" class="todo-badge">
                <span>超期未检设备</span>
              </el-badge>
              <el-button type="primary" size="small" link @click="goToPage('/equipment')">查看</el-button>
            </div>
            <div class="todo-item">
              <el-badge :value="statisticsData.pendingApplications" type="warning" class="todo-badge">
                <span>待受理报检</span>
              </el-badge>
              <el-button type="primary" size="small" link @click="goToPage('/application')">查看</el-button>
            </div>
            <div class="todo-item">
              <el-badge :value="statisticsData.pendingInspections" type="info" class="todo-badge">
                <span>待检验任务</span>
              </el-badge>
              <el-button type="primary" size="small" link @click="goToPage('/schedule')">查看</el-button>
            </div>
            <div class="todo-item">
              <el-badge :value="statisticsData.rectificationDefects" type="warning" class="todo-badge">
                <span>待复查缺陷</span>
              </el-badge>
              <el-button type="primary" size="small" link @click="goToPage('/defect')">查看</el-button>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">检验结果分布</div>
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
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="24">
        <div class="page-container">
          <div class="page-header">
            <div class="page-title">最近检验排期</div>
            <el-button type="primary" size="small" @click="goToPage('/schedule')">查看全部</el-button>
          </div>
          <el-table :data="upcomingSchedules" stripe>
            <el-table-column prop="scheduleNo" label="排期编号" width="140" />
            <el-table-column prop="equipmentName" label="设备名称" width="120" />
            <el-table-column prop="equipmentNo" label="设备编号" width="140" />
            <el-table-column prop="useUnit" label="使用单位" min-width="200" />
            <el-table-column prop="inspectionDate" label="检验日期" width="120" />
            <el-table-column prop="inspectionTime" label="时间" width="120" />
            <el-table-column prop="inspector" label="检验员" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInspectionStore } from '@/store'
import * as echarts from 'echarts'

const router = useRouter()
const store = useInspectionStore()
const { statisticsData, scheduleList } = store

const trendChart = ref(null)
const typeChart = ref(null)
const resultChart = ref(null)
const defectChart = ref(null)

const upcomingSchedules = scheduleList.slice(0, 5)

const getStatusType = (status) => {
  const types = {
    '待检验': 'warning',
    '已完成': 'success',
    '待分派': 'info'
  }
  return types[status] || 'info'
}

const goToPage = (path) => {
  router.push(path)
}

onMounted(() => {
  const trendChartInstance = echarts.init(trendChart.value)
  trendChartInstance.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['报检数', '检验数', '发证数'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: statisticsData.monthlyData.map(d => d.month) },
    yAxis: { type: 'value' },
    series: [
      { name: '报检数', type: 'line', smooth: true, data: statisticsData.monthlyData.map(d => d.applications), color: '#f5576c' },
      { name: '检验数', type: 'line', smooth: true, data: statisticsData.monthlyData.map(d => d.inspections), color: '#4facfe' },
      { name: '发证数', type: 'line', smooth: true, data: statisticsData.monthlyData.map(d => d.certificates), color: '#43e97b' }
    ]
  })

  const typeChartInstance = echarts.init(typeChart.value)
  typeChartInstance.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      label: { show: false, position: 'center' },
      emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
      labelLine: { show: false },
      data: statisticsData.equipmentByType
    }]
  })

  const resultChartInstance = echarts.init(resultChart.value)
  resultChartInstance.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: '60%',
      data: statisticsData.inspectionByResult,
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
    }]
  })

  const defectChartInstance = echarts.init(defectChart.value)
  defectChartInstance.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: '60%',
      data: statisticsData.defectByLevel.map(d => ({
        ...d,
        itemStyle: {
          color: d.name === '严重' ? '#ef4444' : d.name === '一般' ? '#f59e0b' : '#10b981'
        }
      }))
    }]
  })

  window.addEventListener('resize', () => {
    trendChartInstance.resize()
    typeChartInstance.resize()
    resultChartInstance.resize()
    defectChartInstance.resize()
  })
})
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 8px;
}

.todo-badge {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
