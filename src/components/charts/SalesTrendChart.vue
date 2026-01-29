<template>
  <div class="chart-wrapper">
    <v-chart 
      class="chart" 
      :option="option" 
      :loading="loading"
      @mouseover="handleMouseOver"
      @mouseout="handleMouseOut"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import VChart from 'vue-echarts';
import '../../utils/echarts';

const loading = ref(true);
const option = ref({
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#4caf50',
    borderWidth: 1,
    textStyle: {
      color: '#fff'
    },
    formatter: function(params) {
      let result = `<div style="padding: 5px;"><strong>${params[0].axisValue}</strong><br/>`;
      params.forEach(item => {
        result += `${item.seriesName}: <span style="color: ${item.color}">${item.value}吨</span><br/>`;
      });
      result += '</div>';
      return result;
    }
  },
  legend: {
    data: [],
    bottom: 10
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['1月', '2月', '3月', '4月', '5月', '6月'],
    axisLine: {
      lineStyle: {
        color: '#4caf50'
      }
    }
  },
  yAxis: {
    type: 'value',
    name: '销量(吨)',
    axisLine: {
      lineStyle: {
        color: '#4caf50'
      }
    },
    splitLine: {
      lineStyle: {
        color: '#e0e0e0'
      }
    }
  },
  series: []
});

const fruitColors = {
  '红富士苹果': '#ff6b6b',
  '香蕉': '#ffd93d',
  '脐橙': '#ff9800',
  '巨峰葡萄': '#9c27b0',
  '草莓': '#e91e63',
  '水蜜桃': '#4caf50',
  '西瓜': '#2196f3',
  '芒果': '#ff9800',
  '猕猴桃': '#4caf50',
  '火龙果': '#e91e63'
};

const handleMouseOver = () => {};
const handleMouseOut = () => {};

const fetchData = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/statistics/sales-trend');
    const result = await response.json();
    
    if (result.success && result.data.length > 0) {
      const legendData = result.data.map(item => item.name);
      const series = result.data.map(item => ({
        name: item.name,
        type: 'line',
        smooth: true,
        data: item.data,
        itemStyle: {
          color: fruitColors[item.name] || '#4caf50'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [{
              offset: 0,
              color: fruitColors[item.name] ? hexToRgba(fruitColors[item.name], 0.3) : 'rgba(76, 175, 80, 0.3)'
            }, {
              offset: 1,
              color: fruitColors[item.name] ? hexToRgba(fruitColors[item.name], 0.1) : 'rgba(76, 175, 80, 0.1)'
            }]
          }
        }
      }));
      
      option.value.legend.data = legendData;
      option.value.series = series;
    }
  } catch (error) {
    console.error('获取销售趋势数据失败:', error);
  } finally {
    loading.value = false;
  }
};

const hexToRgba = (hex, alpha) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(76, 175, 80, ${alpha})`;
};

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.chart-wrapper {
  width: 100%;
  height: 100%;
  min-height: 0;
  flex: 1;
  overflow: hidden;
}

.chart {
  width: 100%;
  height: 100%;
  min-height: 0;
}
</style>
