// 全局组件注册
import BaseTable from './BaseTable/index.vue'
import BaseChart from './BaseChart/index.vue'

const components = {
  BaseTable,
  BaseChart
}

export default {
  install(app) {
    Object.keys(components).forEach(key => {
      app.component(key, components[key])
    })
  }
}

export { BaseTable, BaseChart }
