import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockEquipment, mockApplications, mockSchedules, mockInspections, mockDefects, mockCertificates, mockStatistics } from '@/mock/data'

export const useInspectionStore = defineStore('inspection', () => {
  const equipmentList = ref([...mockEquipment])
  const applicationList = ref([...mockApplications])
  const scheduleList = ref([...mockSchedules])
  const inspectionList = ref([...mockInspections])
  const defectList = ref([...mockDefects])
  const certificateList = ref([...mockCertificates])
  const statisticsData = ref({ ...mockStatistics })

  const equipmentCount = computed(() => equipmentList.value.length)
  const pendingApplications = computed(() => 
    applicationList.value.filter(a => a.status === '待受理').length
  )
  const pendingInspections = computed(() => 
    scheduleList.value.filter(s => s.status === '待检验').length
  )
  const issuedCertificates = computed(() => 
    certificateList.value.filter(c => c.status === '已签发').length
  )

  const getEquipmentById = (id) => equipmentList.value.find(e => e.id === id)
  const getApplicationById = (id) => applicationList.value.find(a => a.id === id)
  const getScheduleById = (id) => scheduleList.value.find(s => s.id === id)
  const getInspectionById = (id) => inspectionList.value.find(i => i.id === id)
  const getDefectById = (id) => defectList.value.find(d => d.id === id)
  const getCertificateById = (id) => certificateList.value.find(c => c.id === id)

  const addEquipment = (data) => {
    const id = 'EQ' + String(equipmentList.value.length + 1).padStart(4, '0')
    equipmentList.value.unshift({ ...data, id })
  }

  const updateEquipment = (id, data) => {
    const index = equipmentList.value.findIndex(e => e.id === id)
    if (index !== -1) {
      equipmentList.value[index] = { ...equipmentList.value[index], ...data }
    }
  }

  const deleteEquipment = (id) => {
    const index = equipmentList.value.findIndex(e => e.id === id)
    if (index !== -1) {
      equipmentList.value.splice(index, 1)
    }
  }

  const addApplication = (data) => {
    const id = 'AP' + String(applicationList.value.length + 1).padStart(4, '0')
    applicationList.value.unshift({ ...data, id, status: '待受理' })
  }

  const updateApplication = (id, data) => {
    const index = applicationList.value.findIndex(a => a.id === id)
    if (index !== -1) {
      applicationList.value[index] = { ...applicationList.value[index], ...data }
    }
  }

  const addSchedule = (data) => {
    const id = 'SC' + String(scheduleList.value.length + 1).padStart(4, '0')
    scheduleList.value.unshift({ ...data, id, status: '待检验' })
  }

  const updateSchedule = (id, data) => {
    const index = scheduleList.value.findIndex(s => s.id === id)
    if (index !== -1) {
      scheduleList.value[index] = { ...scheduleList.value[index], ...data }
    }
  }

  const addInspection = (data) => {
    const id = 'IN' + String(inspectionList.value.length + 1).padStart(4, '0')
    inspectionList.value.unshift({ ...data, id })
  }

  const updateInspection = (id, data) => {
    const index = inspectionList.value.findIndex(i => i.id === id)
    if (index !== -1) {
      inspectionList.value[index] = { ...inspectionList.value[index], ...data }
    }
  }

  const addDefect = (data) => {
    const id = 'DF' + String(defectList.value.length + 1).padStart(4, '0')
    defectList.value.unshift({ ...data, id, status: '待整改' })
  }

  const updateDefect = (id, data) => {
    const index = defectList.value.findIndex(d => d.id === id)
    if (index !== -1) {
      defectList.value[index] = { ...defectList.value[index], ...data }
    }
  }

  const addCertificate = (data) => {
    const id = 'CE' + String(certificateList.value.length + 1).padStart(4, '0')
    certificateList.value.unshift({ ...data, id, status: '待签发' })
  }

  const updateCertificate = (id, data) => {
    const index = certificateList.value.findIndex(c => c.id === id)
    if (index !== -1) {
      certificateList.value[index] = { ...certificateList.value[index], ...data }
    }
  }

  return {
    equipmentList,
    applicationList,
    scheduleList,
    inspectionList,
    defectList,
    certificateList,
    statisticsData,
    equipmentCount,
    pendingApplications,
    pendingInspections,
    issuedCertificates,
    getEquipmentById,
    getApplicationById,
    getScheduleById,
    getInspectionById,
    getDefectById,
    getCertificateById,
    addEquipment,
    updateEquipment,
    deleteEquipment,
    addApplication,
    updateApplication,
    addSchedule,
    updateSchedule,
    addInspection,
    updateInspection,
    addDefect,
    updateDefect,
    addCertificate,
    updateCertificate
  }
})
