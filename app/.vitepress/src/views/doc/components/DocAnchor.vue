<script setup lang="ts">
import { computed } from 'vue';
import { OArticleAnchor } from '@opendesign-plus/components';
import { useScreen } from '@opendesign-plus/composables';

defineProps<{ scroller?: HTMLElement }>();

const { lePad, leLaptop } = useScreen();
const targetOffset = computed(() => (leLaptop.value ? 16 : 32));
</script>

<template>
  <OArticleAnchor class="doc-anchor" id-prefix="user-content-" :size="lePad ? 'pad' : 'pc'" :max-level="3" :container="scroller" :target-offset="targetOffset" />
</template>

<style lang="scss" scoped>
.doc-anchor {
  @include respond('<=pad_v') {
    display: none;
  }
}
</style>
