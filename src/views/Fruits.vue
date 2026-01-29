<template>
  <div class="fruits-page">
    <Breadcrumb />
    <QuickLinks />
    
    <div class="page-header">
      <h1 class="page-title">
        <span class="title-icon">🍎</span>
        水果信息管理
      </h1>
      <p class="page-description">管理水果的基本信息、价格、库存等，与订单和统计系统关联</p>
    </div>
    
    <!-- 搜索栏和新增按钮 -->
    <div class="toolbar">
      <div class="search-box">
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索水果名称/编号/类别"
          class="search-input"
          @input="handleSearch"
        />
        <span class="search-icon">🔍</span>
      </div>
      <button @click="handleAdd" class="add-btn">
        <span>➕</span>
        新增水果
      </button>
    </div>

    <!-- 表格 -->
    <div class="table-container">
      <div v-if="loading" class="loading-container">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      <table v-else class="fruits-table">
        <thead>
          <tr>
            <th @click="handleSort('fruit_code')" class="sortable">
              水果编号
              <span class="sort-icon">{{ getSortIcon('fruit_code') }}</span>
            </th>
            <th>水果名称</th>
            <th>类别</th>
            <th @click="handleSort('price')" class="sortable">
              售价
              <span class="sort-icon">{{ getSortIcon('price') }}</span>
            </th>
            <th>状态</th>
            <th>商品描述</th>
            <th @click="handleSort('inventory')" class="sortable">
              库存
              <span class="sort-icon">{{ getSortIcon('inventory') }}</span>
            </th>
            <th @click="handleSort('listed_date')" class="sortable">
              上架日期
              <span class="sort-icon">{{ getSortIcon('listed_date') }}</span>
            </th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="fruit in fruits" :key="fruit.id">
            <td>{{ fruit.fruit_code }}</td>
            <td>{{ fruit.fruit_name }}</td>
            <td>{{ fruit.category }}</td>
            <td>¥{{ fruit.price }}</td>
            <td>
              <span :class="['status-badge', fruit.status === '在售' ? 'status-active' : 'status-inactive']">
                {{ fruit.status }}
              </span>
            </td>
            <td class="description-cell">{{ fruit.description || '-' }}</td>
            <td :class="{ 'low-inventory': fruit.inventory < 10 }">
              {{ fruit.inventory }}
            </td>
            <td>{{ formatDate(fruit.listed_date) }}</td>
            <td class="action-cell">
              <button @click="handleEdit(fruit)" class="btn-edit">编辑</button>
              <button @click="handleDelete(fruit.id)" class="btn-delete">删除</button>
            </td>
          </tr>
          <tr v-if="!loading && fruits.length === 0">
            <td colspan="9" class="empty-cell">
              <p>暂无数据</p>
              <button @click="initSampleData" class="btn-init-data">初始化示例数据</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <FruitModal
      v-if="showModal"
      :fruit="editingFruit"
      @close="showModal = false"
      @save="handleSave"
    />

    <!-- 确认删除弹窗 -->
    <ConfirmModal
      v-if="showConfirmModal"
      title="确认删除"
      message="确定要删除这个水果吗？删除后无法恢复。"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import FruitModal from '../components/FruitModal.vue';
import ConfirmModal from '../components/ConfirmModal.vue';
import Breadcrumb from '../components/Breadcrumb.vue';
import QuickLinks from '../components/QuickLinks.vue';

const router = useRouter();

const fruits = ref([]);
const searchKeyword = ref('');
const showModal = ref(false);
const editingFruit = ref(null);
const sortBy = ref('');
const sortOrder = ref('asc');
const loading = ref(true);
const showConfirmModal = ref(false);
const deletingFruitId = ref(null);

// 获取水果列表
const fetchFruits = async () => {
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

    const response = await fetch(`/api/fruits?${params.toString()}`);
    const data = await response.json();
    
    if (data.success) {
      fruits.value = data.data;
    } else {
      console.error('获取水果列表失败:', data.message);
    }
  } catch (error) {
    console.error('获取水果列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 初始化示例数据
const initSampleData = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/fruits/init-sample', {
      method: 'POST'
    });
    const data = await response.json();
    
    if (data.success) {
      window.$message.success('示例数据初始化成功！');
      fetchFruits();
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

// 搜索处理
const handleSearch = () => {
  fetchFruits();
};

// 排序处理
const handleSort = (field) => {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortBy.value = field;
    sortOrder.value = 'asc';
  }
  fetchFruits();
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

// 新增水果
const handleAdd = () => {
  editingFruit.value = null;
  showModal.value = true;
};

// 编辑水果
const handleEdit = (fruit) => {
  editingFruit.value = { ...fruit };
  showModal.value = true;
};

// 删除水果
const handleDelete = (id) => {
  deletingFruitId.value = id;
  showConfirmModal.value = true;
};

// 确认删除
const confirmDelete = async () => {
  if (!deletingFruitId.value) return;

  try {
    const response = await fetch(`/api/fruits/${deletingFruitId.value}`, {
      method: 'DELETE'
    });
    
    const data = await response.json();
    
    if (data.success) {
      window.$message.success('删除成功');
      fetchFruits();
    } else {
      window.$message.error(data.message || '删除失败');
    }
  } catch (error) {
    console.error('删除失败:', error);
    window.$message.error('删除失败');
  } finally {
    showConfirmModal.value = false;
    deletingFruitId.value = null;
  }
};

// 取消删除
const cancelDelete = () => {
  showConfirmModal.value = false;
  deletingFruitId.value = null;
};

// 保存水果
const handleSave = () => {
  showModal.value = false;
  editingFruit.value = null;
  fetchFruits();
};

onMounted(() => {
  fetchFruits();
});
</script>

<style scoped>
.fruits-page {
  padding: 0;
  background: transparent;
}

.page-header {
  margin-bottom: 12px;
  padding: 10px 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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

.fruits-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.fruits-table thead {
  background: #f5f5f5;
}

.fruits-table th {
  padding: 12px 15px;
  text-align: left;
  font-weight: 600;
  color: #2c3e50;
  border-bottom: 2px solid #e0e0e0;
  font-size: 14px;
}

.fruits-table th.sortable {
  cursor: pointer;
  user-select: none;
  transition: background 0.2s ease;
}

.fruits-table th.sortable:hover {
  background: #eeeeee;
}

.sort-icon {
  margin-left: 5px;
  font-size: 12px;
  color: #4caf50;
}

.fruits-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  color: #555;
}

.fruits-table tbody tr:hover {
  background: #f9f9f9;
}

.status-badge {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  transition: var(--transition);
  box-shadow: var(--shadow-sm);
}

.status-active {
  background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
  color: #2e7d32;
}

.status-active:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.status-inactive {
  background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
  color: #c62828;
}

.status-inactive:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.description-cell {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.low-inventory {
  color: #f44336;
  font-weight: 600;
}

.action-cell {
  display: flex;
  gap: 8px;
}

.btn-edit,
.btn-delete {
  padding: 8px 16px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
  box-shadow: var(--shadow-sm);
}

.btn-edit {
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  color: white;
}

.btn-edit:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.btn-delete {
  background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
  color: white;
}

.btn-delete:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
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

  .fruits-table {
    min-width: 1000px;
  }
}
</style>
