<template>
  <div class="statistics-page">
    <Breadcrumb />
    <QuickLinks />
    
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">📊</span>
        大数据统计
      </h1>
      <p class="page-description">实时数据统计，关联水果、订单、供应商等数据源</p>
    </div>
    
    <div class="charts-grid">
      <!-- 左上角：1-6月水果销售趋势曲线图 -->
      <div class="chart-container">
        <div class="chart-header">
          <h3>1-6月水果销售趋势</h3>
        </div>
        <SalesTrendChart />
      </div>
      
      <!-- 右上角：各个不同的水果库存量柱状图 -->
      <div class="chart-container">
        <div class="chart-header">
          <h3>水果库存量统计</h3>
        </div>
        <InventoryBarChart />
      </div>
      
      <!-- 左下角：不同水果品类占比环状图 -->
      <div class="chart-container">
        <div class="chart-header">
          <h3>水果品类占比</h3>
        </div>
        <CategoryPieChart />
      </div>
      
      <!-- 右下角：水果商品分析玫瑰图 -->
      <div class="chart-container">
        <div class="chart-header">
          <h3>水果商品分析</h3>
        </div>
        <ProductRoseChart />
      </div>
    </div>
  </div>
</template>

<script setup>
import SalesTrendChart from '../components/charts/SalesTrendChart.vue';
import InventoryBarChart from '../components/charts/InventoryBarChart.vue';
import CategoryPieChart from '../components/charts/CategoryPieChart.vue';
import ProductRoseChart from '../components/charts/ProductRoseChart.vue';
import Breadcrumb from '../components/Breadcrumb.vue';
import QuickLinks from '../components/QuickLinks.vue';
</script>

<style scoped>
.statistics-page {
  padding: 0;
  background: transparent;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.page-header {
  margin-bottom: 12px;
  padding: 10px 15px;
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  color: white;
  flex-shrink: 0;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 20px;
  font-weight: 700;
  color: white;
}

.title-icon {
  font-size: 24px;
}

.page-description {
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
  font-size: 12px;
  line-height: 1.4;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 15px;
  padding: 0 20px;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.chart-container {
  background: white;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  padding: 10px;
  display: flex;
  flex-direction: column;
  transition: var(--transition);
  border: 1px solid var(--border-color);
  overflow: hidden;
  min-height: 0;
}

.chart-container:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.chart-header {
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 2px solid #4caf50;
  flex-shrink: 0;
}

.chart-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 14px;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .charts-grid {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
    height: auto;
    max-height: none;
  }
  
  .chart-container {
    min-height: 300px;
  }
}
</style>
