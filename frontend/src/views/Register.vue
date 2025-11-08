<template>
  <div class="relative flex min-h-screen w-full flex-col items-center justify-center bg-background-light p-4 dark:bg-background-dark">
    <!-- Logo -->
    <div class="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
      <span class="material-symbols-outlined fill-icon text-4xl text-white">task_alt</span>
    </div>

    <!-- Title -->
    <div class="mb-8 w-full max-w-sm text-center">
      <h1 class="text-3xl font-bold text-slate-900 dark:text-white">创建账户</h1>
      <p class="mt-2 text-base text-slate-600 dark:text-slate-400">加入任务协作平台</p>
    </div>

    <!-- Form -->
    <div class="w-full max-w-sm">
      <form @submit.prevent="handleRegister" class="flex flex-col gap-4">
        <!-- Username -->
        <label class="flex w-full flex-col">
          <p class="pb-2 text-base font-medium text-slate-800 dark:text-white">用户名</p>
          <input
            v-model="username"
            type="text"
            class="h-14 w-full rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            placeholder="输入用户名"
            required
            minlength="3"
          />
        </label>

        <!-- Email -->
        <label class="flex w-full flex-col">
          <p class="pb-2 text-base font-medium text-slate-800 dark:text-white">邮箱</p>
          <input
            v-model="email"
            type="email"
            class="h-14 w-full rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            placeholder="输入邮箱地址"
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
              placeholder="至少6个字符"
              required
              minlength="6"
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

        <!-- Confirm Password -->
        <label class="flex w-full flex-col">
          <p class="pb-2 text-base font-medium text-slate-800 dark:text-white">确认密码</p>
          <div class="relative">
            <input
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              class="h-14 w-full rounded-lg border border-slate-300 bg-white px-4 pr-12 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
              placeholder="再次输入密码"
              required
            />
            <button
              type="button"
              @click="showConfirmPassword = !showConfirmPassword"
              class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            >
              <span class="material-symbols-outlined text-2xl">
                {{ showConfirmPassword ? 'visibility_off' : 'visibility' }}
              </span>
            </button>
          </div>
        </label>

        <!-- Error Message -->
        <div v-if="error" class="rounded-lg bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {{ error }}
        </div>

        <!-- Register Button -->
        <button
          type="submit"
          :disabled="loading"
          class="mt-2 flex h-14 w-full items-center justify-center rounded-lg bg-primary px-6 text-base font-medium text-white shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
        >
          {{ loading ? '注册中...' : '注册' }}
        </button>
      </form>

      <!-- Login Link -->
      <div class="mt-8 text-center">
        <p class="text-slate-600 dark:text-slate-400">
          已有账户？
          <router-link to="/login" class="font-medium text-primary hover:underline">立即登录</router-link>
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

const username = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const loading = ref(false);
const error = ref('');

async function handleRegister() {
  if (!username.value || !email.value || !password.value || !confirmPassword.value) {
    error.value = '请填写所有字段';
    return;
  }

  if (password.value !== confirmPassword.value) {
    error.value = '两次输入的密码不一致';
    return;
  }

  if (password.value.length < 6) {
    error.value = '密码至少需要6个字符';
    return;
  }

  loading.value = true;
  error.value = '';

  const result = await authStore.register(username.value, email.value, password.value);

  loading.value = false;

  if (result.success) {
    router.push('/');
  } else {
    error.value = result.error || '注册失败';
  }
}
</script>

