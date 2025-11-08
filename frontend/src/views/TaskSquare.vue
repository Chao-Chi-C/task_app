<template>
  <div class="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background-light dark:bg-background-dark">
    <!-- Header -->
    <header class="sticky top-0 z-10 bg-background-light pt-4 dark:bg-background-dark">
      <div class="flex items-center justify-between px-4 pb-2">
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">任务广场</h1>
      </div>

      <!-- Search Bar -->
      <div class="flex items-center gap-2 px-4 py-3">
        <label class="flex h-12 w-full flex-col">
          <div class="flex h-full w-full flex-1 items-stretch rounded-lg">
            <div class="flex items-center justify-center rounded-l-lg border-r-0 border-slate-300 bg-slate-200 pl-4 text-slate-500 dark:border-slate-700 dark:bg-[#233648] dark:text-[#92adc9]">
              <span class="material-symbols-outlined">search</span>
            </div>
            <input
              v-model="searchQuery"
              @input="handleSearch"
              class="h-full min-w-0 flex-1 rounded-r-lg border-l-0 border-slate-300 bg-slate-200 px-4 pl-2 text-base text-slate-900 placeholder:text-slate-500 focus:border-primary focus:outline-0 focus:ring-0 dark:border-slate-700 dark:bg-[#233648] dark:text-white dark:placeholder:text-[#92adc9]"
              placeholder="搜索任务..."
            />
          </div>
        </label>
        <button
          @click="showFilters = !showFilters"
          class="flex h-12 w-12 min-w-12 cursor-pointer items-center justify-center rounded-lg bg-slate-200 text-slate-600 dark:bg-[#233648] dark:text-white"
        >
          <span class="material-symbols-outlined">tune</span>
        </button>
      </div>

      <!-- Category Filters -->
      <div v-if="showFilters" class="hide-scrollbar flex gap-2 overflow-x-auto px-4 pb-3">
        <button
          v-for="cat in categories"
          :key="cat.value"
          @click="selectedCategory = cat.value"
          :class="[
            'h-8 shrink-0 rounded-full px-4 text-sm font-medium',
            selectedCategory === cat.value
              ? 'bg-primary text-white'
              : 'bg-slate-200 text-slate-800 dark:bg-[#233648] dark:text-white',
          ]"
        >
          {{ cat.label }}
        </button>
      </div>
    </header>

    <!-- Task Feed -->
    <main class="flex-1 space-y-2 pb-24 pt-2">
      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-12">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>

      <!-- Tasks -->
      <div v-else-if="tasks.length > 0">
        <div
          v-for="task in tasks"
          :key="task.id"
          @click="goToTaskDetail(task.id)"
          class="flex cursor-pointer flex-col gap-3 bg-slate-100 p-4 dark:bg-[#111a22]"
        >
          <!-- Publisher Info -->
          <div class="flex items-center gap-3">
            <div
              class="h-10 w-10 rounded-full bg-slate-300 bg-cover bg-center dark:bg-slate-700"
              :style="task.publisher_avatar ? `background-image: url(${API_URL}${task.publisher_avatar})` : ''"
            >
              <span v-if="!task.publisher_avatar" class="flex h-full items-center justify-center text-sm text-slate-600 dark:text-slate-300">
                {{ task.publisher_name?.[0]?.toUpperCase() }}
              </span>
            </div>
            <div class="flex flex-col">
              <p class="text-base font-medium text-slate-900 dark:text-white">{{ task.publisher_name }}</p>
              <p class="text-xs text-slate-500 dark:text-[#92adc9]">{{ formatTime(task.created_at) }}</p>
            </div>
          </div>

          <!-- Task Content -->
          <div class="flex flex-col gap-2">
            <p class="text-lg font-bold text-slate-900 dark:text-white">{{ task.title }}</p>
            <p class="line-clamp-2 text-sm text-slate-600 dark:text-[#92adc9]">{{ task.description }}</p>
          </div>

          <!-- Task Images -->
          <div v-if="task.images && task.images.length > 0" class="flex gap-2 overflow-x-auto hide-scrollbar">
            <img
              v-for="(img, idx) in task.images.slice(0, 3)"
              :key="idx"
              :src="`${API_URL}${img}`"
              class="h-24 w-24 rounded-lg object-cover"
            />
          </div>

          <!-- Tags and Status -->
          <div class="flex items-center justify-between">
            <div class="flex gap-2 overflow-x-auto hide-scrollbar">
              <div
                v-if="task.category"
                class="flex h-8 shrink-0 items-center justify-center rounded-full bg-primary/20 px-4 dark:bg-[#233648]"
              >
                <p class="text-sm font-medium text-primary dark:text-white">{{ task.category }}</p>
              </div>
              <div
                v-for="tag in task.tags.slice(0, 2)"
                :key="tag"
                class="flex h-8 shrink-0 items-center justify-center rounded-full bg-primary/20 px-4 dark:bg-[#233648]"
              >
                <p class="text-sm font-medium text-primary dark:text-white">{{ tag }}</p>
              </div>
            </div>

            <!-- Status Badge -->
            <div
              :class="[
                'shrink-0 rounded-lg px-3 py-1',
                task.status === 'open'
                  ? 'bg-green-500/20 dark:bg-green-500/30'
                  : task.status === 'accepted'
                  ? 'bg-yellow-500/20 dark:bg-yellow-500/30'
                  : 'bg-gray-500/20 dark:bg-gray-500/30',
              ]"
            >
              <p
                :class="[
                  'text-xs font-semibold',
                  task.status === 'open'
                    ? 'text-green-700 dark:text-green-300'
                    : task.status === 'accepted'
                    ? 'text-yellow-700 dark:text-yellow-300'
                    : 'text-gray-700 dark:text-gray-300',
                ]"
              >
                {{ getStatusText(task.status) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="flex flex-col items-center justify-center py-12 text-center">
        <span class="material-symbols-outlined text-6xl text-slate-400 dark:text-slate-600">search_off</span>
        <p class="mt-4 text-lg font-semibold text-slate-800 dark:text-slate-200">没有找到任务</p>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">尝试调整筛选条件</p>
      </div>
    </main>

    <!-- Bottom Navigation -->
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { tasksApi } from '@/api/tasks';
import { API_URL } from '@/api/config';
import type { Task } from '@/types';
import BottomNav from '@/components/BottomNav.vue';

const router = useRouter();

const tasks = ref<Task[]>([]);
const loading = ref(false);
const searchQuery = ref('');
const showFilters = ref(false);
const selectedCategory = ref('');

const categories = [
  { label: '全部', value: '' },
  { label: '设计', value: '设计' },
  { label: '开发', value: '开发' },
  { label: '写作', value: '写作' },
  { label: '户外', value: '户外' },
  { label: '生活', value: '生活' },
  { label: '其他', value: '其他' },
];

async function loadTasks() {
  loading.value = true;
  try {
    const params: any = { status: 'open', limit: 50 };
    if (selectedCategory.value) {
      params.category = selectedCategory.value;
    }
    const response = await tasksApi.getTasks(params);
    tasks.value = response.tasks;
  } catch (error) {
    console.error('Failed to load tasks:', error);
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  // Simple client-side search
  loadTasks();
}

function goToTaskDetail(id: string) {
  router.push(`/tasks/${id}`);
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
    open: '可接取',
    accepted: '进行中',
    completed: '已完成',
  };
  return statusMap[status] || status;
}

watch(selectedCategory, () => {
  loadTasks();
});

onMounted(() => {
  loadTasks();
});
</script>

