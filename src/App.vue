<template>
  <router-view />
  <MessageToast :message="message" :type="type" :visible="visible" />
</template>

<script setup>
import { ref } from 'vue';
import MessageToast from './components/MessageToast.vue';

const message = ref('');
const type = ref('success');
const visible = ref(false);
let timer = null;

const showMessage = (msg, msgType = 'success', duration = 3000) => {
  message.value = msg;
  type.value = msgType;
  visible.value = true;
  
  if (timer) {
    clearTimeout(timer);
  }
  
  timer = setTimeout(() => {
    visible.value = false;
  }, duration);
};

// 将消息方法挂载到全局，方便在组件中使用
window.$message = {
  success: (msg) => showMessage(msg, 'success'),
  error: (msg) => showMessage(msg, 'error'),
  info: (msg) => showMessage(msg, 'info'),
  warning: (msg) => showMessage(msg, 'warning')
};
</script>
