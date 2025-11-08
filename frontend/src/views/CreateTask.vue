<template>
  <div class="relative mx-auto flex min-h-screen w-full max-w-md flex-col bg-background-light dark:bg-background-dark">
    <!-- Header -->
    <header class="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-background-light px-4 py-3 dark:border-slate-800 dark:bg-background-dark">
      <button @click="$router.back()" class="text-base font-medium text-slate-600 dark:text-slate-400">取消</button>
      <h1 class="text-lg font-bold text-slate-900 dark:text-white">发布任务</h1>
      <button
        @click="handleSubmit"
        :disabled="!canSubmit || submitting"
        class="text-base font-semibold text-primary disabled:opacity-50"
      >
        {{ submitting ? '发布中' : '发布' }}
      </button>
    </header>

    <!-- Form -->
    <main class="flex-1 p-4 pb-24">
      <form @submit.prevent="handleSubmit" class="flex flex-col gap-6">
        <!-- Title -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">任务标题 *</label>
          <input
            v-model="form.title"
            type="text"
            placeholder="用简短的标题描述你的任务"
            class="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            required
            maxlength="100"
          />
          <p class="mt-1 text-xs text-slate-500">{{ form.title.length }}/100</p>
        </div>

        <!-- Description -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">任务描述 *</label>
          <textarea
            v-model="form.description"
            placeholder="详细描述任务要求、交付物、时间等信息"
            class="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            rows="6"
            required
            maxlength="1000"
          ></textarea>
          <p class="mt-1 text-xs text-slate-500">{{ form.description.length }}/1000</p>
        </div>

        <!-- Category -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">分类</label>
          <select
            v-model="form.category"
            class="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">选择分类（可选）</option>
            <option value="设计">设计</option>
            <option value="开发">开发</option>
            <option value="写作">写作</option>
            <option value="户外">户外</option>
            <option value="生活">生活</option>
            <option value="其他">其他</option>
          </select>
        </div>

        <!-- Tags -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">标签</label>
          <div class="flex flex-wrap gap-2">
            <div
              v-for="tag in form.tags"
              :key="tag"
              class="flex items-center gap-1 rounded-full bg-primary/20 px-3 py-1 text-sm font-medium text-primary dark:bg-[#233648] dark:text-white"
            >
              <span>{{ tag }}</span>
              <button @click="removeTag(tag)" type="button" class="ml-1 text-primary/70 hover:text-primary">
                <span class="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
            <button
              v-if="form.tags.length < 5"
              @click="showTagInput = true"
              type="button"
              class="rounded-full border-2 border-dashed border-slate-300 px-3 py-1 text-sm font-medium text-slate-600 hover:border-primary hover:text-primary dark:border-slate-600 dark:text-slate-400"
            >
              + 添加标签
            </button>
          </div>

          <!-- Tag Input Modal -->
          <div v-if="showTagInput" class="mt-2 flex gap-2">
            <input
              v-model="newTag"
              @keyup.enter="addTag"
              type="text"
              placeholder="输入标签名称"
              class="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              maxlength="20"
            />
            <button @click="addTag" type="button" class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">
              添加
            </button>
            <button @click="showTagInput = false" type="button" class="rounded-lg bg-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:bg-slate-700 dark:text-white">
              取消
            </button>
          </div>
        </div>

        <!-- Images -->
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">图片（最多5张）</label>

          <!-- Image Preview -->
          <div class="grid grid-cols-3 gap-2">
            <div
              v-for="(img, idx) in form.imageUrls"
              :key="idx"
              class="relative aspect-square overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-700"
            >
              <img :src="`${API_URL}${img}`" class="h-full w-full object-cover" />
              <button
                @click="removeImage(idx)"
                type="button"
                class="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white"
              >
                <span class="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <!-- Upload Button -->
            <label
              v-if="form.imageUrls.length < 5"
              class="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 hover:border-primary hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-primary"
            >
              <span class="material-symbols-outlined text-3xl text-slate-400">add_photo_alternate</span>
              <span class="mt-1 text-xs text-slate-500">上传图片</span>
              <input
                type="file"
                accept="image/*"
                multiple
                @change="handleFileSelect"
                class="hidden"
              />
            </label>
          </div>

          <p class="mt-2 text-xs text-slate-500">支持 JPG, PNG, GIF，每张最大5MB</p>

          <!-- Upload Progress -->
          <div v-if="uploading" class="mt-2 flex items-center gap-2 text-sm text-primary">
            <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            <span>上传中...</span>
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="rounded-lg bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
          {{ error }}
        </div>
      </form>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { tasksApi } from '@/api/tasks';
import { uploadApi } from '@/api/upload';
import { API_URL } from '@/api/config';

const router = useRouter();

const form = ref({
  title: '',
  description: '',
  category: '',
  tags: [] as string[],
  imageUrls: [] as string[],
});

const newTag = ref('');
const showTagInput = ref(false);
const uploading = ref(false);
const submitting = ref(false);
const error = ref('');

const canSubmit = computed(() => {
  return form.value.title.trim() && form.value.description.trim();
});

function addTag() {
  const tag = newTag.value.trim();
  if (tag && !form.value.tags.includes(tag) && form.value.tags.length < 5) {
    form.value.tags.push(tag);
    newTag.value = '';
    showTagInput.value = false;
  }
}

function removeTag(tag: string) {
  form.value.tags = form.value.tags.filter((t) => t !== tag);
}

function removeImage(index: number) {
  form.value.imageUrls.splice(index, 1);
}

async function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement;
  const files = target.files;

  if (!files || files.length === 0) return;

  const remainingSlots = 5 - form.value.imageUrls.length;
  const filesToUpload = Array.from(files).slice(0, remainingSlots);

  // Validate file size
  for (const file of filesToUpload) {
    if (file.size > 5 * 1024 * 1024) {
      error.value = '图片大小不能超过5MB';
      return;
    }
  }

  uploading.value = true;
  error.value = '';

  try {
    const response = await uploadApi.uploadImages(filesToUpload);
    form.value.imageUrls.push(...response.urls);
  } catch (err: any) {
    error.value = err.response?.data?.error || '图片上传失败';
  } finally {
    uploading.value = false;
    target.value = ''; // Reset input
  }
}

async function handleSubmit() {
  if (!canSubmit.value || submitting.value) return;

  submitting.value = true;
  error.value = '';

  try {
    await tasksApi.createTask({
      title: form.value.title,
      description: form.value.description,
      category: form.value.category || undefined,
      tags: form.value.tags.length > 0 ? form.value.tags : undefined,
      imageUrls: form.value.imageUrls.length > 0 ? form.value.imageUrls : undefined,
    });

    router.push('/');
  } catch (err: any) {
    error.value = err.response?.data?.error || '发布任务失败';
  } finally {
    submitting.value = false;
  }
}
</script>

