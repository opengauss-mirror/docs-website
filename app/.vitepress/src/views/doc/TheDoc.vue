<script setup lang="ts">
import { ref, watch } from 'vue';

import { ODocLayout } from '@opendesign-plus/components';

import DocBreadCrumb from './components/DocBreadCrumb.vue';
import DocSearchResult from './components/DocSearchResult.vue';
import DocContent from './components/DocContent.vue';
import DocFooter from './components/DocFooter.vue';
import DocSider from './components/DocSider.vue';
import DocAnchor from './components/DocAnchor.vue';
import DocFloat from './components/DocFloat.vue';
import DocVersionMobile from './components/DocVersionMobile.vue';

import { useSearchingStore } from '@/stores/common';
import { useScreen } from '@/composables/useScreen';
import { useLocale } from '@/composables/useLocale';
import { useViewStore } from '@/stores/view';
import { useNodeStore } from '@/stores/node';
import { useVersionStore } from '@/stores/version';

const { isPhone, lePad, lePadV } = useScreen();
const { t } = useLocale();
const searchStore = useSearchingStore();
const viewStore = useViewStore();
const nodeStore = useNodeStore();
const versionStore = useVersionStore();

// 目录折叠状态：初始为 undefined 时由 ODocLayout 按断点默认处理（≤1200px 收起）
const collapsed = ref<boolean | undefined>(undefined);

watch(
  () => nodeStore.currentNode,
  (val) => {
    viewStore.isNoMenuView = !val;
    if (viewStore.isNoMenuView) {
      viewStore.isPageLoaded = true;
    }
    // pad 端及以下，路由切换后自动收起目录
    if (val && lePad.value) {
      collapsed.value = true;
    }
  },
  {
    immediate: true,
  }
);
</script>

<template>
  <ODocLayout v-model:collapsed="collapsed" class="ly-container" :has-sider="!viewStore.isNoMenuView">
    <!-- 文档左侧目录 -->
    <template v-if="!viewStore.isNoMenuView" #sider>
      <DocSider />
    </template>

    <!-- 文档中间内容 -->
    <template #content="{ scroller }">
      <div class="ly-doc">
        <ClientOnly>
          <DocBreadCrumb v-if="!lePadV && !searchStore.isSearching" />
        </ClientOnly>
        <DocSearchResult v-if="searchStore.isSearching" :scroller="scroller" />
        <DocContent />
        <DocFooter />
      </div>
    </template>

    <!-- 锚点 -->
    <template #anchor="{ scroller }">
      <ClientOnly v-if="!searchStore.isSearching && !isPhone && scroller">
        <DocAnchor :scroller="scroller" />
      </ClientOnly>
    </template>

    <!-- 悬浮组件 -->
    <template #float="{ scroller }">
      <ClientOnly>
        <DocFloat :scroller="scroller" />
      </ClientOnly>
    </template>

    <!-- 手机端目录 header -->
    <template #header-title>
      <span class="ly-doc-header-title">{{ nodeStore.manualNode?.label || t('common.docCenter') }}</span>
    </template>
    <template #header-right>
      <DocVersionMobile v-if="versionStore.version !== 'common'" :version="versionStore.prefixVersion" />
    </template>
  </ODocLayout>
</template>

<style lang="scss" scoped>
:deep(.o-doc-layout-content) {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.ly-doc {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding-top: var(--layout-doc-padding-top);
  padding-bottom: var(--layout-doc-padding-bottom);
}

.ly-doc-header-title {
  font-size: 14px;
  line-height: 22px;
  font-weight: 600;
}
</style>
