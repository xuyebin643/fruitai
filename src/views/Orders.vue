<template>
  <div class="orders-page">
    <Breadcrumb />
    <QuickLinks />
    
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">📦</span>
        订单管理
      </h1>
      <p class="page-description">管理订单信息，关联水果商品和客户投诉</p>
    </div>
    
    <!-- 搜索栏和按钮 -->
    <div class="toolbar">
      <div class="search-box">
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索订单编号/客户/商品"
          class="search-input"
          @input="handleSearch"
        />
        <span class="search-icon">🔍</span>
      </div>
      <div class="toolbar-buttons">
        <button @click="handleStatistics" class="statistics-btn">
          <span>📊</span>
          统计
        </button>
        <button @click="handleAdd" class="add-btn">
          <span>➕</span>
          新建订单
        </button>
      </div>
    </div>

    <!-- 表格 -->
    <div class="table-container">
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      <table v-else class="orders-table">
        <thead>
          <tr>
            <th @click="handleSort('order_number')" class="sortable">
              订单号
              <span class="sort-icon">{{ getSortIcon('order_number') }}</span>
            </th>
            <th>客户姓名</th>
            <th>收营员</th>
            <th>购买商品</th>
            <th @click="handleSort('order_time')" class="sortable">
              下单时间
              <span class="sort-icon">{{ getSortIcon('order_time') }}</span>
            </th>
            <th>金额</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id">
            <td>{{ order.order_number }}</td>
            <td>{{ order.customer_name }}</td>
            <td>{{ order.cashier }}</td>
            <td class="products-cell">
              <span 
                v-for="(product, index) in parseProducts(order.products)" 
                :key="index"
                class="product-tag"
                @click="goToFruits(product)"
              >
                {{ product }}
              </span>
            </td>
            <td>{{ formatDateTime(order.order_time) }}</td>
            <td class="amount-cell">¥{{ order.amount }}</td>
            <td>
              <span :class="['status-badge', getStatusClass(order.status)]">
                {{ order.status }}
              </span>
            </td>
            <td class="action-cell">
              <button @click="handleEdit(order)" class="btn-edit">编辑</button>
              <button @click="handleDelete(order.id)" class="btn-delete">删除</button>
            </td>
          </tr>
          <tr v-if="!loading && orders.length === 0">
            <td colspan="8" class="empty-cell">
              <p>暂无数据</p>
              <button @click="initSampleData" class="btn-init-data">初始化示例数据</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <OrderModal
      v-if="showModal"
      :order="editingOrder"
      @close="showModal = false"
      @save="handleSave"
    />

    <!-- 统计弹窗 -->
    <StatisticsModal
      v-if="showStatisticsModal"
      @close="showStatisticsModal = false"
    />

    <!-- 确认删除弹窗 -->
    <ConfirmModal
      v-if="showConfirmModal"
      title="确认删除"
      message="确定要删除这个订单吗？删除后无法恢复。"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import OrderModal from '../components/OrderModal.vue';
import StatisticsModal from '../components/StatisticsModal.vue';
import ConfirmModal from '../components/ConfirmModal.vue';
import Breadcrumb from '../components/Breadcrumb.vue';
import QuickLinks from '../components/QuickLinks.vue';

const router = useRouter();

const orders = ref([]);
const searchKeyword = ref('');
const showModal = ref(false);
const showStatisticsModal = ref(false);
const editingOrder = ref(null);
const sortBy = ref('');
const sortOrder = ref('asc');
const loading = ref(true);
const showConfirmModal = ref(false);
const deletingOrderId = ref(null);

// 获取订单列表
const fetchOrders = async () => {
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

    const response = await fetch(`/api/orders?${params.toString()}`);
    const data = await response.json();
    
    if (data.success) {
      orders.value = data.data;
    } else {
      console.error('获取订单列表失败:', data.message);
    }
  } catch (error) {
    console.error('获取订单列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 搜索处理
const handleSearch = () => {
  fetchOrders();
};

// 排序处理
const handleSort = (field) => {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortBy.value = field;
    sortOrder.value = 'asc';
  }
  fetchOrders();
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

// 解析商品字符串
const parseProducts = (products) => {
  if (!products) return [];
  return products.split(',').map(p => p.trim());
};

// 跳转到水果管理页面
const goToFruits = (productName) => {
  router.push({ path: '/fruits', query: { search: productName } });
};

// 获取状态样式类
const getStatusClass = (status) => {
  const statusMap = {
    '已支付': 'status-paid',
    '已完成': 'status-completed',
    '配送中': 'status-delivering',
    '待支付': 'status-pending',
    '已取消': 'status-cancelled'
  };
  return statusMap[status] || 'status-pending';
};

// 新增订单
const handleAdd = () => {
  editingOrder.value = null;
  showModal.value = true;
};

// 编辑订单
const handleEdit = (order) => {
  editingOrder.value = { ...order };
  showModal.value = true;
};

// 删除订单
const handleDelete = (id) => {
  deletingOrderId.value = id;
  showConfirmModal.value = true;
};

// 确认删除
const confirmDelete = async () => {
  if (!deletingOrderId.value) return;

  try {
    const response = await fetch(`/api/orders/${deletingOrderId.value}`, {
      method: 'DELETE'
    });
    
    const data = await response.json();
    
    if (data.success) {
      window.$message.success('删除成功');
      fetchOrders();
    } else {
      window.$message.error(data.message || '删除失败');
    }
  } catch (error) {
    console.error('删除失败:', error);
    window.$message.error('删除失败');
  } finally {
    showConfirmModal.value = false;
    deletingOrderId.value = null;
  }
};

// 取消删除
const cancelDelete = () => {
  showConfirmModal.value = false;
  deletingOrderId.value = null;
};

// 统计
const handleStatistics = () => {
  showStatisticsModal.value = true;
};

// 保存订单
const handleSave = () => {
  showModal.value = false;
  editingOrder.value = null;
  fetchOrders();
};

// 初始化示例数据
const initSampleData = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/orders/init-sample', {
      method: 'POST'
    });
    const data = await response.json();
    
    if (data.success) {
      window.$message.success('示例数据初始化成功！');
      fetchOrders();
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
  fetchOrders();
});
</script>

<style scoped>
.orders-page {
  padding: 0;
  background: transparent;
}

.page-header {
  margin-bottom: 12px;
  padding: 10px 15px;
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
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

.toolbar-buttons {
  display: flex;
  gap: 10px;
}

.statistics-btn,
.add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.statistics-btn {
  background: #2196f3;
  color: white;
}

.statistics-btn:hover {
  background: #1976d2;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(33, 150, 243, 0.3);
}

.add-btn {
  background: #4caf50;
  color: white;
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

.orders-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.orders-table thead {
  background: #f5f5f5;
}

.orders-table th {
  padding: 12px 15px;
  text-align: left;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 2px solid #e0e0e0;
  font-size: 14px;
}

.orders-table th.sortable {
  cursor: pointer;
  user-select: none;
  transition: background 0.2s ease;
}

.orders-table th.sortable:hover {
  background: #eeeeee;
}

.sort-icon {
  margin-left: 5px;
  font-size: 12px;
  color: #4caf50;
}

.orders-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  color: #555;
}

.orders-table tbody tr:hover {
  background: #f9f9f9;
}

.products-cell {
  max-width: 200px;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.product-tag {
  display: inline-block;
  padding: 4px 8px;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: var(--transition);
}

.product-tag:hover {
  background: #1976d2;
  color: white;
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}

.amount-cell {
  font-weight: 600;
  color: #f44336;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-paid {
  background: #e3f2fd;
  color: #1976d2;
}

.status-completed {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-delivering {
  background: #fff3e0;
  color: #e65100;
}

.status-pending {
  background: #fce4ec;
  color: #c2185b;
}

.status-cancelled {
  background: #ffebee;
  color: #c62828;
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

  .toolbar-buttons {
    width: 100%;
  }

  .statistics-btn,
  .add-btn {
    flex: 1;
  }

  .table-container {
    overflow-x: scroll;
  }

  .orders-table {
    min-width: 1200px;
  }
}
</style>
