<template>
  <div class="suppliers-page">
    <Breadcrumb />
    <QuickLinks />
    
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">🚚</span>
        供应商管理
      </h1>
      <p class="page-description">管理供应商信息，与水果采购和订单系统关联</p>
    </div>
    
    <!-- 搜索栏和添加按钮 -->
    <div class="toolbar">
      <div class="search-box">
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索供应商名称/编号/联系人"
          class="search-input"
          @input="handleSearch"
        />
        <span class="search-icon">🔍</span>
      </div>
      <button @click="handleAdd" class="add-btn">
        <span>➕</span>
        添加供应商
      </button>
    </div>

    <!-- 表格 -->
    <div class="table-container">
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      <table v-else class="suppliers-table">
        <thead>
          <tr>
            <th @click="handleSort('supplier_code')" class="sortable">
              供应商编号
              <span class="sort-icon">{{ getSortIcon('supplier_code') }}</span>
            </th>
            <th>供应商名称</th>
            <th>类型</th>
            <th>联系人</th>
            <th>联系电话</th>
            <th>状态</th>
            <th @click="handleSort('cooperation_date')" class="sortable">
              合作日期
              <span class="sort-icon">{{ getSortIcon('cooperation_date') }}</span>
            </th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="supplier in suppliers" :key="supplier.id">
            <td>{{ supplier.supplier_code }}</td>
            <td>{{ supplier.supplier_name }}</td>
            <td>{{ supplier.supplier_type }}</td>
            <td>{{ supplier.contact_person }}</td>
            <td>{{ supplier.contact_phone }}</td>
            <td>
              <span :class="['status-badge', supplier.status === '合作中' ? 'status-active' : 'status-inactive']">
                {{ supplier.status }}
              </span>
            </td>
            <td>{{ formatDate(supplier.cooperation_date) }}</td>
            <td class="action-cell">
              <button @click="handleEdit(supplier)" class="btn-edit">编辑</button>
              <button @click="handleDelete(supplier.id)" class="btn-delete">删除</button>
            </td>
          </tr>
          <tr v-if="!loading && suppliers.length === 0">
            <td colspan="8" class="empty-cell">
              <p>暂无数据</p>
              <button @click="initSampleData" class="btn-init-data">初始化示例数据</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <SupplierModal
      v-if="showModal"
      :supplier="editingSupplier"
      @close="showModal = false"
      @save="handleSave"
    />

    <!-- 确认删除弹窗 -->
    <ConfirmModal
      v-if="showConfirmModal"
      title="确认删除"
      message="确定要删除这个供应商吗？删除后无法恢复。"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import SupplierModal from '../components/SupplierModal.vue';
import ConfirmModal from '../components/ConfirmModal.vue';
import Breadcrumb from '../components/Breadcrumb.vue';
import QuickLinks from '../components/QuickLinks.vue';

const suppliers = ref([]);
const searchKeyword = ref('');
const showModal = ref(false);
const editingSupplier = ref(null);
const sortBy = ref('');
const sortOrder = ref('asc');
const loading = ref(true);
const showConfirmModal = ref(false);
const deletingSupplierId = ref(null);

// 获取供应商列表
const fetchSuppliers = async () => {
  try {
    loading.value = true;
    const params = new URLSearchParams();
    if (searchKeyword.value) {
      params.append('search', searchKeyword.value);
    }
    if (sortBy.value) {
      params.append('sortBy', sortBy.value);
      params.append('sortOrder', sortOrder.value);
    }

    const response = await fetch(`/api/suppliers?${params.toString()}`);
    const data = await response.json();
    
    if (data.success) {
      suppliers.value = data.data;
    } else {
      console.error('获取供应商列表失败:', data.message);
    }
  } catch (error) {
    console.error('获取供应商列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 搜索处理
const handleSearch = () => {
  fetchSuppliers();
};

// 排序处理
const handleSort = (field) => {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortBy.value = field;
    sortOrder.value = 'asc';
  }
  fetchSuppliers();
};

// 获取排序图标
const getSortIcon = (field) => {
  if (sortBy.value !== field) return '⇅';
  return sortOrder.value === 'asc' ? '↑' : '↓';
};

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-';
  return date.split('T')[0];
};

// 新增供应商
const handleAdd = () => {
  editingSupplier.value = null;
  showModal.value = true;
};

// 编辑供应商
const handleEdit = (supplier) => {
  editingSupplier.value = { ...supplier };
  showModal.value = true;
};

// 删除供应商
const handleDelete = (id) => {
  deletingSupplierId.value = id;
  showConfirmModal.value = true;
};

// 确认删除
const confirmDelete = async () => {
  if (!deletingSupplierId.value) return;

  try {
    const response = await fetch(`/api/suppliers/${deletingSupplierId.value}`, {
      method: 'DELETE'
    });
    
    const data = await response.json();
    
    if (data.success) {
      window.$message.success('删除成功');
      fetchSuppliers();
    } else {
      window.$message.error(data.message || '删除失败');
    }
  } catch (error) {
    console.error('删除失败:', error);
    window.$message.error('删除失败');
  } finally {
    showConfirmModal.value = false;
    deletingSupplierId.value = null;
  }
};

// 取消删除
const cancelDelete = () => {
  showConfirmModal.value = false;
  deletingSupplierId.value = null;
};

// 保存供应商
const handleSave = () => {
  showModal.value = false;
  editingSupplier.value = null;
  fetchSuppliers();
};

// 初始化示例数据
const initSampleData = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/suppliers/init-sample', {
      method: 'POST'
    });
    const data = await response.json();
    
    if (data.success) {
      window.$message.success('示例数据初始化成功！');
      fetchSuppliers();
    } else {
      window.$message.warning(data.message || '初始化失败');
    }
  } catch (error) {
    console.error('初始化数据失败:', error);
    window.$message.error('初始化数据失败');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchSuppliers();
});
</script>

<style scoped>
.suppliers-page {
  padding: 0;
  background: transparent;
}

.page-header {
  margin-bottom: 12px;
  padding: 10px 15px;
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  color: white;
  flex-shrink: 0;
}

.page-title {
  display: flex;
  align-items: center;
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
  color: rgba(255, 255, 255, 0.9);
  font-size: 12px;
  line-height: 1.4;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 0 20px;
  gap: 15px;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-input {
  width: 100%;
  padding: 10px 40px 10px 15px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.search-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-btn:hover {
  background: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
}

.table-container {
  overflow-x: auto;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  background: white;
  margin: 0 20px;
}

.suppliers-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.suppliers-table thead {
  background: #f5f5f5;
}

.suppliers-table th {
  padding: 12px 15px;
  text-align: left;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 2px solid #e0e0e0;
  font-size: 14px;
}

.suppliers-table th.sortable {
  cursor: pointer;
  user-select: none;
  transition: background 0.2s ease;
}

.suppliers-table th.sortable:hover {
  background: #eeeeee;
}

.sort-icon {
  margin-left: 5px;
  font-size: 12px;
  color: #4caf50;
}

.suppliers-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  color: #555;
}

.suppliers-table tbody tr:hover {
  background: #f9f9f9;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-active {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-inactive {
  background: #fff3e0;
  color: #e65100;
}

.action-cell {
  display: flex;
  gap: 8px;
}

.btn-edit,
.btn-delete {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-edit {
  background: #2196f3;
  color: white;
}

.btn-edit:hover {
  background: #1976d2;
}

.btn-delete {
  background: #f44336;
  color: white;
}

.btn-delete:hover {
  background: #d32f2f;
}

.empty-cell {
  text-align: center;
  padding: 40px;
  color: #999;
}

.empty-cell p {
  margin-bottom: 15px;
}

.btn-init-data {
  padding: 10px 20px;
  background: #4caf50;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.btn-init-data:hover {
  background: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4caf50;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .search-box {
    max-width: 100%;
  }

  .table-container {
    overflow-x: scroll;
  }

  .suppliers-table {
    min-width: 1000px;
  }
}
</style>
