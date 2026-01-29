<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>编辑个人信息</h2>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>姓名 <span class="required">*</span></label>
            <input
              v-model="formData.name"
              type="text"
              required
              placeholder="请输入姓名"
            />
          </div>
          <div class="form-group">
            <label>编号 <span class="required">*</span></label>
            <input
              v-model="formData.employee_number"
              type="text"
              required
              placeholder="请输入编号"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>职级 <span class="required">*</span></label>
            <select v-model="formData.position_level" required>
              <option value="">请选择职级</option>
              <option value="初级店长">初级店长</option>
              <option value="中级店长">中级店长</option>
              <option value="高级店长">高级店长</option>
              <option value="资深店长">资深店长</option>
            </select>
          </div>
          <div class="form-group">
            <label>有效期 <span class="required">*</span></label>
            <input
              v-model="formData.valid_until"
              type="date"
              required
              placeholder="请选择有效期"
            />
          </div>
        </div>

        <div class="form-group">
          <label>所属机构 <span class="required">*</span></label>
          <input
            v-model="formData.organization"
            type="text"
            required
            placeholder="请输入所属机构"
          />
        </div>

        <div class="form-group">
          <label>服务专线 <span class="required">*</span></label>
          <input
            v-model="formData.service_hotline"
            type="tel"
            required
            placeholder="请输入服务专线"
          />
        </div>

        <div class="form-group">
          <label>头像照片</label>
          <div class="avatar-upload-section">
            <input
              ref="fileInput"
              type="file"
              accept="image/jpeg,image/jpg"
              @change="handleFileSelect"
              style="display: none"
            />
            <div class="avatar-preview-container">
              <div v-if="avatarPreview" class="avatar-preview">
                <img :src="avatarPreview" alt="头像预览" />
                <button type="button" @click="removeAvatar" class="remove-btn">×</button>
              </div>
              <div v-else class="avatar-placeholder-upload">
                <span class="upload-icon">📷</span>
                <span class="upload-text">点击选择照片</span>
              </div>
            </div>
            <button type="button" @click="triggerFileInput" class="btn-select-file">
              选择JPG图片
            </button>
            <small class="form-hint">支持JPG格式，建议尺寸120x150像素</small>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" @click="$emit('close')" class="btn-cancel">取消</button>
          <button type="submit" class="btn-submit" :disabled="loading">
            {{ loading ? '保存中...' : '保存' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  profile: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['close', 'save']);

const loading = ref(false);
const fileInput = ref(null);
const avatarPreview = ref('');
const formData = ref({
  name: '',
  employee_number: '',
  position_level: '',
  valid_until: '',
  organization: '',
  service_hotline: '',
  avatar_url: ''
});

// 监听编辑数据变化
watch(() => props.profile, (newVal) => {
  if (newVal) {
    formData.value = {
      name: newVal.name || '',
      employee_number: newVal.employee_number || '',
      position_level: newVal.position_level || '',
      valid_until: newVal.valid_until ? newVal.valid_until.split('T')[0] : '',
      organization: newVal.organization || '',
      service_hotline: newVal.service_hotline || '',
      avatar_url: newVal.avatar_url || ''
    };
    avatarPreview.value = newVal.avatar_url || '';
  }
}, { immediate: true });

// 触发文件选择
const triggerFileInput = () => {
  fileInput.value?.click();
};

// 处理文件选择
const handleFileSelect = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  // 检查文件类型
  if (!file.type.match(/^image\/(jpeg|jpg)$/)) {
    window.$message.error('请选择JPG格式的图片');
    return;
  }

  // 检查文件大小（限制5MB）
  if (file.size > 5 * 1024 * 1024) {
    window.$message.error('图片大小不能超过5MB');
    return;
  }

  // 读取文件并转换为base64
  const reader = new FileReader();
  reader.onload = (e) => {
    avatarPreview.value = e.target.result;
    formData.value.avatar_url = e.target.result;
  };
  reader.onerror = () => {
    window.$message.error('图片读取失败');
  };
  reader.readAsDataURL(file);
};

// 移除头像
const removeAvatar = () => {
  avatarPreview.value = '';
  formData.value.avatar_url = '';
  if (fileInput.value) {
    fileInput.value.value = '';
  }
};

const handleSubmit = async () => {
  loading.value = true;
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const url = `/api/profile/${user.id}`;
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData.value)
    });
    
    const data = await response.json();
    
    if (data.success) {
      window.$message.success(data.message || '保存成功');
      emit('save');
    } else {
      window.$message.error(data.message || '保存失败');
    }
  } catch (error) {
    console.error('保存失败:', error);
    window.$message.error('保存失败');
  } finally {
    loading.value = false;
  }
};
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

.modal-form {
  padding: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 15px;
}

.form-group label {
  margin-bottom: 6px;
  color: #555;
  font-size: 14px;
  font-weight: 500;
}

.required {
  color: #f44336;
}

.form-group input,
.form-group select {
  padding: 10px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-hint {
  margin-top: 5px;
  color: #999;
  font-size: 12px;
}

.avatar-upload-section {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.avatar-preview-container {
  display: flex;
  justify-content: center;
}

.avatar-preview {
  position: relative;
  width: 120px;
  height: 150px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 24px;
  height: 24px;
  background: rgba(244, 67, 54, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.remove-btn:hover {
  background: rgba(244, 67, 54, 1);
  transform: scale(1.1);
}

.avatar-placeholder-upload {
  width: 120px;
  height: 150px;
  border: 2px dashed #ccc;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.3s ease;
}

.avatar-placeholder-upload:hover {
  border-color: #4caf50;
  background: #f0f7f0;
}

.upload-icon {
  font-size: 40px;
}

.upload-text {
  font-size: 12px;
  color: #666;
}

.btn-select-file {
  padding: 10px 20px;
  background: #2196f3;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  align-self: flex-start;
}

.btn-select-file:hover {
  background: #1976d2;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(33, 150, 243, 0.3);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.btn-cancel,
.btn-submit {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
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
  background: #4caf50;
  color: white;
}

.btn-submit:hover:not(:disabled) {
  background: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
