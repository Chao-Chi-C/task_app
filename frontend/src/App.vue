<template>
  <div id="app" class="min-h-screen">
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useSocketStore } from '@/stores/socket';

const authStore = useAuthStore();
const socketStore = useSocketStore();

onMounted(() => {
  // Connect socket if user is authenticated
  if (authStore.isAuthenticated && authStore.token) {
    socketStore.connect(authStore.token);
  }
});

// Watch for auth changes
watch(
  () => authStore.isAuthenticated,
  (isAuth) => {
    if (isAuth && authStore.token) {
      socketStore.connect(authStore.token);
    } else {
      socketStore.disconnect();
    }
  }
);
</script>

