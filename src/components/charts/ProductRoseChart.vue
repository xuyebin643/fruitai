<template>
  <div class="chart-wrapper">
    <v-chart 
      class="chart" 
      :option="option" 
      :loading="loading"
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
    trigger: 'item',
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#4caf50',
    borderWidth: 1,
    textStyle: {
      color: '#fff'
    },
    formatter: function(params) {
      return `<div style="padding: 5px;">
        <strong>${params.name}</strong><br/>
        得分: <span style="color: ${params.color}">${params.value}</span><br/>
        占比: ${params.percent}%
      </div>`;
    }
  },
  legend: {
    bottom: 10,
    left: 'center',
    textStyle: {
      color: '#333'
    }
  },
  series: [
    {
      name: '商品分析',
      type: 'pie',
      radius: [30, 120],
      center: ['50%', '45%'],
      roseType: 'area',
      itemStyle: {
        borderRadius: 8
      },
      label: {
        show: true,
        formatter: '{b}\n{c}分'
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 20,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        },
        label: {
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      data: []
    }
  ]
});

const fetchData = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/statistics/product-analysis');
    const result = await response.json();
    
    if (result.success) {
      const colors = {
        '运输效率': '#4caf50',
        '客户评分': '#2196f3',
        '保鲜度': '#ff9800',
        '销量': '#e91e63'
      };
      
      const data = result.data.map(item => ({
        value: item.value,
        name: item.name,
        itemStyle: { color: colors[item.name] || '#4caf50' }
      }));
      
      option.value.series[0].data = data;
    }
  } catch (error) {
    console.error('获取商品分析数据失败:', error);
  } finally {
    loading.value = false;
  }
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
