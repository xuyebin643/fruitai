<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>{{ editingComplaint ? '编辑投诉记录' : '新增投诉记录' }}</h2>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>投诉编号 <span class="required">*</span></label>
            <input
              v-model="formData.complaint_number"
              type="text"
              required
              placeholder="请输入投诉编号"
              :disabled="!!editingComplaint"
            />
          </div>
          <div class="form-group">
            <label>订单编号 <span class="required">*</span></label>
            <input
              v-model="formData.order_number"
              type="text"
              required
              placeholder="请输入订单编号"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>买家姓名 <span class="required">*</span></label>
            <input
              v-model="formData.buyer_name"
              type="text"
              required
              placeholder="请输入买家姓名"
            />
          </div>
          <div class="form-group">
            <label>商品名称 <span class="required">*</span></label>
            <input
              v-model="formData.product_name"
              type="text"
              required
              placeholder="请输入商品名称"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>投诉类型 <span class="required">*</span></label>
            <select v-model="formData.complaint_type" required>
              <option value="">请选择投诉类型</option>
              <option value="质量问题">质量问题</option>
              <option value="配送问题">配送问题</option>
              <option value="数量不符">数量不符</option>
              <option value="包装问题">包装问题</option>
              <option value="服务态度">服务态度</option>
              <option value="其他">其他</option>
            </select>
          </div>
          <div class="form-group">
            <label>投诉人电话 <span class="required">*</span></label>
            <input
              v-model="formData.contact_phone"
              type="tel"
              required
              placeholder="请输入投诉人电话"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>投诉时间</label>
            <input
              v-model="formData.complaint_time"
              type="datetime-local"
              placeholder="请选择投诉时间"
            />
          </div>
          <div class="form-group">
            <label>处理状态</label>
            <select v-model="formData.status">
              <option value="待处理">待处理</option>
              <option value="处理中">处理中</option>
              <option value="已处理">已处理</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>投诉内容 <span class="required">*</span></label>
          <textarea
            v-model="formData.complaint_content"
            rows="4"
            required
            placeholder="请输入投诉内容"
          ></textarea>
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
  complaint: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'save']);

const loading = ref(false);
const formData = ref({
  complaint_number: '',
  order_number: '',
  buyer_name: '',
  product_name: '',
  complaint_type: '',
  complaint_time: '',
  complaint_content: '',
  contact_phone: '',
  status: '待处理'
});

// 监听编辑数据变化
watch(() => props.complaint, (newVal) => {
  if (newVal) {
    const date = new Date(newVal.complaint_time);
    const localDateTime = date.toISOString().slice(0, 16);
    
    formData.value = {
      complaint_number: newVal.complaint_number || '',
      order_number: newVal.order_number || '',
      buyer_name: newVal.buyer_name || '',
      product_name: newVal.product_name || '',
      complaint_type: newVal.complaint_type || '',
      complaint_time: localDateTime,
      complaint_content: newVal.complaint_content || '',
      contact_phone: newVal.contact_phone || '',
      status: newVal.status || '待处理'
    };
  } else {
    // 重置表单
    const now = new Date();
    const localDateTime = now.toISOString().slice(0, 16);
    
    formData.value = {
      complaint_number: '',
      order_number: '',
      buyer_name: '',
      product_name: '',
      complaint_type: '',
      complaint_time: localDateTime,
      complaint_content: '',
      contact_phone: '',
      status: '待处理'
    };
  }
}, { immediate: true });

const handleSubmit = async () => {
  loading.value = true;
  try {
    const url = props.complaint 
      ? `/api/complaints/${props.complaint.id}`
      : '/api/complaints';
    
    const method = props.complaint ? 'PUT' : 'POST';
    
    // 转换日期时间格式
    const submitData = {
      ...formData.value,
      complaint_time: formData.value.complaint_time ? new Date(formData.value.complaint_time).toISOString() : new Date().toISOString()
    };
    
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(submitData)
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
  max-width: 700px;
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
.form-group select,
.form-group textarea {
  padding: 10px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-group input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.form-group textarea {
  resize: vertical;
  font-family: inherit;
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
