<template>
  <div class="profile-page">
    <Breadcrumb />
    <QuickLinks />
    
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">👤</span>
        个人信息
      </h1>
      <p class="page-description">查看和管理店长个人信息</p>
    </div>
    
    <!-- 身份证样式卡片 -->
    <div class="id-card-container">
      <div class="id-card">
        <!-- 卡片头部 -->
        <div class="card-header">
          <div class="header-left">
            <h2>鲜果时光管理系统</h2>
            <p class="subtitle">店长工作证</p>
          </div>
          <div class="header-right">
            <div class="card-number">编号：{{ profileData.employee_number || 'MGR001' }}</div>
          </div>
        </div>

        <!-- 卡片主体 -->
        <div class="card-body">
          <!-- 左侧：头像 -->
          <div class="photo-section">
            <div class="photo-frame">
              <img 
                v-if="profileData.avatar_url" 
                :src="profileData.avatar_url" 
                alt="头像"
                class="avatar"
                @error="handleImageError"
              />
              <div v-else class="avatar-placeholder">
                <span class="avatar-icon">👤</span>
              </div>
            </div>
            <div class="photo-label">照片</div>
          </div>

          <!-- 右侧：信息 -->
          <div class="info-section">
            <div class="info-row">
              <span class="info-label">姓名</span>
              <span class="info-value">{{ profileData.name || '张店长' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">编号</span>
              <span class="info-value">{{ profileData.employee_number || 'MGR001' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">职级</span>
              <span class="info-value">{{ profileData.position_level || '高级店长' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">有效期</span>
              <span class="info-value">{{ formatDate(profileData.valid_until) || '2025-12-31' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">所属机构</span>
              <span class="info-value">{{ profileData.organization || '鲜果时光水果连锁有限公司' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">服务专线</span>
              <span class="info-value hotline">{{ profileData.service_hotline || '400-888-8888' }}</span>
            </div>
          </div>
        </div>

        <!-- 卡片底部 -->
        <div class="card-footer">
          <div class="footer-left">
            <div class="qr-code-placeholder">
              <div class="qr-grid">
                <div class="qr-cell" v-for="i in 64" :key="i" :class="{ 'filled': Math.random() > 0.5 }"></div>
              </div>
            </div>
            <p class="qr-label">扫码验证</p>
          </div>
          <div class="footer-right">
            <div class="signature-area">
              <div class="signature-line"></div>
              <p class="signature-label">签发单位</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑按钮 -->
    <div class="action-buttons">
      <button @click="handleEdit" class="edit-btn">
        <span>✏️</span>
        编辑信息
      </button>
    </div>

    <!-- 编辑弹窗 -->
    <ProfileModal
      v-if="showModal"
      :profile="profileData"
      @close="showModal = false"
      @save="handleSave"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import ProfileModal from '../components/ProfileModal.vue';
import Breadcrumb from '../components/Breadcrumb.vue';
import QuickLinks from '../components/QuickLinks.vue';

const profileData = ref({
  name: '张店长',
  employee_number: 'MGR001',
  position_level: '高级店长',
  valid_until: '2025-12-31',
  organization: '鲜果时光水果连锁有限公司',
  service_hotline: '400-888-8888',
  avatar_url: ''
});

const showModal = ref(false);

// 格式化日期
const formatDate = (date) => {
  if (!date) return '';
  if (typeof date === 'string') {
    return date.split('T')[0];
  }
  return date;
};

// 获取个人信息
const fetchProfile = async () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.id) {
      const response = await fetch(`/api/profile/${user.id}`);
      const data = await response.json();
      
      if (data.success && data.data) {
        profileData.value = {
          ...profileData.value,
          ...data.data
        };
      }
    }
  } catch (error) {
    console.error('获取个人信息失败:', error);
  }
};

// 编辑信息
const handleEdit = () => {
  showModal.value = true;
};

// 保存信息
const handleSave = () => {
  showModal.value = false;
  fetchProfile();
};

// 图片加载错误处理
const handleImageError = (event) => {
  profileData.value.avatar_url = '';
};

onMounted(() => {
  fetchProfile();
});
</script>

<style scoped>
.profile-page {
  padding: 0;
  background: transparent;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 12px;
  padding: 10px 15px;
  background: linear-gradient(135deg, #e91e63 0%, #c2185b 100%);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  color: white;
  flex-shrink: 0;
}

.page-title {
  display: flex;
  align-items: center;
  justify-content: center;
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
  text-align: center;
  color: rgba(255, 255, 255, 0.9);
  font-size: 12px;
  line-height: 1.4;
}

.id-card-container {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
  padding: 0 20px;
}

.id-card {
  width: 100%;
  max-width: 600px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  position: relative;
  overflow: hidden;
  animation: cardAppear 0.5s ease-out;
}

@keyframes cardAppear {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.id-card::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
  animation: rotate 20s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 25px;
  position: relative;
  z-index: 1;
}

.header-left h2 {
  margin: 0 0 5px 0;
  color: white;
  font-size: 24px;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.subtitle {
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
}

.card-number {
  color: white;
  font-size: 14px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 12px;
  border-radius: 6px;
  backdrop-filter: blur(10px);
}

.card-body {
  display: flex;
  gap: 25px;
  margin-bottom: 25px;
  position: relative;
  z-index: 1;
}

.photo-section {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.photo-frame {
  width: 120px;
  height: 150px;
  background: white;
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  margin-bottom: 8px;
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-icon {
  font-size: 60px;
}

.photo-label {
  color: white;
  font-size: 12px;
  font-weight: 500;
}

.info-section {
  flex: 1;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
}

.info-row {
  display: flex;
  margin-bottom: 15px;
  align-items: center;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  width: 80px;
  color: #666;
  font-size: 14px;
  font-weight: 500;
  flex-shrink: 0;
}

.info-value {
  flex: 1;
  color: #2c3e50;
  font-size: 16px;
  font-weight: 600;
  padding-left: 10px;
  border-left: 2px solid #667eea;
}

.info-value.hotline {
  color: #f44336;
  font-size: 18px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  position: relative;
  z-index: 1;
}

.footer-left {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-code-placeholder {
  width: 80px;
  height: 80px;
  background: white;
  border-radius: 8px;
  padding: 8px;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.qr-grid {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  grid-template-rows: repeat(8, 1fr);
  gap: 1px;
}

.qr-cell {
  background: #f0f0f0;
  border-radius: 1px;
}

.qr-cell.filled {
  background: #2c3e50;
}

.qr-label {
  margin: 0;
  color: white;
  font-size: 11px;
}

.footer-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.signature-area {
  text-align: right;
}

.signature-line {
  width: 120px;
  height: 1px;
  background: white;
  margin-bottom: 5px;
}

.signature-label {
  margin: 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 11px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  margin-top: 30px;
  padding: 0 20px;
}

.edit-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 30px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.edit-btn:hover {
  background: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .id-card {
    padding: 20px;
  }

  .card-body {
    flex-direction: column;
    align-items: center;
  }

  .info-section {
    width: 100%;
  }

  .card-footer {
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }

  .footer-right {
    align-items: center;
  }
}
</style>
