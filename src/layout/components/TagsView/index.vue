<template>
  <div class="tags-view">
    <div class="tags-wrapper">
      <el-tag
        v-for="tag in visitedViews"
        :key="tag.path"
        :class="['tag-item', { active: isActive(tag) }]"
        :closable="!isAffix(tag)"
        @click="handleClick(tag)"
        @close="handleClose(tag)"
      >
        {{ tag.title }}
      </el-tag>
    </div>
    
    <el-dropdown trigger="click" @command="handleCommand">
      <div class="tags-menu-btn">
        <el-icon><ArrowDown /></el-icon>
      </div>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="closeOthers">关闭其他</el-dropdown-item>
          <el-dropdown-item command="closeAll">关闭全部</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

const visitedViews = appStore.visitedViews

// 是否当前激活
const isActive = (tag) => {
  return tag.path === route.path
}

// 是否固定标签
const isAffix = (tag) => {
  return tag.meta?.affix
}

// 添加标签
const addTags = () => {
  if (route.meta?.title) {
    appStore.addVisitedView(route)
    appStore.addCachedView(route)
  }
}

// 点击标签
const handleClick = (tag) => {
  router.push(tag.fullPath)
}

// 关闭标签
const handleClose = (tag) => {
  appStore.delVisitedView(tag)
  appStore.delCachedView(tag)
  
  if (isActive(tag)) {
    toLastView()
  }
}

// 跳转到最后一个标签
const toLastView = () => {
  const latestView = visitedViews.slice(-1)[0]
  if (latestView) {
    router.push(latestView.fullPath)
  } else {
    router.push('/')
  }
}

// 处理菜单命令
const handleCommand = (command) => {
  switch (command) {
    case 'closeOthers':
      appStore.delOthersVisitedViews(route)
      break
    case 'closeAll':
      appStore.delAllVisitedViews()
      router.push('/')
      break
  }
}

// 监听路由变化
watch(() => route.path, addTags, { immediate: true })
</script>

<style scoped lang="scss">
.tags-view {
  height: 44px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  padding: 0 16px;
}

.tags-wrapper {
  flex: 1;
  display: flex;
  gap: 8px;
  overflow-x: auto;
  
  &::-webkit-scrollbar {
    height: 0;
  }
}

.tag-item {
  cursor: pointer;
  border: none;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  transition: all 0.3s;
  
  &:hover {
    background: var(--bg-tertiary);
  }
  
  &.active {
    background: var(--primary-color);
    color: #fff;
  }
  
  :deep(.el-tag__close) {
    color: inherit;
    
    &:hover {
      background: rgba(0, 0, 0, 0.2);
    }
  }
}

.tags-menu-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  transition: all 0.3s;
  
  &:hover {
    background: var(--bg-secondary);
    color: var(--primary-color);
  }
}
</style>
