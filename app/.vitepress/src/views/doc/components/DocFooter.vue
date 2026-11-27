<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { ODivider } from '@opensig/opendesign';

import { linksData2 } from '@/config/footer';
import { getYearByOffset } from '@/utils/common';
import { useLocale } from '@/composables/useLocale';
import { useSearchingStore } from '@/stores/common';
import { useScreen } from '@/composables/useScreen';

defineProps({
  target: {
    type: String,
    default: '_blank',
  },
});

const baseUrl = import.meta.env.VITE_MAIN_DOMAIN_URL;
const { t, locale } = useLocale();
const searchStore = useSearchingStore();
const { isPhone } = useScreen();

const isMb = computed(() => {
  return isPhone.value;
});

// 左右布局空间不足（两侧内容碰到）时切换为上下堆叠布局
const footerRef = ref<HTMLElement | null>(null);
const leftRef = ref<HTMLElement | null>(null);
const rightRef = ref<HTMLElement | null>(null);
const isStacked = ref(false);

// 左右两侧之间需保留的最小间距（px），间距不足即视为"碰到"并切换为上下布局
const MIN_HORIZONTAL_GAP = 48;
// 亚像素取整容差（px）
const PIXEL_TOLERANCE = 1;

let resizeObserver: ResizeObserver | null = null;

const checkStacked = () => {
  const footer = footerRef.value;
  const left = leftRef.value;
  const right = rightRef.value;
  if (!footer || !left || !right) {
    return;
  }
  try {
    const style = window.getComputedStyle(footer);
    const availableWidth = footer.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const requiredWidth = left.offsetWidth + right.offsetWidth + MIN_HORIZONTAL_GAP;
    isStacked.value = requiredWidth > availableWidth + PIXEL_TOLERANCE;
  } catch {
    isStacked.value = false;
  }
};

// 绑定 ResizeObserver 到 footer 及两侧内容元素
const observeAll = () => {
  const observer = resizeObserver;
  if (!observer) {
    return;
  }
  observer.disconnect();
  [footerRef, leftRef, rightRef].forEach((item) => {
    if (item.value) {
      observer.observe(item.value);
    }
  });
};

watch(locale, () => {
  nextTick(checkStacked);
});

const handleWindowResize = () => {
  checkStacked();
};

onMounted(() => {
  window.addEventListener('resize', handleWindowResize);
  try {
    resizeObserver = new ResizeObserver(checkStacked);
    observeAll();
    checkStacked();
    document.fonts?.ready.then(checkStacked);
  } catch {
    // 环境不支持 ResizeObserver 时依靠 window resize 事件兜底
  }
});

onUnmounted(() => {
  window.removeEventListener('resize', handleWindowResize);
  resizeObserver?.disconnect();
  resizeObserver = null;
});
</script>

<template>
  <div v-show="!isMb" ref="footerRef" class="app-footer-pc" :class="{ 'is-searching': searchStore.isSearching, 'is-stacked': isStacked }">
    <div ref="leftRef" class="footer-left">
      <div class="second-line">
        <span>{{ t('footer.COPY_RIGHT')!.replace('{year}', String(getYearByOffset())) }}</span>
      </div>
    </div>

    <div ref="rightRef" class="footer-right">
      <template v-for="(link, index) in linksData2[locale]" :key="link.URL">
        <a :target="target" :href="link.URL.includes('http') ? link.URL : `${baseUrl}${link.URL}`" class="link">{{ link.NAME }}</a>
        <ODivider v-if="index !== linksData2[locale].length - 1" direction="v" />
      </template>
    </div>
  </div>

  <div v-show="isMb" class="app-footer-mb">
    <div class="links">
      <template v-for="(link, index) in linksData2[locale]" :key="link.URL">
        <a :target="target" :href="link.URL.includes('http') ? link.URL : `${baseUrl}${link.URL}`" class="link">{{ link.NAME }}</a>
        <ODivider v-if="index !== linksData2[locale].length - 1" direction="v" />
      </template>
    </div>

    <div class="copyright">{{ t('footer.COPY_RIGHT')!.replace('{year}', String(getYearByOffset())) }}</div>
  </div>
</template>

<style lang="scss" scoped>
.app-footer-pc {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 0 var(--o-gap-16px);
  margin-top: -4px;
  color: var(--o-color-info3);
  @include tip1;

  @include respond('<=pad_v') {
    margin-top: 8px;
  }

  .footer-left,
  .footer-right {
    flex-shrink: 0;
    white-space: nowrap;
  }

  .footer-left {
    display: flex;
    flex-direction: column;
  }

  .second-line {
    display: flex;
    align-items: center;
    margin-top: 2px;
  }

  :deep(.o-divider) {
    --o-divider-bd-color: rgba(var(--o-black), 0.1);
  }

  a {
    color: var(--o-color-info3);

    @include hover {
      color: var(--o-color-link1);
    }
  }
}

.app-footer-pc.is-searching {
  padding-top: var(--o-gap-16px);
  padding-left: 0;
  padding-right: 0;
}

.app-footer-pc.is-stacked {
  flex-direction: column-reverse;
  justify-content: center;
  align-items: center;
  text-align: center;
  row-gap: 4px;
  color: var(--o-color-info4);

  a {
    color: var(--o-color-info4);
  }
}

.app-footer-mb {
  text-align: center;
  color: var(--o-color-info4);
  @include tip1;

  @include respond('<=pad_v') {
    margin-top: 8px;
  }

  .copyright {
    margin-top: 4px;
  }

  a {
    color: var(--o-color-info4);

    @include hover {
      color: var(--o-color-link1);
    }
  }
}

@include in-dark {
  .app-footer {
    :deep(.o-divider) {
      --o-divider-bd-color: rgba(var(--o-white), 0.1);
    }
  }
}
</style>
