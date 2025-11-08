<template>
  <div class="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background-light dark:bg-background-dark">
    <!-- Header -->
    <header class="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-background-light px-4 py-3 dark:border-slate-800 dark:bg-background-dark">
      <button @click="$router.back()" class="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 dark:text-slate-400">
        <span class="material-symbols-outlined text-2xl">arrow_back</span>
      </button>
      <h1 class="text-lg font-bold text-slate-900 dark:text-white">任务详情</h1>
      <div class="w-10"></div>
    </header>

    <!-- Content -->
    <main v-if="task" class="flex-1 pb-24">
      <!-- Publisher Info -->
      <div class="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
        <div
          class="h-12 w-12 rounded-full bg-slate-300 bg-cover bg-center dark:bg-slate-700"
          :style="task.publisher_avatar ? `background-image: url(${API_URL}${task.publisher_avatar})` : ''"
        >
          <span v-if="!task.publisher_avatar" class="flex h-full items-center justify-center text-base font-bold text-slate-600 dark:text-slate-300">
            {{ task.publisher_name?.[0]?.toUpperCase() }}
          </span>
        </div>
        <div class="flex-1">
          <p class="text-base font-semibold text-slate-900 dark:text-white">{{ task.publisher_name }}</p>
          <p class="text-sm text-slate-500 dark:text-slate-400">{{ formatTime(task.created_at) }}</p>
        </div>
        <div
          :class="[
            'rounded-lg px-3 py-1',
            task.status === 'open'
              ? 'bg-green-500/20'
              : task.status === 'accepted'
              ? 'bg-yellow-500/20'
              : 'bg-gray-500/20',
          ]"
        >
          <p
            :class="[
              'text-sm font-semibold',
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

      <!-- Task Info -->
      <div class="p-4">
        <h2 class="text-2xl font-bold text-slate-900 dark:text-white">{{ task.title }}</h2>
        <p class="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">{{ task.description }}</p>

        <!-- Images -->
        <div v-if="task.images && task.images.length > 0" class="mt-4 grid grid-cols-2 gap-2">
          <img
            v-for="(img, idx) in task.images"
            :key="idx"
            :src="`${API_URL}${img}`"
            class="h-40 w-full rounded-lg object-cover"
          />
        </div>

        <!-- Tags -->
        <div v-if="task.tags && task.tags.length > 0" class="mt-4 flex flex-wrap gap-2">
          <div
            v-for="tag in task.tags"
            :key="tag"
            class="rounded-full bg-primary/20 px-3 py-1 text-sm font-medium text-primary dark:bg-[#233648] dark:text-white"
          >
            {{ tag }}
          </div>
        </div>

        <!-- Category -->
        <div v-if="task.category" class="mt-3">
          <p class="text-sm text-slate-500 dark:text-slate-400">
            分类: <span class="font-medium text-slate-900 dark:text-white">{{ task.category }}</span>
          </p>
        </div>

        <!-- Acceptor Info (if accepted) -->
        <div v-if="task.acceptor_name" class="mt-4 rounded-lg bg-slate-100 p-4 dark:bg-slate-800/50">
          <p class="text-sm font-medium text-slate-700 dark:text-slate-300">接取者</p>
          <div class="mt-2 flex items-center gap-2">
            <div
              class="h-8 w-8 rounded-full bg-slate-300 bg-cover bg-center dark:bg-slate-700"
              :style="task.acceptor_avatar ? `background-image: url(${API_URL}${task.acceptor_avatar})` : ''"
            >
              <span v-if="!task.acceptor_avatar" class="flex h-full items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                {{ task.acceptor_name?.[0]?.toUpperCase() }}
              </span>
            </div>
            <p class="font-medium text-slate-900 dark:text-white">{{ task.acceptor_name }}</p>
          </div>
        </div>
      </div>
    </main>

    <!-- Loading -->
    <div v-else class="flex flex-1 items-center justify-center">
      <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
    </div>

    <!-- Action Buttons -->
    <div v-if="task" class="sticky bottom-0 border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-background-dark">
      <div v-if="task.status === 'open' && !isMyTask" class="flex gap-2">
        <button
          @click="handleAcceptTask"
          :disabled="accepting"
          class="flex-1 rounded-lg bg-primary py-3 text-base font-semibold text-white hover:bg-primary/90 disabled:opacity-50"
        >
          {{ accepting ? '接取中...' : '接取任务' }}
        </button>
      </div>
      <div v-else-if="task.status === 'accepted' && (isPublisher || isAcceptor)" class="flex gap-2">
        <button
          v-if="isPublisher || isAcceptor"
          @click="goToChat"
          class="flex-1 rounded-lg bg-slate-200 py-3 text-base font-semibold text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-white"
        >
          💬 开始对话
        </button>
        <button
          @click="handleCompleteTask"
          :disabled="completing"
          class="flex-1 rounded-lg bg-green-600 py-3 text-base font-semibold text-white hover:bg-green-700 disabled:opacity-50"
        >
          {{ completing ? '完成中...' : '标记完成' }}
        </button>
      </div>
      <div v-else-if="task.status === 'completed'" class="text-center">
        <p class="text-lg font-semibold text-green-600 dark:text-green-400">✓ 任务已完成</p>
      </div>
      <div v-else-if="isMyTask" class="text-center">
        <p class="text-sm text-slate-500 dark:text-slate-400">这是你发布的任务</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { tasksApi } from '@/api/tasks';
import { API_URL } from '@/api/config';
import { useAuthStore } from '@/stores/auth';
import type { Task } from '@/types';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const task = ref<Task | null>(null);
const accepting = ref(false);
const completing = ref(false);

const isMyTask = computed(() => task.value?.publisher_id === authStore.user?.id);
const isPublisher = computed(() => task.value?.publisher_id === authStore.user?.id);
const isAcceptor = computed(() => task.value?.acceptor_id === authStore.user?.id);

async function loadTask() {
  try {
    const response = await tasksApi.getTaskDetail(route.params.id as string);
    task.value = response.task;
  } catch (error) {
    console.error('Failed to load task:', error);
  }
}

async function handleAcceptTask() {
  if (!task.value) return;

  accepting.value = true;
  try {
    await tasksApi.acceptTask(task.value.id);
    await loadTask(); // Reload to get updated task
  } catch (error: any) {
    alert(error.response?.data?.error || '接取任务失败');
  } finally {
    accepting.value = false;
  }
}

async function handleCompleteTask() {
  if (!task.value) return;

  if (!confirm('确定要标记此任务为已完成吗？')) return;

  completing.value = true;
  try {
    await tasksApi.completeTask(task.value.id);
    await loadTask(); // Reload to get updated task
  } catch (error: any) {
    alert(error.response?.data?.error || '完成任务失败');
  } finally {
    completing.value = false;
  }
}

function goToChat() {
  if (task.value) {
    router.push(`/messages/${task.value.id}`);
  }
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
}

function getStatusText(status: string) {
  const statusMap: Record<string, string> = {
    open: '可接取',
    accepted: '进行中',
    completed: '已完成',
  };
  return statusMap[status] || status;
}

onMounted(() => {
  loadTask();
});
</script>

