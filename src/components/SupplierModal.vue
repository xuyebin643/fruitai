<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>{{ editingSupplier ? '编辑供应商' : '添加供应商' }}</h2>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-form">
        <div class="form-row">
          <div class="form-group">
            <label>供应商编号 <span class="required">*</span></label>
            <input
              v-model="formData.supplier_code"
              type="text"
              required
              placeholder="请输入供应商编号"
              :disabled="!!editingSupplier"
            />
          </div>
          <div class="form-group">
            <label>供应商名称 <span class="required">*</span></label>
            <input
              v-model="formData.supplier_name"
              type="text"
              required
              placeholder="请输入供应商名称"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>类型 <span class="required">*</span></label>
            <select v-model="formData.supplier_type" required>
              <option value="">请选择类型</option>
              <option value="水果种植">水果种植</option>
              <option value="冷链物流">冷链物流</option>
              <option value="包装材料">包装材料</option>
            </select>
          </div>
          <div class="form-group">
            <label>联系人 <span class="required">*</span></label>
            <input
              v-model="formData.contact_person"
              type="text"
              required
              placeholder="请输入联系人"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>联系电话 <span class="required">*</span></label>
            <input
              v-model="formData.contact_phone"
              type="tel"
              required
              placeholder="请输入联系电话"
            />
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="formData.status">
              <option value="合作中">合作中</option>
              <option value="暂停合作">暂停合作</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>合作日期</label>
          <input
            v-model="formData.cooperation_date"
            type="date"
            placeholder="请选择合作日期"
          />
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
  supplier: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'save']);

const loading = ref(false);
const formData = ref({
  supplier_code: '',
  supplier_name: '',
  supplier_type: '',
  contact_person: '',
  contact_phone: '',
  status: '合作中',
  cooperation_date: new Date().toISOString().split('T')[0]
});

// 监听编辑数据变化
watch(() => props.supplier, (newVal) => {
  if (newVal) {
    formData.value = {
      supplier_code: newVal.supplier_code || '',
      supplier_name: newVal.supplier_name || '',
      supplier_type: newVal.supplier_type || '',
      contact_person: newVal.contact_person || '',
      contact_phone: newVal.contact_phone || '',
      status: newVal.status || '合作中',
      cooperation_date: newVal.cooperation_date ? newVal.cooperation_date.split('T')[0] : new Date().toISOString().split('T')[0]
    };
  } else {
    // 重置表单
    formData.value = {
      supplier_code: '',
      supplier_name: '',
      supplier_type: '',
      contact_person: '',
      contact_phone: '',
      status: '合作中',
      cooperation_date: new Date().toISOString().split('T')[0]
    };
  }
}, { immediate: true });

const handleSubmit = async () => {
  loading.value = true;
  try {
    const url = props.supplier 
      ? `/api/suppliers/${props.supplier.id}`
      : '/api/suppliers';
    
    const method = props.supplier ? 'PUT' : 'POST';
    
    const response = await fetch(url, {
      method,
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

.form-group input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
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
