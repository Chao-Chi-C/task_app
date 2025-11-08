<template>
  <div class="relative flex h-screen w-full flex-col items-center justify-center bg-background-light p-4 dark:bg-background-dark">
    <!-- Logo -->
    <div class="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
      <span class="material-symbols-outlined fill-icon text-4xl text-white">task_alt</span>
    </div>

    <!-- Title -->
    <div class="mb-8 w-full max-w-sm text-center">
      <h1 class="text-3xl font-bold text-slate-900 dark:text-white">欢迎回来</h1>
      <p class="mt-2 text-base text-slate-600 dark:text-slate-400">登录你的账户继续使用</p>
    </div>

    <!-- Form -->
    <div class="w-full max-w-sm">
      <form @submit.prevent="handleLogin" class="flex flex-col gap-4">
        <!-- Username/Email -->
        <label class="flex w-full flex-col">
          <p class="pb-2 text-base font-medium text-slate-800 dark:text-white">用户名或邮箱</p>
          <input
            v-model="usernameOrEmail"
            type="text"
            class="h-14 w-full rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            placeholder="输入用户名或邮箱"
            required
          />
        </label>

        <!-- Password -->
        <label class="flex w-full flex-col">
          <p class="pb-2 text-base font-medium text-slate-800 dark:text-white">密码</p>
          <div class="relative">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="h-14 w-full rounded-lg border border-slate-300 bg-white px-4 pr-12 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
              placeholder="输入密码"
              required
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            >
              <span class="material-symbols-outlined text-2xl">
                {{ showPassword ? 'visibility_off' : 'visibility' }}
              </span>
            </button>
          </div>
        </label>

        <!-- Error Message -->
        <div v-if="error" class="rounded-lg bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {{ error }}
        </div>

        <!-- Login Button -->
        <button
          type="submit"
          :disabled="loading"
          class="mt-2 flex h-14 w-full items-center justify-center rounded-lg bg-primary px-6 text-base font-medium text-white shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
        >
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>

      <!-- Sign Up Link -->
      <div class="mt-8 text-center">
        <p class="text-slate-600 dark:text-slate-400">
          还没有账户？
          <router-link to="/register" class="font-medium text-primary hover:underline">立即注册</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const usernameOrEmail = ref('');
const password = ref('');
const showPassword = ref(false);
const loading = ref(false);
const error = ref('');

async function handleLogin() {
  if (!usernameOrEmail.value || !password.value) {
    error.value = '请填写所有字段';
    return;
  }

  loading.value = true;
  error.value = '';

  const result = await authStore.login(usernameOrEmail.value, password.value);

  loading.value = false;

  if (result.success) {
    router.push('/');
  } else {
    error.value = result.error || '登录失败';
  }
}
</script>

