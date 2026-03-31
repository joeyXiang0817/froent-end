<template>
  <aside class="sidebar" :style="{ width: sidebarWidth }">
    <div class="logo">
      <el-icon size="32" color="#fff"><OfficeBuilding /></el-icon>
      <span v-if="!sidebarCollapsed" class="logo-text">政务管理平台</span>
    </div>
    
    <el-scrollbar class="menu-scrollbar">
      <el-menu
        :default-active="activeMenu"
        :collapse="sidebarCollapsed"
        :collapse-transition="false"
        router
        background-color="var(--sidebar-bg)"
        text-color="var(--sidebar-text)"
        active-text-color="#fff"
      >
        <SidebarItem
          v-for="route in menuRoutes"
          :key="route.path"
          :item="route"
          :base-path="route.path"
        />
      </el-menu>
    </el-scrollbar>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { OfficeBuilding } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { routes } from '@/router'
import SidebarItem from './SidebarItem.vue'

const route = useRoute()
const appStore = useAppStore()

const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)
const sidebarWidth = computed(() => appStore.sidebarWidth)

// 过滤出菜单路由 - 获取所有有 title 且未隐藏的路由
const menuRoutes = computed(() => {
  return routes.filter(r => 
    r.meta?.title && 
    !r.meta?.hidden && 
    r.path !== '/'
  ).map(r => ({
    ...r,
    path: r.path
  }))
})

// 当前激活的菜单
const activeMenu = computed(() => {
  const { meta, path } = route
  if (meta?.activeMenu) {
    return meta.activeMenu
  }
  return path
})
</script>

<style scoped lang="scss">
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  background-color: var(--sidebar-bg);
  transition: width 0.3s;
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  .logo-text {
    font-size: 18px;
    font-weight: 600;
    color: #fff;
    white-space: nowrap;
  }
}

.menu-scrollbar {
  flex: 1;
  
  :deep(.el-scrollbar__wrap) {
    overflow-x: hidden;
  }
}

:deep(.el-menu) {
  border-right: none;
  
  .el-menu-item,
  .el-sub-menu__title {
    height: 50px;
    line-height: 50px;
    
    &:hover {
      background-color: var(--sidebar-hover) !important;
    }
    
    &.is-active {
      background-color: var(--sidebar-active) !important;
    }
  }
  
  .el-sub-menu {
    .el-menu {
      background-color: rgba(0, 0, 0, 0.2) !important;
    }
  }
}
</style>
