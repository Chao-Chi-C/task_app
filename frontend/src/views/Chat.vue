<template>
  <div class="relative mx-auto flex h-screen w-full max-w-md flex-col bg-background-light dark:bg-background-dark">
    <!-- Header -->
    <header class="flex items-center justify-between border-b border-slate-200 bg-background-light px-4 py-3 dark:border-slate-800 dark:bg-background-dark">
      <button @click="$router.back()" class="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 dark:text-slate-400">
        <span class="material-symbols-outlined text-2xl">arrow_back</span>
      </button>
      <div class="flex-1 text-center">
        <p class="font-semibold text-slate-900 dark:text-white">{{ otherUserName }}</p>
        <p class="text-xs text-slate-500 dark:text-slate-400">{{ taskTitle }}</p>
      </div>
      <button @click="goToTaskDetail" class="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 dark:text-slate-400">
        <span class="material-symbols-outlined text-2xl">info</span>
      </button>
    </header>

    <!-- Messages -->
    <main ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-3">
      <div v-if="loading" class="flex items-center justify-center py-12">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>

      <div v-else-if="messages.length > 0">
        <div
          v-for="msg in messages"
          :key="msg.id"
          :class="[
            'flex',
            msg.sender_id === currentUserId ? 'justify-end' : 'justify-start',
          ]"
        >
          <div
            :class="[
              'max-w-[75%] rounded-2xl px-4 py-2',
              msg.sender_id === currentUserId
                ? 'bg-primary text-white'
                : 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white',
            ]"
          >
            <p class="whitespace-pre-wrap break-words text-sm leading-relaxed">{{ msg.content }}</p>
            <p
              :class="[
                'mt-1 text-xs',
                msg.sender_id === currentUserId
                  ? 'text-white/70'
                  : 'text-slate-500 dark:text-slate-400',
              ]"
            >
              {{ formatTime(msg.created_at) }}
            </p>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center justify-center py-12 text-center">
        <span class="material-symbols-outlined text-6xl text-slate-400 dark:text-slate-600">forum</span>
        <p class="mt-4 text-lg font-semibold text-slate-800 dark:text-slate-200">开始对话</p>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">发送第一条消息</p>
      </div>
    </main>

    <!-- Input -->
    <footer class="border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-background-dark">
      <form @submit.prevent="sendMessage" class="flex items-end gap-2">
        <textarea
          v-model="messageInput"
          @keydown.enter.exact.prevent="sendMessage"
          placeholder="输入消息..."
          class="flex-1 resize-none rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          rows="1"
          maxlength="1000"
        ></textarea>
        <button
          type="submit"
          :disabled="!messageInput.trim() || sending"
          class="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white disabled:opacity-50"
        >
          <span class="material-symbols-outlined">send</span>
        </button>
      </form>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { messagesApi } from '@/api/messages';
import { tasksApi } from '@/api/tasks';
import { useAuthStore } from '@/stores/auth';
import { useSocketStore } from '@/stores/socket';
import type { Message, Task } from '@/types';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const socketStore = useSocketStore();

const taskId = computed(() => route.params.taskId as string);
const messages = ref<Message[]>([]);
const messageInput = ref('');
const loading = ref(false);
const sending = ref(false);
const messagesContainer = ref<HTMLElement>();
const task = ref<Task | null>(null);

const currentUserId = computed(() => authStore.user?.id);
const otherUserId = computed(() => {
  if (!task.value) return '';
  return task.value.publisher_id === currentUserId.value
    ? task.value.acceptor_id
    : task.value.publisher_id;
});
const otherUserName = computed(() => {
  if (!task.value) return '';
  return task.value.publisher_id === currentUserId.value
    ? task.value.acceptor_name
    : task.value.publisher_name;
});
const taskTitle = computed(() => task.value?.title || '');

async function loadTask() {
  try {
    const response = await tasksApi.getTaskDetail(taskId.value);
    task.value = response.task;
  } catch (error) {
    console.error('Failed to load task:', error);
  }
}

async function loadMessages() {
  loading.value = true;
  try {
    const response = await messagesApi.getTaskMessages(taskId.value);
    messages.value = response.messages;
    await nextTick();
    scrollToBottom();
  } catch (error) {
    console.error('Failed to load messages:', error);
  } finally {
    loading.value = false;
  }
}

async function sendMessage() {
  if (!messageInput.value.trim() || sending.value || !otherUserId.value) return;

  const content = messageInput.value.trim();
  messageInput.value = '';
  sending.value = true;

  try {
    // Send via Socket.io for real-time delivery
    socketStore.sendMessage({
      taskId: taskId.value,
      receiverId: otherUserId.value,
      content,
    });

    // Also send via API for persistence
    await messagesApi.sendMessage({
      taskId: taskId.value,
      receiverId: otherUserId.value,
      content,
    });
  } catch (error) {
    console.error('Failed to send message:', error);
    messageInput.value = content; // Restore message on error
  } finally {
    sending.value = false;
  }
}

function handleNewMessage(message: Message) {
  if (message.task_id === taskId.value) {
    messages.value.push(message);
    nextTick(() => scrollToBottom());
  }
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function goToTaskDetail() {
  router.push(`/tasks/${taskId.value}`);
}

onMounted(async () => {
  await loadTask();
  await loadMessages();

  // Join task room
  socketStore.joinTask(taskId.value);

  // Listen for new messages
  socketStore.onNewMessage(handleNewMessage);
});

onUnmounted(() => {
  // Leave task room
  socketStore.leaveTask(taskId.value);

  // Stop listening for messages
  socketStore.offNewMessage(handleNewMessage);
});

// Auto-scroll on new messages
watch(
  () => messages.value.length,
  () => {
    nextTick(() => scrollToBottom());
  }
);
</script>

