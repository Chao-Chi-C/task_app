<template>
  <nav class="fixed bottom-0 left-0 right-0 z-10 mx-auto max-w-md border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-background-dark">
    <div class="flex h-20 items-center justify-around">
      <router-link
        to="/"
        class="flex flex-col items-center gap-1"
        :class="isActive('/') ? 'text-primary' : 'text-slate-500 dark:text-slate-400'"
      >
        <span class="material-symbols-outlined" :class="{ 'fill-icon': isActive('/') }">home</span>
        <span class="text-xs font-medium" :class="{ 'font-bold': isActive('/') }">首页</span>
      </router-link>

      <router-link
        to="/my-tasks"
        class="flex flex-col items-center gap-1"
        :class="isActive('/my-tasks') ? 'text-primary' : 'text-slate-500 dark:text-slate-400'"
      >
        <span class="material-symbols-outlined" :class="{ 'fill-icon': isActive('/my-tasks') }">list_alt</span>
        <span class="text-xs font-medium" :class="{ 'font-bold': isActive('/my-tasks') }">我的任务</span>
      </router-link>

      <router-link
        to="/tasks/create"
        class="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg"
      >
        <span class="material-symbols-outlined text-3xl">add</span>
      </router-link>

      <router-link
        to="/messages"
        class="flex flex-col items-center gap-1 relative"
        :class="isActive('/messages') ? 'text-primary' : 'text-slate-500 dark:text-slate-400'"
      >
        <span class="material-symbols-outlined" :class="{ 'fill-icon': isActive('/messages') }">chat_bubble</span>
        <span class="text-xs font-medium" :class="{ 'font-bold': isActive('/messages') }">消息</span>
        <span v-if="unreadMessagesCount > 0" class="absolute top-0 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
          {{ unreadMessagesCount > 9 ? '9+' : unreadMessagesCount }}
        </span>
      </router-link>

      <router-link
        to="/profile"
        class="flex flex-col items-center gap-1"
        :class="isActive('/profile') ? 'text-primary' : 'text-slate-500 dark:text-slate-400'"
      >
        <span class="material-symbols-outlined" :class="{ 'fill-icon': isActive('/profile') }">person</span>
        <span class="text-xs font-medium" :class="{ 'font-bold': isActive('/profile') }">我的</span>
      </router-link>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { ref, onMounted, onUnmounted } from 'vue';
import { useSocketStore } from '@/stores/socket';
import { messagesApi } from '@/api/messages';

const route = useRoute();
const socketStore = useSocketStore();
const unreadMessagesCount = ref(0);

function isActive(path: string) {
  return route.path === path || route.path.startsWith(path + '/');
}

async function loadUnreadCount() {
  try {
    const { conversations } = await messagesApi.getConversations();
    unreadMessagesCount.value = conversations.reduce((sum, conv) => sum + conv.unread_count, 0);
  } catch (error) {
    console.error('Failed to load unread count:', error);
  }
}

onMounted(() => {
  loadUnreadCount();

  // Listen for new messages
  socketStore.onNewMessage(() => {
    loadUnreadCount();
  });
});

onUnmounted(() => {
  socketStore.offNewMessage(() => {});
});
</script>

