<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import { OFloatPoster } from '@opendesign-plus/components';
import { useScreen } from '@/composables/useScreen';
import { YEAR_2026 } from '@/config/urls';
import posterPc from '@/assets/category/year/float-poster-2026-pc.png';
import posterMb from '@/assets/category/year/float-poster-2026-mb.png';
import posterEnPc from '@/assets/category/year/float-poster-2026-en-pc.png';
import posterEnMb from '@/assets/category/year/float-poster-2026-en-mb.png';

const { lang } = useData();
const { gtPadV } = useScreen();

const posterImg = computed(() => {
  if (lang.value === 'en') {
    return gtPadV.value ? posterEnPc : posterEnMb;
  }
  return gtPadV.value ? posterPc : posterMb;
});
const posterHref = computed(() => `${YEAR_2026}/${lang.value || 'zh'}`);
</script>

<template>
  <OFloatPoster :img="posterImg" :href="posterHref" target="_blank" close-storage-key="summary-close" />
</template>
