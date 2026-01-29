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
    trigger: 'item',
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#4caf50',
    borderWidth: 1,
    textStyle: {
      color: '#fff'
    },
    formatter: '{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    top: 'middle',
    textStyle: {
      color: '#333'
    }
  },
  series: [
    {
      name: '水果品类',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['60%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: true,
        formatter: '{b}\n{d}%'
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 16,
          fontWeight: 'bold'
        },
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      data: []
    }
  ]
});

const colors = {
  '苹果类': '#ff6b6b',
  '柑橘类': '#ffd93d',
  '浆果类': '#9c27b0',
  '核果类': '#4caf50',
  '瓜类': '#2196f3',
  '其他': '#ff9800'
};

const handleChartClick = (params) => {
  if (params.name) {
    router.push({ path: '/fruits', query: { search: params.name } });
  }
};

const fetchData = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/statistics/category');
    const result = await response.json();
    
    if (result.success) {
      const data = result.data.map(item => ({
        value: item.count,
        name: item.category,
        itemStyle: { color: colors[item.category] || '#999' }
      }));
      
      option.value.series[0].data = data;
    }
  } catch (error) {
    console.error('获取品类数据失败:', error);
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
