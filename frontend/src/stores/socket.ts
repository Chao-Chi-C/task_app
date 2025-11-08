import { defineStore } from 'pinia';
import { ref } from 'vue';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '@/api/config';
import type { Message } from '@/types';

export const useSocketStore = defineStore('socket', () => {
  const socket = ref<Socket | null>(null);
  const isConnected = ref(false);

  function connect(token: string) {
    if (socket.value?.connected) {
      return;
    }

    socket.value = io(SOCKET_URL, {
      auth: { token },
    });

    socket.value.on('connect', () => {
      isConnected.value = true;
      console.log('✅ Socket connected');
    });

    socket.value.on('disconnect', () => {
      isConnected.value = false;
      console.log('❌ Socket disconnected');
    });

    socket.value.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
  }

  function disconnect() {
    if (socket.value) {
      socket.value.disconnect();
      socket.value = null;
      isConnected.value = false;
    }
  }

  function joinTask(taskId: string) {
    socket.value?.emit('join_task', taskId);
  }

  function leaveTask(taskId: string) {
    socket.value?.emit('leave_task', taskId);
  }

  function sendMessage(data: { taskId: string; receiverId: string; content: string }) {
    socket.value?.emit('send_message', data);
  }

  function onNewMessage(callback: (message: Message) => void) {
    socket.value?.on('new_message', callback);
  }

  function offNewMessage(callback: (message: Message) => void) {
    socket.value?.off('new_message', callback);
  }

  function onNewNotification(callback: (notification: any) => void) {
    socket.value?.on('new_notification', callback);
  }

  function offNewNotification(callback: (notification: any) => void) {
    socket.value?.off('new_notification', callback);
  }

  function emitTyping(taskId: string, receiverId: string) {
    socket.value?.emit('typing', { taskId, receiverId });
  }

  function emitStopTyping(taskId: string, receiverId: string) {
    socket.value?.emit('stop_typing', { taskId, receiverId });
  }

  return {
    socket,
    isConnected,
    connect,
    disconnect,
    joinTask,
    leaveTask,
    sendMessage,
    onNewMessage,
    offNewMessage,
    onNewNotification,
    offNewNotification,
    emitTyping,
    emitStopTyping,
  };
});

