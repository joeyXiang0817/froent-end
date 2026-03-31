import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import storage from '@/utils/storage'

export const useAppStore = defineStore('app', () => {
  // State
  const sidebarCollapsed = ref(storage.local.get('sidebarCollapsed') || false)
  const theme = ref(storage.local.get('theme') || 'default')
  const language = ref(storage.local.get('language') || 'zh-CN')
  const visitedViews = ref(storage.session.get('visitedViews') || [])
  const cachedViews = ref(storage.session.get('cachedViews') || [])

  // Getters
  const sidebarWidth = computed(() => sidebarCollapsed.value ? '64px' : '240px')

  // Actions
  // 切换侧边栏
  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
    storage.local.set('sidebarCollapsed', sidebarCollapsed.value)
  }

  // 设置侧边栏状态
  const setSidebarCollapsed = (collapsed) => {
    sidebarCollapsed.value = collapsed
    storage.local.set('sidebarCollapsed', collapsed)
  }

  // 设置主题
  const setTheme = (newTheme) => {
    theme.value = newTheme
    storage.local.set('theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  // 初始化主题
  const initTheme = () => {
    document.documentElement.setAttribute('data-theme', theme.value)
  }

  // 设置语言
  const setLanguage = (lang) => {
    language.value = lang
    storage.local.set('language', lang)
  }

  // 添加访问视图
  const addVisitedView = (view) => {
    if (visitedViews.value.some(v => v.path === view.path)) return
    visitedViews.value.push({
      name: view.name,
      path: view.path,
      title: view.meta?.title || '未命名',
      fullPath: view.fullPath
    })
    storage.session.set('visitedViews', visitedViews.value)
  }

  // 删除访问视图
  const delVisitedView = (view) => {
    const index = visitedViews.value.findIndex(v => v.path === view.path)
    if (index > -1) {
      visitedViews.value.splice(index, 1)
      storage.session.set('visitedViews', visitedViews.value)
    }
  }

  // 删除其他访问视图
  const delOthersVisitedViews = (view) => {
    const affixTags = visitedViews.value.filter(v => v.meta?.affix)
    const keptViews = affixTags.concat(view)
    
    // 获取被删除的视图名称，用于清除缓存
    const removedViews = visitedViews.value.filter(v => 
      !v.meta?.affix && v.path !== view.path
    )
    
    visitedViews.value = keptViews
    storage.session.set('visitedViews', visitedViews.value)
    
    // 清除被删除视图的缓存
    removedViews.forEach(v => {
      delCachedView(v)
    })
  }

  // 删除所有访问视图
  const delAllVisitedViews = () => {
    // 获取被删除的视图名称，用于清除缓存
    const removedViews = visitedViews.value.filter(v => !v.meta?.affix)
    
    visitedViews.value = visitedViews.value.filter(v => v.meta?.affix)
    storage.session.set('visitedViews', visitedViews.value)
    
    // 清除被删除视图的缓存
    removedViews.forEach(v => {
      delCachedView(v)
    })
  }

  // 添加缓存视图
  const addCachedView = (view) => {
    if (cachedViews.value.includes(view.name)) return
    if (!view.meta?.noCache) {
      cachedViews.value.push(view.name)
      storage.session.set('cachedViews', cachedViews.value)
    }
  }

  // 删除缓存视图
  const delCachedView = (view) => {
    const index = cachedViews.value.indexOf(view.name)
    if (index > -1) {
      cachedViews.value.splice(index, 1)
      storage.session.set('cachedViews', cachedViews.value)
    }
  }

  return {
    sidebarCollapsed,
    theme,
    language,
    visitedViews,
    cachedViews,
    sidebarWidth,
    toggleSidebar,
    setSidebarCollapsed,
    setTheme,
    initTheme,
    setLanguage,
    addVisitedView,
    delVisitedView,
    delOthersVisitedViews,
    delAllVisitedViews,
    addCachedView,
    delCachedView
  }
})
