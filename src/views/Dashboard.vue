<template>
  <div class="dashboard">
    <h1>欢迎使用鲜果时光管理系统</h1>
    <p class="subtitle">这里是系统主界面</p>
    
    <div class="dashboard-content">
      <div class="welcome-card">
        <h2>系统概览</h2>
        <p>欢迎来到鲜果时光管理系统！</p>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.dashboard h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 28px;
}

.subtitle {
  color: #666;
  margin-bottom: 30px;
  font-size: 16px;
}

.dashboard-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.welcome-card {
  background: #f8f9fa;
  padding: 30px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.welcome-card h2 {
  color: #4caf50;
  margin-bottom: 15px;
  font-size: 20px;
}

.welcome-card p {
  color: #666;
  line-height: 1.6;
}
</style>
