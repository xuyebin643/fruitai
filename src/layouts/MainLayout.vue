<template>
  <div class="main-layout">
    <!-- 左侧导航栏 -->
    <Sidebar />
    
    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部栏 -->
      <TopBar />
      
      <!-- 内容区域 -->
      <div class="content-area">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import Sidebar from '../components/Sidebar.vue';
import TopBar from '../components/TopBar.vue';
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 600px;
  max-height: 600px;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  overflow: hidden;
}

.content-area {
  flex: 1;
  padding: 15px;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--bg-secondary);
  position: relative;
  min-height: 0;
}
</style>
