<template>
  <div class="top-bar">
    <div class="top-bar-left">
      <div class="logo">
        <span class="logo-icon">🍎</span>
        <span class="logo-text">水果商城</span>
      </div>
    </div>
    
    <div class="top-bar-right">
      <div class="user-info">
        <span class="welcome-text">欢迎，{{ username }}</span>
        <button @click="handleLogout" class="logout-btn">
          <span class="logout-icon">🚪</span>
          <span>退出登录</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const username = ref('');

onMounted(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  username.value = user.username || '用户';
});

const handleLogout = () => {
  // 直接退出登录，不显示确认弹窗
  localStorage.removeItem('user');
  router.push('/login');
};
</script>

<style scoped>
.top-bar {
  height: 50px;
  background: white;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 15px;
  box-shadow: var(--shadow-sm);
  z-index: 99;
  position: relative;
  flex-shrink: 0;
}

.top-bar::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--primary-color) 0%, var(--secondary-color) 50%, var(--accent-color) 100%);
}

.top-bar-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.top-bar-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.welcome-text {
  color: #666;
  font-size: 12px;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  background: #f44336;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: #d32f2f;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(244, 67, 54, 0.3);
}

.logout-icon {
  font-size: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .top-bar {
    padding: 0 15px;
  }
  
  .logo-text {
    display: none;
  }
  
  .welcome-text {
    display: none;
  }
  
  .logout-btn span:not(.logout-icon) {
    display: none;
  }
  
  .logout-btn {
    padding: 8px 12px;
  }
}
</style>
