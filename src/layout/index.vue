<template>
  <div class="layout-wrapper">
    <!-- 侧边栏 -->
    <Sidebar />
    
    <!-- 主内容区 -->
    <div class="main-container" :style="{ marginLeft: sidebarWidth }">
      <!-- 顶部固定区域 -->
      <div class="fixed-header">
        <!-- 顶部导航 -->
        <Navbar />
        
        <!-- 标签页 -->
        <TagsView />
      </div>
      
      <!-- 页面内容 -->
      <main class="app-main">
        <router-view v-slot="{ Component, route }">
          <transition name="fade" mode="out-in">
            <div :key="route.path" class="route-wrapper">
              <keep-alive :include="cachedViews">
                <component 
                  :is="Component" 
                  v-if="route.meta?.keepAlive"
                />
              </keep-alive>
              <component 
                :is="Component" 
                v-if="!route.meta?.keepAlive"
              />
            </div>
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import Sidebar from './components/Sidebar/index.vue'
import Navbar from './components/Navbar/index.vue'
import TagsView from './components/TagsView/index.vue'

const appStore = useAppStore()

const sidebarWidth = computed(() => appStore.sidebarWidth)
const cachedViews = computed(() => {
  // 只缓存标记了 keepAlive 的页面
  return appStore.cachedViews.filter(name => {
    // 确保只有当前在 visitedViews 中的页面才缓存
    return appStore.visitedViews.some(v => v.name === name)
  })
})
</script>

<style scoped lang="scss">
.layout-wrapper {
  min-height: 100vh;
}

.main-container {
  min-height: 100vh;
  transition: margin-left 0.3s;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 999;
  background-color: var(--bg-primary);
  box-shadow: var(--shadow-sm);
  width: calc(100% - v-bind(sidebarWidth));
  transition: width 0.3s;
}

.app-main {
  padding-top: 108px; /* 顶部导航64px + 标签页44px */
  min-height: calc(100vh - 108px);
  background-color: var(--bg-secondary);
}

.route-wrapper {
  width: 100%;
}
</style>
