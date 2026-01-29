<template>
  <div class="complaints-page">
    <Breadcrumb />
    <QuickLinks />
    
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">📝</span>
        投诉处理
      </h1>
      <p class="page-description">处理客户投诉，关联订单和商品信息</p>
    </div>
    
    <!-- 搜索栏和新增按钮 -->
    <div class="toolbar">
      <div class="search-box">
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索投诉编号/买家/日期"
          class="search-input"
          @input="handleSearch"
        />
        <span class="search-icon">🔍</span>
      </div>
      <button @click="handleAdd" class="add-btn">
        <span>➕</span>
        新增投诉记录
      </button>
    </div>

    <!-- 表格 -->
    <div class="table-container">
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      <table v-else class="complaints-table">
        <thead>
          <tr>
            <th @click="handleSort('order_number')" class="sortable">
              订单编号
              <span class="sort-icon">{{ getSortIcon('order_number') }}</span>
            </th>
            <th>买家姓名</th>
            <th>商品名称</th>
            <th>投诉类型</th>
            <th>投诉时间</th>
            <th>投诉内容</th>
            <th>投诉人电话</th>
            <th>处理状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="complaint in complaints" :key="complaint.id">
            <td>
              <span class="order-link" @click="goToOrder(complaint.order_number)">
                {{ complaint.order_number }}
              </span>
            </td>
            <td>{{ complaint.buyer_name }}</td>
            <td>
              <span class="product-link" @click="goToFruit(complaint.product_name)">
                {{ complaint.product_name }}
              </span>
            </td>
            <td>{{ complaint.complaint_type }}</td>
            <td>{{ formatDateTime(complaint.complaint_time) }}</td>
            <td class="content-cell">{{ complaint.complaint_content }}</td>
            <td>{{ complaint.contact_phone }}</td>
            <td>
              <span :class="['status-badge', getStatusClass(complaint.status)]">
                {{ complaint.status }}
              </span>
            </td>
            <td class="action-cell">
              <button @click="handleEdit(complaint)" class="btn-edit">编辑</button>
              <button @click="handleDelete(complaint.id)" class="btn-delete">删除</button>
            </td>
          </tr>
          <tr v-if="!loading && complaints.length === 0">
            <td colspan="9" class="empty-cell">
              <p>暂无数据</p>
              <button @click="initSampleData" class="btn-init-data">初始化示例数据</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <ComplaintModal
      v-if="showModal"
      :complaint="editingComplaint"
      @close="showModal = false"
      @save="handleSave"
    />

    <!-- 确认删除弹窗 -->
    <ConfirmModal
      v-if="showConfirmModal"
      title="确认删除"
      message="确定要删除这条投诉记录吗？删除后无法恢复。"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import ComplaintModal from '../components/ComplaintModal.vue';
import ConfirmModal from '../components/ConfirmModal.vue';
import Breadcrumb from '../components/Breadcrumb.vue';
import QuickLinks from '../components/QuickLinks.vue';

const router = useRouter();

const complaints = ref([]);
const searchKeyword = ref('');
const showModal = ref(false);
const editingComplaint = ref(null);
const sortBy = ref('');
const sortOrder = ref('asc');
const loading = ref(true);
const showConfirmModal = ref(false);
const deletingComplaintId = ref(null);

// 获取投诉列表
const fetchComplaints = async () => {
  try {
    loading.value = true;
    const params = new URLSearchParams();
    
    // 支持从URL参数获取搜索关键词（用于页面跳转）
    const urlParams = new URLSearchParams(window.location.search);
    const urlSearch = urlParams.get('search');
    if (urlSearch) {
      searchKeyword.value = urlSearch;
    }
    
    if (searchKeyword.value) {
      params.append('search', searchKeyword.value);
    }
    if (sortBy.value) {
      params.append('sortBy', sortBy.value);
      params.append('sortOrder', sortOrder.value);
    }

    const response = await fetch(`/api/complaints?${params.toString()}`);
    const data = await response.json();
    
    if (data.success) {
      complaints.value = data.data;
    } else {
      console.error('获取投诉列表失败:', data.message);
    }
  } catch (error) {
    console.error('获取投诉列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 搜索处理
const handleSearch = () => {
  fetchComplaints();
};

// 排序处理
const handleSort = (field) => {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortBy.value = field;
    sortOrder.value = 'asc';
  }
  fetchComplaints();
};

// 获取排序图标
const getSortIcon = (field) => {
  if (sortBy.value !== field) return '⇅';
  return sortOrder.value === 'asc' ? '↑' : '↓';
};

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-';
  const date = new Date(dateTime);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 获取状态样式类
const getStatusClass = (status) => {
  const statusMap = {
    '待处理': 'status-pending',
    '处理中': 'status-processing',
    '已处理': 'status-resolved'
  };
  return statusMap[status] || 'status-pending';
};

// 新增投诉
const handleAdd = () => {
  editingComplaint.value = null;
  showModal.value = true;
};

// 编辑投诉
const handleEdit = (complaint) => {
  editingComplaint.value = { ...complaint };
  showModal.value = true;
};

// 删除投诉
const handleDelete = (id) => {
  deletingComplaintId.value = id;
  showConfirmModal.value = true;
};

// 确认删除
const confirmDelete = async () => {
  if (!deletingComplaintId.value) return;

  try {
    const response = await fetch(`/api/complaints/${deletingComplaintId.value}`, {
      method: 'DELETE'
    });
    
    const data = await response.json();
    
    if (data.success) {
      window.$message.success('删除成功');
      fetchComplaints();
    } else {
      window.$message.error(data.message || '删除失败');
    }
  } catch (error) {
    console.error('删除失败:', error);
    window.$message.error('删除失败');
  } finally {
    showConfirmModal.value = false;
    deletingComplaintId.value = null;
  }
};

// 取消删除
const cancelDelete = () => {
  showConfirmModal.value = false;
  deletingComplaintId.value = null;
};

// 保存投诉
const handleSave = () => {
  showModal.value = false;
  editingComplaint.value = null;
  fetchComplaints();
};

// 跳转到订单页面
const goToOrder = (orderNumber) => {
  router.push({ path: '/orders', query: { search: orderNumber } });
};

// 跳转到水果管理页面
const goToFruit = (productName) => {
  router.push({ path: '/fruits', query: { search: productName } });
};

// 初始化示例数据
const initSampleData = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/complaints/init-sample', {
      method: 'POST'
    });
    const data = await response.json();
    
    if (data.success) {
      window.$message.success('示例数据初始化成功！');
      fetchComplaints();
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
  fetchComplaints();
});
</script>

<style scoped>
.complaints-page {
  padding: 0;
  background: transparent;
}

.page-header {
  margin-bottom: 12px;
  padding: 10px 15px;
  background: linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%);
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

.complaints-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.complaints-table thead {
  background: #f5f5f5;
}

.complaints-table th {
  padding: 12px 15px;
  text-align: left;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 2px solid #e0e0e0;
  font-size: 14px;
}

.complaints-table th.sortable {
  cursor: pointer;
  user-select: none;
  transition: background 0.2s ease;
}

.complaints-table th.sortable:hover {
  background: #eeeeee;
}

.sort-icon {
  margin-left: 5px;
  font-size: 12px;
  color: #4caf50;
}

.complaints-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  color: #555;
}

.complaints-table tbody tr:hover {
  background: #f9f9f9;
}

.content-cell {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-pending {
  background: #fff3e0;
  color: #e65100;
}

.status-processing {
  background: #e3f2fd;
  color: #1976d2;
}

.status-resolved {
  background: #e8f5e9;
  color: #2e7d32;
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

  .complaints-table {
    min-width: 1400px;
  }
}
</style>
