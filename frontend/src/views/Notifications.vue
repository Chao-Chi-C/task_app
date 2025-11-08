<template>
  <div class="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background-light dark:bg-background-dark">
    <!-- Header -->
    <header class="flex items-center justify-between border-b border-slate-200 bg-background-light p-4 pb-2 dark:border-slate-800 dark:bg-background-dark">
      <div class="w-12"></div>
      <h1 class="flex-1 text-center text-lg font-bold text-slate-900 dark:text-white">通知</h1>
      <button
        @click="markAllAsRead"
        class="shrink-0 text-sm font-medium text-primary"
      >
        全部已读
      </button>
    </header>

    <!-- Filter Chips -->
    <div class="flex gap-3 overflow-x-auto whitespace-nowrap bg-background-light p-4 hide-scrollbar dark:bg-background-dark">
      <button
        v-for="filter in filters"
        :key="filter.value"
        @click="selectedFilter = filter.value"
        :class="[
          'flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-full px-4',
          selectedFilter === filter.value
            ? 'bg-primary text-white'
            : 'bg-gray-200 text-gray-800 dark:bg-gray-700/60 dark:text-gray-300',
        ]"
      >
        <p class="text-sm font-medium">{{ filter.label }}</p>
      </button>
    </div>

    <!-- Notifications List -->
    <main class="flex-1 space-y-2 px-4 pb-24">
      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-12">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>

      <!-- Notifications -->
      <div v-else-if="filteredNotifications.length > 0">
        <!-- Group by date -->
        <div v-for="group in groupedNotifications" :key="group.date">
          <h2 class="pb-2 pt-4 text-sm font-bold uppercase text-gray-500 dark:text-gray-400">{{ group.date }}</h2>

          <div
            v-for="notif in group.notifications"
            :key="notif.id"
            @click="handleNotificationClick(notif)"
            class="flex cursor-pointer items-center gap-4 rounded-xl bg-white p-3 dark:bg-gray-800/50"
          >
            <!-- Icon -->
            <div
              :class="[
                'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
                getNotificationColor(notif.type),
              ]"
            >
              <span class="material-symbols-outlined" :class="getNotificationIconColor(notif.type)">
                {{ getNotificationIcon(notif.type) }}
              </span>
            </div>

            <!-- Content -->
            <div class="min-w-0 flex-1">
              <p class="line-clamp-2 text-base font-medium leading-normal text-gray-900 dark:text-white">
                {{ notif.content }}
              </p>
              <p v-if="notif.task_title" class="mt-1 truncate text-sm text-gray-600 dark:text-gray-400">
                任务: {{ notif.task_title }}
              </p>
              <p class="mt-1 text-sm font-normal leading-normal text-gray-500 dark:text-gray-400">
                {{ formatTime(notif.created_at) }}
              </p>
            </div>

            <!-- Unread Indicator -->
            <div class="flex w-7 shrink-0 items-center justify-center">
              <div v-if="!notif.is_read" class="h-2 w-2 rounded-full bg-red-500"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="flex flex-col items-center justify-center py-12 text-center">
        <span class="material-symbols-outlined text-6xl text-slate-400 dark:text-slate-600">notifications</span>
        <p class="mt-4 text-lg font-semibold text-slate-800 dark:text-slate-200">没有通知</p>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">暂时没有新的通知消息</p>
      </div>
    </main>

    <!-- Bottom Navigation -->
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { notificationsApi } from '@/api/notifications';
import { useSocketStore } from '@/stores/socket';
import type { Notification } from '@/types';
import BottomNav from '@/components/BottomNav.vue';

const router = useRouter();
const socketStore = useSocketStore();

const notifications = ref<Notification[]>([]);
const loading = ref(false);
const selectedFilter = ref('all');

const filters = [
  { label: '全部', value: 'all' },
  { label: '未读', value: 'unread' },
  { label: '提及', value: 'mentions' },
];

const filteredNotifications = computed(() => {
  if (selectedFilter.value === 'unread') {
    return notifications.value.filter((n) => !n.is_read);
  }
  return notifications.value;
});

const groupedNotifications = computed(() => {
  const groups: { date: string; notifications: Notification[] }[] = [];
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const todayStr = 'Today';
  const yesterdayStr = 'Yesterday';

  filteredNotifications.value.forEach((notif) => {
    const notifDate = new Date(notif.created_at);
    let dateLabel: string;

    if (isSameDay(notifDate, today)) {
      dateLabel = todayStr;
    } else if (isSameDay(notifDate, yesterday)) {
      dateLabel = yesterdayStr;
    } else {
      dateLabel = notifDate.toLocaleDateString('zh-CN');
    }

    let group = groups.find((g) => g.date === dateLabel);
    if (!group) {
      group = { date: dateLabel, notifications: [] };
      groups.push(group);
    }
    group.notifications.push(notif);
  });

  return groups;
});

function isSameDay(date1: Date, date2: Date) {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

async function loadNotifications() {
  loading.value = true;
  try {
    const response = await notificationsApi.getNotifications();
    notifications.value = response.notifications;
  } catch (error) {
    console.error('Failed to load notifications:', error);
  } finally {
    loading.value = false;
  }
}

async function markAllAsRead() {
  try {
    await notificationsApi.markAllAsRead();
    notifications.value.forEach((n) => (n.is_read = true));
  } catch (error) {
    console.error('Failed to mark all as read:', error);
  }
}

async function handleNotificationClick(notif: Notification) {
  // Mark as read
  if (!notif.is_read) {
    try {
      await notificationsApi.markAsRead(notif.id);
      notif.is_read = true;
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  }

  // Navigate to related task
  if (notif.related_task_id) {
    router.push(`/tasks/${notif.related_task_id}`);
  }
}

function getNotificationIcon(type: string) {
  const iconMap: Record<string, string> = {
    task_accepted: 'hourglass_top',
    task_completed: 'task_alt',
    new_message: 'chat_bubble',
  };
  return iconMap[type] || 'notifications';
}

function getNotificationColor(type: string) {
  const colorMap: Record<string, string> = {
    task_accepted: 'bg-yellow-400/20 dark:bg-yellow-500/30',
    task_completed: 'bg-green-400/20 dark:bg-green-500/30',
    new_message: 'bg-blue-400/20 dark:bg-blue-500/30',
  };
  return colorMap[type] || 'bg-gray-400/20 dark:bg-gray-500/30';
}

function getNotificationIconColor(type: string) {
  const colorMap: Record<string, string> = {
    task_accepted: 'text-yellow-600 dark:text-yellow-400',
    task_completed: 'text-green-600 dark:text-green-400',
    new_message: 'text-blue-600 dark:text-blue-400',
  };
  return colorMap[type] || 'text-gray-600 dark:text-gray-400';
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function handleNewNotification() {
  loadNotifications();
}

onMounted(() => {
  loadNotifications();

  // Listen for new notifications
  socketStore.onNewNotification(handleNewNotification);
});

onUnmounted(() => {
  socketStore.offNewNotification(handleNewNotification);
});
</script>

