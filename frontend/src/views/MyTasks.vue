<template>
  <div class="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background-light dark:bg-background-dark">
    <!-- Header -->
    <header class="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-background-light px-4 py-3 dark:border-slate-800 dark:bg-background-dark">
      <h1 class="text-lg font-bold text-slate-900 dark:text-white">我的任务</h1>
      <button class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-600 dark:text-slate-400">
        <span class="material-symbols-outlined text-2xl">sort</span>
      </button>
    </header>

    <!-- Tabs -->
    <div class="flex border-b border-slate-200 bg-background-light dark:border-slate-800 dark:bg-background-dark">
      <button
        @click="activeTab = 'published'"
        :class="[
          'flex flex-1 flex-col items-center justify-center border-b-[3px] pb-3 pt-4',
          activeTab === 'published' ? 'border-b-primary' : 'border-b-transparent',
        ]"
      >
        <p :class="['text-sm font-bold', activeTab === 'published' ? 'text-primary' : 'text-slate-500 dark:text-slate-400']">
          我发布的
        </p>
      </button>
      <button
        @click="activeTab = 'accepted'"
        :class="[
          'flex flex-1 flex-col items-center justify-center border-b-[3px] pb-3 pt-4',
          activeTab === 'accepted' ? 'border-b-primary' : 'border-b-transparent',
        ]"
      >
        <p :class="['text-sm font-bold', activeTab === 'accepted' ? 'text-primary' : 'text-slate-500 dark:text-slate-400']">
          我接取的
        </p>
      </button>
    </div>

    <!-- Task List -->
    <main class="flex-1 space-y-3 p-4 pb-24">
      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-12">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>

      <!-- Tasks -->
      <div v-else-if="currentTasks.length > 0">
        <div
          v-for="task in currentTasks"
          :key="task.id"
          @click="goToTaskDetail(task.id)"
          class="flex cursor-pointer items-center gap-4 rounded-lg bg-white p-4 shadow-sm dark:bg-slate-900/50"
        >
          <div
            class="h-12 w-12 flex-shrink-0 rounded-full bg-slate-300 bg-cover bg-center dark:bg-slate-700"
            :style="getAvatarStyle(task)"
          >
            <span v-if="!getAvatarUrl(task)" class="flex h-full items-center justify-center text-base font-bold text-slate-600 dark:text-slate-300">
              {{ getOtherUserName(task)?.[0]?.toUpperCase() }}
            </span>
          </div>

          <div class="flex-1">
            <p class="font-semibold text-slate-900 dark:text-white">{{ task.title }}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">
              {{ activeTab === 'published' ? (task.acceptor_name || '暂无接取者') : task.publisher_name }}
            </p>
            <p class="mt-1 text-xs text-slate-400">{{ formatTime(task.updated_at) }}</p>
          </div>

          <div
            :class="[
              'flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium',
              task.status === 'open'
                ? 'bg-orange-400/20 text-orange-500 dark:text-orange-400'
                : task.status === 'accepted'
                ? 'bg-blue-400/20 text-blue-500 dark:text-blue-400'
                : 'bg-green-400/20 text-green-500 dark:text-green-400',
            ]"
          >
            <div
              :class="[
                'h-2 w-2 rounded-full',
                task.status === 'open'
                  ? 'bg-orange-400'
                  : task.status === 'accepted'
                  ? 'bg-blue-400'
                  : 'bg-green-400',
              ]"
            ></div>
            <span>{{ getStatusText(task.status) }}</span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 p-12 text-center dark:border-slate-800">
        <span class="material-symbols-outlined text-5xl text-slate-400 dark:text-slate-600">assignment</span>
        <p class="mt-4 font-semibold text-slate-800 dark:text-slate-200">
          {{ activeTab === 'published' ? '还没有发布任务' : '还没有接取任务' }}
        </p>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {{ activeTab === 'published' ? '点击下方 + 按钮发布新任务' : '去任务广场找找感兴趣的任务吧' }}
        </p>
      </div>
    </main>

    <!-- Bottom Navigation -->
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { tasksApi } from '@/api/tasks';
import { API_URL } from '@/api/config';
import type { Task } from '@/types';
import BottomNav from '@/components/BottomNav.vue';

const router = useRouter();

const activeTab = ref<'published' | 'accepted'>('published');
const publishedTasks = ref<Task[]>([]);
const acceptedTasks = ref<Task[]>([]);
const loading = ref(false);

const currentTasks = computed(() => {
  return activeTab.value === 'published' ? publishedTasks.value : acceptedTasks.value;
});

async function loadTasks() {
  loading.value = true;
  try {
    if (activeTab.value === 'published') {
      const response = await tasksApi.getMyPublishedTasks();
      publishedTasks.value = response.tasks;
    } else {
      const response = await tasksApi.getMyAcceptedTasks();
      acceptedTasks.value = response.tasks;
    }
  } catch (error) {
    console.error('Failed to load tasks:', error);
  } finally {
    loading.value = false;
  }
}

function goToTaskDetail(id: string) {
  router.push(`/tasks/${id}`);
}

function getAvatarUrl(task: Task) {
  if (activeTab.value === 'published') {
    return task.acceptor_avatar;
  } else {
    return task.publisher_avatar;
  }
}

function getAvatarStyle(task: Task) {
  const url = getAvatarUrl(task);
  return url ? `background-image: url(${API_URL}${url})` : '';
}

function getOtherUserName(task: Task) {
  if (activeTab.value === 'published') {
    return task.acceptor_name;
  } else {
    return task.publisher_name;
  }
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (hours < 1) return '刚刚';
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString('zh-CN');
}

function getStatusText(status: string) {
  const statusMap: Record<string, string> = {
    open: '待接取',
    accepted: '进行中',
    completed: '已完成',
  };
  return statusMap[status] || status;
}

watch(activeTab, () => {
  loadTasks();
});

onMounted(() => {
  loadTasks();
});
</script>

