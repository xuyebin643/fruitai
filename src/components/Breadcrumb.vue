<template>
  <div class="breadcrumb">
    <router-link to="/statistics" class="breadcrumb-item">
      <span class="breadcrumb-icon">🏠</span>
      <span>首页</span>
    </router-link>
    <span class="breadcrumb-separator">/</span>
    <span class="breadcrumb-current">{{ currentPage }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const pageNames = {
  '/statistics': '大数据统计',
  '/fruits': '水果信息管理',
  '/suppliers': '供应商管理',
  '/orders': '订单管理',
  '/complaints': '投诉处理',
  '/profile': '个人信息'
};

const currentPage = computed(() => {
  return pageNames[route.path] || '页面';
});
</script>

<style scoped>
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  padding: 6px 12px;
  background: white;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  font-size: 13px;
  flex-shrink: 0;
}

.breadcrumb-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  transition: var(--transition);
}

.breadcrumb-item:hover {
  color: var(--primary-color);
}

.breadcrumb-icon {
  font-size: 16px;
}

.breadcrumb-separator {
  color: var(--text-light);
}

.breadcrumb-current {
  color: var(--text-primary);
  font-weight: 600;
}
</style>
