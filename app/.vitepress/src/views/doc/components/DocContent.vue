<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue';
import { useRoute, useRouter } from 'vitepress';
import { isClient } from '@opensig/opendesign';
import { OArticle } from '@opendesign-plus/components';

import DocBug from './DocBug.vue';

import useReadingTime from '@/composables/useReadingTime.js';
import { useVersionStore } from '@/stores/version';
import { useViewStore } from '@/stores/view';
import { oaReport } from '@opendesign-plus/plugins';
import { useNodeStore } from '@/stores/node.js';
import { useAppearance, useSearchingStore } from '@/stores/common.js';
import { getSourceUrl } from '@/utils/common.js';
import type { TreeNodeT } from '@/@types/type-tree';

import titleBgLight from '@/assets/category/docs/title-bg-light.png';
import titleBgDark from '@/assets/category/docs/title-bg-dark.png';


const emits = defineEmits<{
  (evt: 'update-menu-expaned'): void;
  (evt: 'change-anchor', value: string): void;
  (evt: 'page-change', type: 'prev' | 'next'): void;
  (evt: 'click-hash-link'): void;
}>();

const viewStore = useViewStore();
const nodeStore = useNodeStore();
const searchStore = useSearchingStore();

const commonStore = useAppearance();
const isLight = computed(() => (commonStore.theme === 'light' ? true : false));
const titleBg = computed(() => isLight.value ? titleBgLight : titleBgDark);

// -------------------- 处理跨语言、跨指南跳转 --------------------
const router = useRouter();
const versionStore = useVersionStore();

const onBeforeRouteChangeFn = [
  (to: string) => {
    const [_1, _2, maybeLite, maybeLange, ...paths] = to.split('/');

    // 企业版跳轻量版
    if (maybeLite === 'docs-lite') {
      router.go(`/${maybeLange}/docs/${versionStore.prefixVersion}-lite/${paths.join('/')}`);
      return false;
    }

    // 中文跳英文页面
    if (maybeLange === 'zh' || maybeLange === 'en') {
      const [_4, _5, _6, version] = window.location.pathname.split('/');
      router.go(`/${maybeLange}/docs/${version}/${paths.join('/')}`);
      return false;
    }
    return true;
  },
] as any[];

// -------------------- 代码块复制 --------------------
const route = useRoute();
const sourceUrl = ref('');

watch(
  () => route.path,
  () => {
    if (isClient) {
      sourceUrl.value = getSourceUrl(nodeStore.pageNode);
    }
  }
);

onMounted(() => {
  sourceUrl.value = getSourceUrl(nodeStore.pageNode);
});

// -------------------- 上一篇 / 下一篇 --------------------
const getPageNodes = (node: TreeNodeT) => {
  const result = [];
  if (node.type === 'page') {
    result.push(node);
  }

  node.children.forEach((item) => {
    result.push(...getPageNodes(item));
  });

  return result;
};

const allPageNodes = computed(() => {
  return nodeStore.versionNodes ? getPageNodes(nodeStore.versionNodes) : [];
});

const pagination = computed(() => {
  const idx = allPageNodes.value.findIndex((item) => item.id === nodeStore.pageNode?.id);
  const prev = allPageNodes.value[idx - 1];
  const next = allPageNodes.value[idx + 1];
  return {
    prev: prev ? { title: prev.label, url: prev.href } : null,
    next: next ? { title: next.label, url: next.href } : null,
  };
});

const onNavigate = (type: 'prev' | 'next') => {
  emits('page-change', type);
};

// ------------埋点------------
useReadingTime();
onBeforeRouteChangeFn.push(() => {
  const scrollContainer = document.querySelector<HTMLElement>('.o-scroller-container');
  if (!scrollContainer) return;
  oaReport('scroll', {
    scrollTop: scrollContainer.scrollTop,
    section: nodeStore?.currentNode?.id.slice(nodeStore?.currentNode?.id.lastIndexOf('#') + 1),
    path: nodeStore?.currentNode?.id,
    $url: location.origin + nodeStore?.currentNode?.id,
    title: document.title,
    perentage: ((scrollContainer.scrollTop * 100) / (scrollContainer.scrollHeight - scrollContainer.clientHeight)).toFixed(2) + '%',
  });
});

router.onBeforeRouteChange = (to) => {
  for (const fn of onBeforeRouteChangeFn) {
    if (fn(to) === false) {
      return false;
    }
  }
};

/** 当前目录路径 */
const currentTocPath = computed(() => {
  const path = [] as string[];
  let current = nodeStore.currentNode;
  const sp = route.path.split('/');
  let version;
  if (sp.length > 3) {
    version = sp[3];
  }
  while (current?.label) {
    path.unshift(current.label);
    current = current.parent;
  }
  if (!viewStore.isCustomView && !viewStore.isHomeView && !viewStore.isNoMenuView) {
    path.unshift(version as string);
  }
  return path;
});

const currentDocContentWrapperDiv = shallowRef<HTMLElement>();
if (typeof document !== 'undefined') {
  watch(
    () => route.path,
    async () => {
      await nextTick();
      currentDocContentWrapperDiv.value = document.querySelector('.o-markdown-body') as HTMLElement;
    },
    { immediate: true }
  );
}

/**
 * 上报代码块复制事件
 * @param button button
 */
const reportCopyClick = (button: Element) => {
  const content = button.parentElement?.querySelector('pre')?.textContent?.trim();
  let el = button;
  while (el) {
    if (!el.parentElement) return;
    if (el.parentElement === currentDocContentWrapperDiv.value) {
      break;
    }
    el = el.parentElement;
  }
  const pattern = /H[1-6]/;
  let currentLevel = Infinity;
  const titlePath = [];
  // 向上查找H元素，作为代码块所在路径的一部分
  while (el) {
    if (pattern.test(el.tagName)) {
      const level = Number(el.tagName.slice(1));
      if (level < currentLevel) {
        currentLevel = level;
        titlePath.unshift(el.textContent!.replace(/\u200B/g, '').trim());
      }
    }
    el = el.previousElementSibling!;
  }
  oaReport(
    'click',
    {
      type: 'copy-code',
      $url: location.href,
      target: content,
      title: document.title,
      ...[...new Set([...currentTocPath.value, ...titlePath])].reduce(
        (acc, label, index) => {
          acc[`level_${index + 1}`] = label;
          return acc;
        },
        {} as Record<string, string>
      ),
    },
    'docs'
  );
};
</script>

<template>
  <div v-show="!searchStore.isSearching" class="doc-body">
    <OArticle
      type="doc"
      :header-bg="titleBg"
      :source-url="sourceUrl"
      :prev="pagination.prev"
      :next="pagination.next"
      enable-copy-link
      @navigate="onNavigate"
    >
      <Content />
    </OArticle>
  </div>
  <ClientOnly>
    <DocBug v-if="!viewStore.isNoMenuView" />
  </ClientOnly>
</template>

<style lang="scss" scoped>
.doc-body {
  position: relative;
  display: flex;
  flex-direction: column;
  // 在 .ly-doc（flex column）内拉伸，内容不足一屏时撑满、翻页贴底
  flex: 1;

  :deep(.o-article) {
    flex: 1;
    min-width: 0;
  }

  :deep(.o-article__content),
  :deep(.o-markdown) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  // 白底正文卡片撑满剩余高度，正文撑大把翻页推到卡片底部
  :deep(.o-markdown-content) {
    flex: 1;
    display: flex;
    flex-direction: column;

    .o-markdown-body {
      flex: 1;
    }
  }
}
</style>
