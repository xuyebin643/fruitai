<template>
  <div class="login-container">
    <div class="login-box">
      <h1 class="title">鲜果时光管理系统</h1>
      
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="input-group">
          <label for="username">账号</label>
          <input
            id="username"
            v-model="formData.username"
            type="text"
            placeholder="请输入账号"
            required
            class="input-field"
          />
        </div>

        <div class="input-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="formData.password"
            type="password"
            placeholder="请输入密码"
            required
            class="input-field"
          />
        </div>

        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>

      <div class="footer-links">
        <a href="#" @click.prevent="showForgotPassword = true" class="link">忘记密码</a>
        <span class="separator">|</span>
        <a href="#" @click.prevent="showRegister = true" class="link">注册</a>
      </div>
    </div>

    <!-- 忘记密码弹窗 -->
    <div v-if="showForgotPassword" class="modal-overlay" @click="showForgotPassword = false">
      <div class="modal-content" @click.stop>
        <h2>忘记密码</h2>
        <form @submit.prevent="handleForgotPassword">
          <div class="input-group">
            <label>账号</label>
            <input
              v-model="forgotData.username"
              type="text"
              placeholder="请输入账号"
              required
              class="input-field"
            />
          </div>
          <div class="input-group">
            <label>新密码</label>
            <input
              v-model="forgotData.newPassword"
              type="password"
              placeholder="请输入新密码（至少6位）"
              required
              class="input-field"
            />
          </div>
          <div class="modal-buttons">
            <button type="button" @click="showForgotPassword = false" class="btn-cancel">取消</button>
            <button type="submit" class="btn-submit" :disabled="loading">重置密码</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 注册弹窗 -->
    <div v-if="showRegister" class="modal-overlay" @click="showRegister = false">
      <div class="modal-content" @click.stop>
        <h2>注册账号</h2>
        <form @submit.prevent="handleRegister">
          <div class="input-group">
            <label>账号</label>
            <input
              v-model="registerData.username"
              type="text"
              placeholder="请输入账号"
              required
              class="input-field"
            />
          </div>
          <div class="input-group">
            <label>密码</label>
            <input
              v-model="registerData.password"
              type="password"
              placeholder="请输入密码（至少6位）"
              required
              class="input-field"
            />
          </div>
          <div class="modal-buttons">
            <button type="button" @click="showRegister = false" class="btn-cancel">取消</button>
            <button type="submit" class="btn-submit" :disabled="loading">注册</button>
          </div>
        </form>
      </div>
    </div>

    <!-- 消息提示 -->
    <div v-if="message" :class="['message', messageType]">
      {{ message }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const formData = reactive({
  username: '',
  password: ''
});

const forgotData = reactive({
  username: '',
  newPassword: ''
});

const registerData = reactive({
  username: '',
  password: ''
});

const loading = ref(false);
const showForgotPassword = ref(false);
const showRegister = ref(false);
const message = ref('');
const messageType = ref('');

const showMessage = (text, type = 'info') => {
  message.value = text;
  messageType.value = type;
  setTimeout(() => {
    message.value = '';
  }, 3000);
};

const handleLogin = async () => {
  loading.value = true;
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    const data = await response.json();
    
    if (data.success) {
      // 保存用户信息到本地存储
      localStorage.setItem('user', JSON.stringify(data.user));
      showMessage('登录成功！', 'success');
      // 跳转到主页面（大数据统计）
      setTimeout(() => {
        router.push('/statistics');
      }, 500);
    } else {
      showMessage(data.message || '登录失败', 'error');
    }
  } catch (error) {
    showMessage('网络错误，请稍后重试', 'error');
  } finally {
    loading.value = false;
  }
};

const handleForgotPassword = async () => {
  loading.value = true;
  try {
    const response = await fetch('/api/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(forgotData)
    });
    
    const data = await response.json();
    
    if (data.success) {
      showMessage('密码重置成功！', 'success');
      showForgotPassword.value = false;
      forgotData.username = '';
      forgotData.newPassword = '';
    } else {
      showMessage(data.message || '重置失败', 'error');
    }
  } catch (error) {
    showMessage('网络错误，请稍后重试', 'error');
  } finally {
    loading.value = false;
  }
};

const handleRegister = async () => {
  loading.value = true;
  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registerData)
    });
    
    const data = await response.json();
    
    if (data.success) {
      showMessage('注册成功！', 'success');
      showRegister.value = false;
      registerData.username = '';
      registerData.password = '';
    } else {
      showMessage(data.message || '注册失败', 'error');
    }
  } catch (error) {
    showMessage('网络错误，请稍后重试', 'error');
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  background-image: 
    radial-gradient(circle at 20% 50%, rgba(120, 200, 255, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(100, 255, 200, 0.3) 0%, transparent 50%),
    linear-gradient(135deg, #4facfe 0%, #00f2fe 50%, #43e97b 100%);
  background-size: 100% 100%;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><circle cx="200" cy="150" r="80" fill="rgba(255,255,255,0.1)"/><circle cx="800" cy="200" r="60" fill="rgba(255,255,255,0.08)"/><circle cx="1000" cy="600" r="100" fill="rgba(255,255,255,0.1)"/><ellipse cx="400" cy="600" rx="120" ry="80" fill="rgba(255,255,255,0.08)"/></svg>');
  background-size: cover;
  opacity: 0.6;
  animation: float 20s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(5deg); }
}

.login-box {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 1;
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.title {
  text-align: center;
  color: #2c3e50;
  margin-bottom: 30px;
  font-size: 28px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-form {
  margin-bottom: 20px;
}

.input-group {
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
  color: #555;
  font-weight: 500;
  font-size: 14px;
}

.input-field {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.input-field:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.login-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.footer-links {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.link {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s ease;
}

.link:hover {
  color: #764ba2;
  text-decoration: underline;
}

.separator {
  margin: 0 10px;
  color: #ccc;
}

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
  border-radius: 15px;
  padding: 30px;
  width: 90%;
  max-width: 400px;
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

.modal-content h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #2c3e50;
  text-align: center;
}

.modal-buttons {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.btn-cancel,
.btn-submit {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cancel {
  background: #f0f0f0;
  color: #666;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-submit {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 15px 20px;
  border-radius: 10px;
  color: white;
  font-weight: 500;
  z-index: 2000;
  animation: messageSlide 0.3s ease-out;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

@keyframes messageSlide {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.message.success {
  background: #4caf50;
}

.message.error {
  background: #f44336;
}

.message.info {
  background: #2196f3;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-box {
    padding: 30px 20px;
  }

  .title {
    font-size: 24px;
  }

  .input-field {
    font-size: 16px; /* 防止iOS缩放 */
  }

  .message {
    right: 10px;
    left: 10px;
    top: 10px;
  }
}

@media (max-height: 600px) {
  .login-container {
    align-items: flex-start;
    padding-top: 20px;
  }
}
</style>
