import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import pinia from './stores'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 样式
import './styles/index.scss'

// Element Plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'

// Vue ECharts
import VueECharts from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart, RadarChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  ToolboxComponent,
  DataZoomComponent
} from 'echarts/components'

// 注册 ECharts 组件
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  RadarChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  ToolboxComponent,
  DataZoomComponent
])

// 全局组件
import GlobalComponents from './components'

// Mock 数据（开发环境）
if (import.meta.env.DEV) {
  import('./mock')
}

const app = createApp(App)

// 注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 注册 Vue ECharts
app.component('v-chart', VueECharts)

app.use(ElementPlus, { locale: zhCn })
app.use(pinia)
app.use(router)
app.use(GlobalComponents)

// 初始化主题
import { useAppStore } from './stores/app'
const appStore = useAppStore()
appStore.initTheme()

app.mount('#app')
