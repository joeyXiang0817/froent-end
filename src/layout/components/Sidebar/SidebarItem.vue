<template>
  <div v-if="!item.meta?.hidden" class="menu-item-wrapper">
    <!-- 无子菜单 -->
    <template v-if="!hasChildren">
      <el-menu-item :index="resolvePath(item.path)">
        <el-icon v-if="item.meta?.icon">
          <component :is="item.meta.icon" />
        </el-icon>
        <template #title>
          <span>{{ item.meta?.title }}</span>
        </template>
      </el-menu-item>
    </template>

    <!-- 有子菜单 -->
    <el-sub-menu v-else :index="resolvePath(item.path)">
      <template #title>
        <el-icon v-if="item.meta?.icon">
          <component :is="item.meta.icon" />
        </el-icon>
        <span>{{ item.meta?.title }}</span>
      </template>
      
      <SidebarItem
        v-for="child in item.children"
        :key="child.path"
        :item="child"
        :base-path="item.path"
      />
    </el-sub-menu>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  basePath: {
    type: String,
    default: ''
  }
})

// 是否有子菜单
const hasChildren = computed(() => {
  const children = props.item.children
  if (!children || children.length === 0) return false
  // 过滤掉隐藏的子菜单
  const visibleChildren = children.filter(child => !child.meta?.hidden)
  return visibleChildren.length > 0
})

// 解析路径
const resolvePath = (routePath) => {
  if (routePath.startsWith('/')) {
    return routePath
  }
  // 如果 basePath 是 /，直接返回 /routePath
  if (props.basePath === '/') {
    return `/${routePath}`.replace(/\/+/g, '/')
  }
  return `${props.basePath}/${routePath}`.replace(/\/+/g, '/')
}
</script>
