<template>
  <div class="quick-links">
    <h3 class="links-title">快速导航</h3>
    <div class="links-grid">
      <router-link 
        v-for="link in links" 
        :key="link.path"
        :to="link.path"
        class="quick-link-card"
      >
        <span class="link-icon">{{ link.icon }}</span>
        <span class="link-text">{{ link.name }}</span>
        <span class="link-arrow">→</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const allLinks = [
  { name: '大数据统计', path: '/statistics', icon: '📊' },
  { name: '水果信息管理', path: '/fruits', icon: '🍎' },
  { name: '供应商管理', path: '/suppliers', icon: '🚚' },
  { name: '订单管理', path: '/orders', icon: '📦' },
  { name: '投诉处理', path: '/complaints', icon: '📝' },
  { name: '个人信息', path: '/profile', icon: '👤' }
];

const links = computed(() => {
  return allLinks.filter(link => link.path !== route.path);
});
</script>

<style scoped>
.quick-links {
  margin-bottom: 12px;
  flex-shrink: 0;
}

.links-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 10px;
  padding-left: 5px;
}

.links-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}

.quick-link-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: white;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
  text-decoration: none;
  color: var(--text-primary);
  border: 2px solid transparent;
}

.quick-link-card:hover {
  border-color: var(--primary-color);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.link-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.link-text {
  flex: 1;
  font-size: 12px;
  font-weight: 500;
}

.link-arrow {
  color: var(--text-light);
  font-size: 18px;
  transition: var(--transition);
}

.quick-link-card:hover .link-arrow {
  color: var(--primary-color);
  transform: translateX(3px);
}

@media (max-width: 768px) {
  .links-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
