<template>
  <div class="base-table-wrapper">
    <!-- 搜索表单 -->
    <div v-if="showSearch" class="search-form">
      <el-form
        ref="searchFormRef"
        :model="searchForm"
        inline
        @keyup.enter="handleSearch"
      >
        <slot name="search-form" :form="searchForm" />
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 表格操作栏 -->
    <div v-if="$slots['table-operations']" class="table-operations">
      <slot name="table-operations" />
    </div>

    <!-- 数据表格 -->
    <el-table
      v-bind="$attrs"
      v-loading="loading"
      :data="tableData"
      @selection-change="handleSelectionChange"
    >
      <!-- 选择列 -->
      <el-table-column
        v-if="showSelection"
        type="selection"
        width="55"
        align="center"
      />
      
      <!-- 序号列 -->
      <el-table-column
        v-if="showIndex"
        type="index"
        label="序号"
        width="60"
        align="center"
        :index="indexMethod"
      />

      <!-- 动态列 -->
      <template v-for="column in columns" :key="column.prop">
        <el-table-column
          v-bind="column"
          :show-overflow-tooltip="column.showOverflowTooltip !== false"
        >
          <template #default="scope" v-if="column.slotName || column.formatter">
            <slot :name="column.slotName" v-bind="scope">
              {{ column.formatter ? column.formatter(scope.row, column, scope.row[column.prop], scope.$index) : scope.row[column.prop] }}
            </slot>
          </template>
        </el-table-column>
      </template>

      <!-- 操作列 -->
      <el-table-column
        v-if="showOperation"
        label="操作"
        :width="operationWidth"
        fixed="right"
        align="center"
      >
        <template #default="scope">
          <slot name="operation" v-bind="scope" />
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页器 -->
    <div v-if="showPagination" class="pagination-wrapper">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="pageSizes"
        :layout="paginationLayout"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onActivated } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  // 表格列配置
  columns: {
    type: Array,
    default: () => []
  },
  // 数据获取函数
  fetchData: {
    type: Function,
    required: true
  },
  // 是否显示搜索表单
  showSearch: {
    type: Boolean,
    default: true
  },
  // 是否显示选择列
  showSelection: {
    type: Boolean,
    default: false
  },
  // 是否显示序号列
  showIndex: {
    type: Boolean,
    default: true
  },
  // 是否显示操作列
  showOperation: {
    type: Boolean,
    default: true
  },
  // 操作列宽度
  operationWidth: {
    type: [String, Number],
    default: 180
  },
  // 是否显示分页
  showPagination: {
    type: Boolean,
    default: true
  },
  // 分页布局
  paginationLayout: {
    type: String,
    default: 'total, sizes, prev, pager, next, jumper'
  },
  // 每页条数选项
  pageSizes: {
    type: Array,
    default: () => [10, 20, 50, 100]
  },
  // 默认搜索参数
  defaultSearchParams: {
    type: Object,
    default: () => ({})
  },
  // 立即加载
  immediate: {
    type: Boolean,
    default: true
  },
  // 是否缓存表单（从路由读取）
  cacheForm: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['selection-change', 'search', 'reset'])
const route = useRoute()

// 搜索表单
const searchFormRef = ref(null)
// 从 sessionStorage 恢复表单数据（如果 cacheForm 为 true）
const getCachedForm = () => {
  if (props.cacheForm && route.name) {
    const cached = sessionStorage.getItem(`table_form_${route.name}`)
    if (cached) {
      return { ...props.defaultSearchParams, ...JSON.parse(cached) }
    }
  }
  return { ...props.defaultSearchParams }
}
const searchForm = reactive(getCachedForm())

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 分页配置
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 选中的数据
const selectedRows = ref([])

// 序号计算方法
const indexMethod = (index) => {
  return (pagination.page - 1) * pagination.pageSize + index + 1
}

// 获取表格数据
const loadData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await props.fetchData(params)
    tableData.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    console.error('获取数据失败:', error)
    tableData.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadData()
  emit('search', { ...searchForm })
}

// 重置
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = props.defaultSearchParams[key] || undefined
  })
  pagination.page = 1
  loadData()
  emit('reset')
}

// 分页大小变化
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.page = 1
  loadData()
}

// 页码变化
const handlePageChange = (page) => {
  pagination.page = page
  loadData()
}

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
  emit('selection-change', selection)
}

// 刷新数据
const refresh = () => {
  loadData()
}

// 获取选中数据
const getSelection = () => {
  return selectedRows.value
}

// 暴露方法
defineExpose({
  refresh,
  getSelection,
  searchForm,
  pagination
})

// 缓存表单数据
const cacheFormData = () => {
  if (props.cacheForm && route.name) {
    sessionStorage.setItem(`table_form_${route.name}`, JSON.stringify(searchForm))
  }
}

// 监听默认参数变化
watch(() => props.defaultSearchParams, (newVal) => {
  Object.assign(searchForm, newVal)
}, { deep: true })

// 监听表单变化并缓存
watch(searchForm, () => {
  cacheFormData()
}, { deep: true })

// 初始化
onMounted(() => {
  if (props.immediate) {
    loadData()
  }
})

// 页面激活时重新查询（用于 keep-alive）
onActivated(() => {
  // 表单条件不变，但执行查询
  loadData()
})
</script>

<style scoped lang="scss">
.base-table-wrapper {
  background: var(--bg-primary);
  padding: var(--space-lg);
  border-radius: var(--radius-lg);
}

.search-form {
  margin-bottom: var(--space-lg);
  padding-bottom: var(--space-lg);
  border-bottom: 1px solid var(--border-light);
}

.table-operations {
  margin-bottom: var(--space-md);
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--space-lg);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border-light);
}
</style>
