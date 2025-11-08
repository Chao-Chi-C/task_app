<template>
  <div class="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background-light dark:bg-background-dark">
    <!-- Header -->
    <header class="sticky top-0 z-10 border-b border-slate-200 bg-background-light px-4 py-3 dark:border-slate-800 dark:bg-background-dark">
      <h1 class="text-center text-lg font-bold text-slate-900 dark:text-white">消息</h1>
    </header>

    <!-- Conversations List -->
    <main class="flex-1 pb-24">
      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-12">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>

      <!-- Conversations -->
      <div v-else-if="conversations.length > 0">
        <div
          v-for="conv in conversations"
          :key="conv.task_id"
          @click="goToChat(conv.task_id)"
          class="flex cursor-pointer items-center gap-4 border-b border-slate-200 bg-white p-4 hover:bg-slate-50 dark:border-slate-800 dark:bg-background-dark dark:hover:bg-slate-900/50"
        >
          <!-- Avatar -->
          <div class="relative">
            <div
              class="h-12 w-12 rounded-full bg-slate-300 bg-cover bg-center dark:bg-slate-700"
              :style="conv.other_user_avatar ? `background-image: url(${API_URL}${conv.other_user_avatar})` : ''"
            >
              <span v-if="!conv.other_user_avatar" class="flex h-full items-center justify-center text-base font-bold text-slate-600 dark:text-slate-300">
                {{ conv.other_user_name?.[0]?.toUpperCase() }}
              </span>
            </div>
            <!-- Unread Badge -->
            <div v-if="conv.unread_count > 0" class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {{ conv.unread_count > 9 ? '9+' : conv.unread_count }}
            </div>
          </div>

          <!-- Content -->
          <div class="min-w-0 flex-1">
            <div class="flex items-baseline justify-between">
              <p class="truncate font-semibold text-slate-900 dark:text-white">{{ conv.other_user_name }}</p>
              <p class="ml-2 flex-shrink-0 text-xs text-slate-500 dark:text-slate-400">
                {{ conv.last_message_time ? formatTime(conv.last_message_time) : '' }}
              </p>
            </div>
            <p class="mt-1 truncate text-sm text-slate-600 dark:text-slate-400">
              关于: {{ conv.task_title }}
            </p>
            <p class="mt-1 truncate text-sm text-slate-500 dark:text-slate-500">
              {{ conv.last_message || '暂无消息' }}
            </p>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="flex flex-col items-center justify-center py-12 text-center">
        <span class="material-symbols-outlined text-6xl text-slate-400 dark:text-slate-600">chat_bubble</span>
        <p class="mt-4 text-lg font-semibold text-slate-800 dark:text-slate-200">还没有消息</p>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">接取任务后即可开始对话</p>
      </div>
    </main>

    <!-- Bottom Navigation -->
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { messagesApi } from '@/api/messages';
import { useSocketStore } from '@/stores/socket';
import { API_URL } from '@/api/config';
import type { Conversation } from '@/types';
import BottomNav from '@/components/BottomNav.vue';

const router = useRouter();
const socketStore = useSocketStore();

const conversations = ref<Conversation[]>([]);
const loading = ref(false);

async function loadConversations() {
  loading.value = true;
  try {
    const response = await messagesApi.getConversations();
    conversations.value = response.conversations;
  } catch (error) {
    console.error('Failed to load conversations:', error);
  } finally {
    loading.value = false;
  }
}

function goToChat(taskId: string) {
  router.push(`/messages/${taskId}`);
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString('zh-CN');
}

function handleNewMessage() {
  loadConversations();
}

onMounted(() => {
  loadConversations();

  // Listen for new messages
  socketStore.onNewMessage(handleNewMessage);
});

onUnmounted(() => {
  socketStore.offNewMessage(handleNewMessage);
});
</script>

