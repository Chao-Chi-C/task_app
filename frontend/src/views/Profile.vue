<template>
  <div class="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background-light dark:bg-background-dark">
    <!-- Header -->
    <header class="border-b border-slate-200 bg-background-light px-4 py-3 dark:border-slate-800 dark:bg-background-dark">
      <h1 class="text-center text-lg font-bold text-slate-900 dark:text-white">我的</h1>
    </header>

    <!-- Profile Info -->
    <div class="border-b border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-background-dark">
      <div class="flex items-center gap-4">
        <div class="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center">
          <span class="text-2xl font-bold text-primary">
            {{ user?.username?.[0]?.toUpperCase() }}
          </span>
        </div>
        <div class="flex-1">
          <p class="text-xl font-bold text-slate-900 dark:text-white">{{ user?.username }}</p>
          <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">{{ user?.email }}</p>
        </div>
      </div>
    </div>

    <!-- Menu Items -->
    <main class="flex-1 pb-24">
      <div class="mt-4 space-y-2 px-4">
        <!-- Stats -->
        <div class="rounded-lg bg-white p-4 dark:bg-slate-900/50">
          <p class="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">统计</p>
          <div class="grid grid-cols-3 gap-4">
            <div class="text-center">
              <p class="text-2xl font-bold text-primary">{{ stats.published }}</p>
              <p class="mt-1 text-xs text-slate-600 dark:text-slate-400">已发布</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-primary">{{ stats.accepted }}</p>
              <p class="mt-1 text-xs text-slate-600 dark:text-slate-400">已接取</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-primary">{{ stats.completed }}</p>
              <p class="mt-1 text-xs text-slate-600 dark:text-slate-400">已完成</p>
            </div>
          </div>
        </div>

        <!-- Settings -->
        <div class="rounded-lg bg-white dark:bg-slate-900/50">
          <button
            class="flex w-full items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-slate-600 dark:text-slate-400">person</span>
              <span class="text-base font-medium text-slate-900 dark:text-white">个人信息</span>
            </div>
            <span class="material-symbols-outlined text-slate-400">chevron_right</span>
          </button>

          <button
            @click="toggleDarkMode"
            class="flex w-full items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-slate-600 dark:text-slate-400">dark_mode</span>
              <span class="text-base font-medium text-slate-900 dark:text-white">深色模式</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-slate-500 dark:text-slate-400">
                {{ isDarkMode ? '开' : '关' }}
              </span>
              <span class="material-symbols-outlined text-slate-400">chevron_right</span>
            </div>
          </button>

          <button
            class="flex w-full items-center justify-between p-4"
          >
            <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-slate-600 dark:text-slate-400">help</span>
              <span class="text-base font-medium text-slate-900 dark:text-white">帮助与反馈</span>
            </div>
            <span class="material-symbols-outlined text-slate-400">chevron_right</span>
          </button>
        </div>

        <!-- About -->
        <div class="rounded-lg bg-white p-4 dark:bg-slate-900/50">
          <p class="text-sm text-slate-600 dark:text-slate-400">版本 1.0.0</p>
          <p class="mt-2 text-xs text-slate-500 dark:text-slate-500">任务协作平台 © 2024</p>
        </div>

        <!-- Logout -->
        <button
          @click="handleLogout"
          class="w-full rounded-lg bg-red-500 py-3 text-base font-semibold text-white hover:bg-red-600"
        >
          退出登录
        </button>
      </div>
    </main>

    <!-- Bottom Navigation -->
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { tasksApi } from '@/api/tasks';
import BottomNav from '@/components/BottomNav.vue';

const router = useRouter();
const authStore = useAuthStore();

const user = computed(() => authStore.user);
const isDarkMode = ref(document.documentElement.classList.contains('dark'));

const stats = ref({
  published: 0,
  accepted: 0,
  completed: 0,
});

async function loadStats() {
  try {
    const [published, accepted] = await Promise.all([
      tasksApi.getMyPublishedTasks(),
      tasksApi.getMyAcceptedTasks(),
    ]);

    stats.value.published = published.tasks.length;
    stats.value.accepted = accepted.tasks.length;
    stats.value.completed = [
      ...published.tasks,
      ...accepted.tasks,
    ].filter((t) => t.status === 'completed').length;
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
}

function toggleDarkMode() {
  isDarkMode.value = !isDarkMode.value;
  if (isDarkMode.value) {
    document.documentElement.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }
}

function handleLogout() {
  if (confirm('确定要退出登录吗？')) {
    authStore.logout();
    router.push('/login');
  }
}

onMounted(() => {
  loadStats();
});
</script>

