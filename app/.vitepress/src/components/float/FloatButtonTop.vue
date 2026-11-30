<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { OIcon } from '@opensig/opendesign';

import IconTop from '~icons/app/icon-top.svg';

import { scrollToTop } from '@/utils/common';

const props = defineProps<{ scroller?: HTMLElement }>();

const showBackTop = ref(false);
const oscrollerDom = ref<HTMLElement>();

const onScroll = () => {
  showBackTop.value = (oscrollerDom.value?.scrollTop ?? 0) > document.body.clientHeight;
};

const bindScroller = (el?: HTMLElement | null) => {
  if (oscrollerDom.value === el) return;
  oscrollerDom.value?.removeEventListener('scroll', onScroll);
  oscrollerDom.value = el ?? undefined;
  oscrollerDom.value?.addEventListener('scroll', onScroll);
  onScroll();
};

// scroller 由 ODocLayout 在 onMounted 后通过插槽传出，需 watch 接住
watch(
  () => props.scroller,
  (el) => {
    if (el) {
      bindScroller(el);
    }
  }
);

onMounted(() => {
  if (props.scroller) {
    bindScroller(props.scroller);
  } else {
    bindScroller(document.querySelector('.ly-main > .o-scroller > .o-scroller-container'));
  }
});

onBeforeUnmount(() => {
  oscrollerDom.value?.removeEventListener('scroll', onScroll);
});

const topTop = () => {
  if (!showBackTop.value) {
    return;
  }

  if (oscrollerDom.value) {
    oscrollerDom.value.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    scrollToTop(0);
  }
};
</script>

<template>
  <div class="float-btn-top" :class="{ 'float-btn-top-hidden': !showBackTop }" @click="topTop">
    <OIcon class="icon-top">
      <IconTop />
    </OIcon>
  </div>
</template>

<style lang="scss" scoped>
.float-btn-top {
  display: flex;
  flex-direction: column;
  padding: 12px;
  margin-top: 12px;
  background-color: var(--o-color-fill2);
  border-radius: var(--o-radius-xs);
  box-shadow: var(--o-shadow-2);
  color: var(--o-color-info1);
  cursor: pointer;

  @include respond('<=laptop') {
    padding: 8px;
  }

  @include respond('phone') {
    margin-top: 8px;
  }
}

.float-btn-top-hidden {
  opacity: 0;
  cursor: default;
}

@include in-dark {
  .float-btn-top {
    border: 1px solid var(--o-color-control4);
  }
}

.icon-top {
  font-size: var(--o-font_size-h2);
}
</style>
