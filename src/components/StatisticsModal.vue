<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>营业收入统计</h2>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>

      <div class="modal-body">
        <div class="statistics-controls">
          <div class="control-group">
            <label>统计类型</label>
            <select v-model="statisticsType" @change="handleTypeChange">
              <option value="day">当日统计</option>
              <option value="month">当月统计</option>
            </select>
          </div>
          <div class="control-group">
            <label>选择日期</label>
            <input
              v-model="selectedDate"
              :type="statisticsType === 'month' ? 'month' : 'date'"
              @change="fetchStatistics"
            />
          </div>
          <button @click="fetchStatistics" class="btn-query">查询</button>
        </div>

        <div v-if="loading" class="loading-state">
          <div class="loading-spinner"></div>
          <p>加载中...</p>
        </div>

        <div v-else-if="statisticsData" class="statistics-result">
          <div v-if="statisticsType === 'day'" class="day-statistics">
            <div class="stat-item">
              <span class="stat-label">订单数量：</span>
              <span class="stat-value">{{ statisticsData.order_count || 0 }} 单</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">营业收入：</span>
              <span class="stat-value amount">¥{{ (statisticsData.total_amount || 0).toFixed(2) }}</span>
            </div>
          </div>
          <div v-else class="month-statistics">
            <div v-if="statisticsData.length === 0" class="no-data">
              <p>该月暂无数据</p>
            </div>
            <div v-else>
              <div class="month-summary">
                <div class="stat-item">
                  <span class="stat-label">总订单数：</span>
                  <span class="stat-value">{{ totalOrders }} 单</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">总收入：</span>
                  <span class="stat-value amount">¥{{ totalAmount.toFixed(2) }}</span>
                </div>
              </div>
              <div class="month-details">
                <h3>每日明细</h3>
                <div class="details-list">
                  <div v-for="item in statisticsData" :key="item.date" class="detail-item">
                    <span class="detail-date">{{ formatDate(item.date) }}</span>
                    <span class="detail-count">{{ item.order_count }} 单</span>
                    <span class="detail-amount">¥{{ parseFloat(item.total_amount || 0).toFixed(2) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button @click="$emit('close')" class="btn-close">关闭</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';

const emit = defineEmits(['close']);

const statisticsType = ref('day');
const selectedDate = ref('');
const statisticsData = ref(null);
const loading = ref(false);

onMounted(() => {
  const now = new Date();
  selectedDate.value = now.toISOString().split('T')[0];
  fetchStatistics();
});

const handleTypeChange = () => {
  const now = new Date();
  if (statisticsType.value === 'month') {
    selectedDate.value = now.toISOString().substring(0, 7);
  } else {
    selectedDate.value = now.toISOString().split('T')[0];
  }
  fetchStatistics();
};

const fetchStatistics = async () => {
  if (!selectedDate.value) return;

  try {
    loading.value = true;
    const params = new URLSearchParams({
      date: selectedDate.value,
      type: statisticsType.value
    });

    const response = await fetch(`/api/orders/statistics?${params.toString()}`);
    const data = await response.json();
    
    if (data.success) {
      statisticsData.value = data.data;
    } else {
      window.$message.error(data.message || '获取统计数据失败');
    }
  } catch (error) {
    console.error('获取统计数据失败:', error);
    window.$message.error('获取统计数据失败');
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit'
  });
};

const totalOrders = computed(() => {
  if (!statisticsData.value || !Array.isArray(statisticsData.value)) return 0;
  return statisticsData.value.reduce((sum, item) => sum + (parseInt(item.order_count) || 0), 0);
});

const totalAmount = computed(() => {
  if (!statisticsData.value || !Array.isArray(statisticsData.value)) return 0;
  return statisticsData.value.reduce((sum, item) => sum + (parseFloat(item.total_amount) || 0), 0);
});
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: modalSlide 0.3s ease-out;
}

@keyframes modalSlide {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h2 {
  margin: 0;
  color: #2c3e50;
  font-size: 20px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 28px;
  color: #999;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #f0f0f0;
  color: #333;
}

.modal-body {
  padding: 20px;
}

.statistics-controls {
  display: flex;
  gap: 15px;
  align-items: flex-end;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.control-group {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.control-group label {
  margin-bottom: 6px;
  color: #555;
  font-size: 14px;
  font-weight: 500;
}

.control-group select,
.control-group input {
  padding: 10px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.control-group select:focus,
.control-group input:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.btn-query {
  padding: 10px 20px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.btn-query:hover {
  background: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4caf50;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.statistics-result {
  margin-top: 20px;
}

.day-statistics {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.stat-label {
  font-size: 16px;
  color: #666;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
}

.stat-value.amount {
  color: #f44336;
  font-size: 24px;
}

.month-statistics {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.month-summary {
  display: flex;
  gap: 20px;
}

.month-summary .stat-item {
  flex: 1;
}

.month-details h3 {
  margin: 20px 0 15px 0;
  color: #2c3e50;
  font-size: 16px;
}

.details-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  background: #f9f9f9;
  border-radius: 6px;
}

.detail-date {
  font-weight: 500;
  color: #2c3e50;
}

.detail-count {
  color: #666;
}

.detail-amount {
  font-weight: 600;
  color: #f44336;
}

.no-data {
  text-align: center;
  padding: 40px;
  color: #999;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  padding: 15px 20px;
  border-top: 1px solid #e0e0e0;
}

.btn-close {
  padding: 10px 20px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-close:hover {
  background: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
}

@media (max-width: 768px) {
  .statistics-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .month-summary {
    flex-direction: column;
  }
}
</style>
