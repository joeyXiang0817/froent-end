<template>
  <div ref="chartRef" :style="chartStyle"></div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  // 图表类型
  type: {
    type: String,
    default: 'line',
    validator: (value) => {
      return ['line', 'bar', 'pie', 'doughnut', 'area', 'radar', 'scatter'].includes(value)
    }
  },
  // 图表数据
  data: {
    type: Object,
    required: true
  },
  // 图表标题
  title: {
    type: String,
    default: ''
  },
  // 图表副标题
  subtitle: {
    type: String,
    default: ''
  },
  // 图表宽度
  width: {
    type: [String, Number],
    default: '100%'
  },
  // 图表高度
  height: {
    type: [String, Number],
    default: '300px'
  },
  // 主题色
  color: {
    type: Array,
    default: () => ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
  },
  // 是否显示图例
  showLegend: {
    type: Boolean,
    default: true
  },
  // 是否显示提示框
  showTooltip: {
    type: Boolean,
    default: true
  },
  // 是否显示工具箱
  showToolbox: {
    type: Boolean,
    default: false
  },
  // 自定义配置
  customOption: {
    type: Object,
    default: () => ({})
  }
})

const chartRef = ref(null)
let chartInstance = null

// 图表样式
const chartStyle = computed(() => ({
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  height: typeof props.height === 'number' ? `${props.height}px` : props.height
}))

// 获取基础配置
const getBaseOption = () => {
  return {
    color: props.color,
    title: {
      text: props.title,
      subtext: props.subtitle,
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 'normal',
        color: 'var(--text-primary)'
      }
    },
    tooltip: props.showTooltip ? {
      trigger: 'axis',
      backgroundColor: 'var(--bg-primary)',
      borderColor: 'var(--border-color)',
      textStyle: {
        color: 'var(--text-primary)'
      }
    } : null,
    legend: props.showLegend ? {
      bottom: 0,
      textStyle: {
        color: 'var(--text-secondary)'
      }
    } : null,
    toolbox: props.showToolbox ? {
      feature: {
        saveAsImage: { title: '保存' },
        dataView: { title: '数据视图' },
        magicType: { type: ['line', 'bar'], title: { line: '折线图', bar: '柱状图' } },
        restore: { title: '还原' }
      }
    } : null,
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '15%',
      containLabel: true
    }
  }
}

// 获取折线图配置
const getLineOption = () => {
  const { labels = [], datasets = [] } = props.data
  return {
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: {
        lineStyle: { color: 'var(--border-color)' }
      },
      axisLabel: {
        color: 'var(--text-secondary)'
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: { color: 'var(--border-color)' }
      },
      axisLabel: {
        color: 'var(--text-secondary)'
      },
      splitLine: {
        lineStyle: { color: 'var(--border-light)' }
      }
    },
    series: datasets.map(item => ({
      name: item.name,
      type: 'line',
      data: item.data,
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: {
        width: 3
      },
      areaStyle: props.type === 'area' ? {
        opacity: 0.3
      } : null
    }))
  }
}

// 获取柱状图配置
const getBarOption = () => {
  const { labels = [], datasets = [] } = props.data
  return {
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: {
        lineStyle: { color: 'var(--border-color)' }
      },
      axisLabel: {
        color: 'var(--text-secondary)'
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: { color: 'var(--border-color)' }
      },
      axisLabel: {
        color: 'var(--text-secondary)'
      },
      splitLine: {
        lineStyle: { color: 'var(--border-light)' }
      }
    },
    series: datasets.map(item => ({
      name: item.name,
      type: 'bar',
      data: item.data,
      barWidth: '40%',
      itemStyle: {
        borderRadius: [4, 4, 0, 0]
      }
    }))
  }
}

// 获取饼图配置
const getPieOption = () => {
  const { data = [] } = props.data
  const isDoughnut = props.type === 'doughnut'
  
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: props.showLegend ? {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: {
        color: 'var(--text-secondary)'
      }
    } : null,
    series: [{
      type: 'pie',
      radius: isDoughnut ? ['40%', '70%'] : '60%',
      center: isDoughnut ? ['40%', '50%'] : ['50%', '50%'],
      data: data.map(item => ({
        name: item.name,
        value: item.value
      })),
      itemStyle: {
        borderRadius: 4,
        borderColor: 'var(--bg-primary)',
        borderWidth: 2
      },
      label: {
        show: !isDoughnut,
        color: 'var(--text-secondary)'
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  }
}

// 获取雷达图配置
const getRadarOption = () => {
  const { indicators = [], data = [] } = props.data
  
  return {
    radar: {
      indicator: indicators.map(item => ({
        name: item.name,
        max: item.max
      })),
      axisName: {
        color: 'var(--text-secondary)'
      },
      splitArea: {
        areaStyle: {
          color: ['var(--bg-secondary)', 'var(--bg-primary)']
        }
      }
    },
    series: [{
      type: 'radar',
      data: data.map(item => ({
        name: item.name,
        value: item.value,
        areaStyle: {
          opacity: 0.3
        }
      }))
    }]
  }
}

// 获取散点图配置
const getScatterOption = () => {
  const { data = [] } = props.data
  
  return {
    xAxis: {
      type: 'value',
      axisLine: {
        lineStyle: { color: 'var(--border-color)' }
      },
      axisLabel: {
        color: 'var(--text-secondary)'
      },
      splitLine: {
        lineStyle: { color: 'var(--border-light)' }
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: { color: 'var(--border-color)' }
      },
      axisLabel: {
        color: 'var(--text-secondary)'
      },
      splitLine: {
        lineStyle: { color: 'var(--border-light)' }
      }
    },
    series: [{
      type: 'scatter',
      data: data,
      symbolSize: 12,
      itemStyle: {
        opacity: 0.8
      }
    }]
  }
}

// 生成图表配置
const generateOption = () => {
  const baseOption = getBaseOption()
  let typeOption = {}
  
  switch (props.type) {
    case 'line':
    case 'area':
      typeOption = getLineOption()
      break
    case 'bar':
      typeOption = getBarOption()
      break
    case 'pie':
    case 'doughnut':
      typeOption = getPieOption()
      break
    case 'radar':
      typeOption = getRadarOption()
      break
    case 'scatter':
      typeOption = getScatterOption()
      break
  }
  
  return { ...baseOption, ...typeOption, ...props.customOption }
}

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  const option = generateOption()
  chartInstance.setOption(option)
}

// 更新图表
const updateChart = () => {
  if (!chartInstance) return
  
  const option = generateOption()
  chartInstance.setOption(option, true)
}

// 监听数据变化
watch(() => props.data, () => {
  updateChart()
}, { deep: true })

// 监听类型变化
watch(() => props.type, () => {
  updateChart()
})

// 窗口大小变化
const handleResize = () => {
  chartInstance?.resize()
}

// 生命周期
onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})

// 暴露方法
defineExpose({
  getInstance: () => chartInstance,
  resize: handleResize,
  update: updateChart
})
</script>
