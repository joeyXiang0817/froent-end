<template>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item
      v-for="(item, index) in breadcrumbs"
      :key="item.path"
    >
      <span
        v-if="index === breadcrumbs.length - 1"
        class="no-redirect"
      >
        {{ item.meta?.title }}
      </span>
      <a v-else @click.prevent="handleLink(item)">
        {{ item.meta?.title }}
      </a>
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const breadcrumbs = ref([])

// 获取面包屑
const getBreadcrumbs = () => {
  const matched = route.matched.filter(item => item.meta?.title)
  breadcrumbs.value = matched
}

// 处理链接点击
const handleLink = (item) => {
  router.push(item.path)
}

// 监听路由变化
watch(() => route.path, getBreadcrumbs, { immediate: true })
</script>

<style scoped lang="scss">
.el-breadcrumb {
  font-size: 14px;
  
  :deep(.el-breadcrumb__item) {
    .el-breadcrumb__inner {
      color: var(--text-secondary);
      
      &.is-link {
        color: var(--text-primary);
        font-weight: 500;
        
        &:hover {
          color: var(--primary-color);
        }
      }
    }
    
    &:last-child {
      .el-breadcrumb__inner {
        color: var(--text-tertiary);
      }
    }
  }
}

.no-redirect {
  color: var(--text-tertiary);
  cursor: default;
}
</style>
