<template>
  <div class="chart-wrapper">
    <v-chart 
      class="chart" 
      :option="option" 
      :loading="loading"
      @click="handleChartClick"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import VChart from 'vue-echarts';
import '../../utils/echarts';

const router = useRouter();

const loading = ref(true);
const option = ref({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    },
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#4caf50',
    borderWidth: 1,
    textStyle: {
      color: '#fff'
    },
    formatter: function(params) {
      return `<div style="padding: 5px;">
        <strong>${params[0].name}</strong><br/>
        库存量: <span style="color: ${params[0].color}">${params[0].value}箱</span><br/>
        <small style="color: #ccc;">点击查看详情</small>
      </div>`;
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '10%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [],
    axisLabel: {
      rotate: 45
    },
    axisLine: {
      lineStyle: {
        color: '#4caf50'
      }
    }
  },
  yAxis: {
    type: 'value',
    name: '库存量(箱)',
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
  series: [
    {
      name: '库存量',
      type: 'bar',
      data: [],
      itemStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: '#4caf50' },
            { offset: 1, color: '#81c784' }
          ]
        },
        borderRadius: [5, 5, 0, 0]
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(76, 175, 80, 0.5)'
        }
      }
    }
  ]
});

const handleChartClick = (params) => {
  if (params.name) {
    router.push({ path: '/fruits', query: { search: params.name } });
  }
};

const fetchData = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/statistics/inventory');
    const result = await response.json();
    
    if (result.success) {
      const names = result.data.map(item => item.fruit_name);
      const inventories = result.data.map(item => item.inventory);
      
      option.value.xAxis.data = names;
      option.value.series[0].data = inventories;
      
      // 添加点击事件
      option.value.series[0].data = inventories.map((inv, index) => ({
        value: inv,
        name: names[index]
      }));
    }
  } catch (error) {
    console.error('获取库存数据失败:', error);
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
