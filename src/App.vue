<template>
  <el-container class="app-container">
    <el-aside width="240px" class="sidebar">
      <div class="logo">
        <el-icon size="32"><Tools /></el-icon>
        <span>锅炉检验管理系统</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu"
        @select="handleMenuSelect"
        background-color="#1f2937"
        text-color="#9ca3af"
        active-text-color="#60a5fa"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <span>工作台</span>
        </el-menu-item>
        <el-menu-item index="/equipment">
          <el-icon><Box /></el-icon>
          <span>设备台账</span>
        </el-menu-item>
        <el-menu-item index="/application">
          <el-icon><DocumentAdd /></el-icon>
          <span>报检受理</span>
        </el-menu-item>
        <el-menu-item index="/schedule">
          <el-icon><Calendar /></el-icon>
          <span>检验排期</span>
        </el-menu-item>
        <el-menu-item index="/inspection">
          <el-icon><DocumentChecked /></el-icon>
          <span>检验记录</span>
        </el-menu-item>
        <el-menu-item index="/defect">
          <el-icon><Warning /></el-icon>
          <span>缺陷处理</span>
        </el-menu-item>
        <el-menu-item index="/certificate">
          <el-icon><Medal /></el-icon>
          <span>证书签发</span>
        </el-menu-item>
        <el-menu-item index="/statistics">
          <el-icon><PieChart /></el-icon>
          <span>年度统计</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-badge :value="3" class="notification-badge">
            <el-button circle size="small">
              <el-icon><Bell /></el-icon>
            </el-button>
          </el-badge>
          <el-dropdown>
            <span class="user-info">
              <el-avatar :size="32" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
              <span class="username">管理员</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>个人中心</el-dropdown-item>
                <el-dropdown-item divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => route.path)

const menuTitles = {
  '/dashboard': '工作台',
  '/equipment': '设备台账',
  '/application': '报检受理',
  '/schedule': '检验排期',
  '/inspection': '检验记录',
  '/defect': '缺陷处理',
  '/certificate': '证书签发',
  '/statistics': '年度统计'
}

const currentTitle = computed(() => menuTitles[route.path] || '')

const handleMenuSelect = (index) => {
  router.push(index)
}
</script>

<style scoped>
.app-container {
  height: 100vh;
}

.sidebar {
  background: #1f2937;
  display: flex;
  flex-direction: column;
}

.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  border-bottom: 1px solid #374151;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
}

.header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.username {
  font-size: 14px;
  color: #374151;
}

.main-content {
  background: #f3f4f6;
  padding: 20px;
  overflow: auto;
}
</style>
