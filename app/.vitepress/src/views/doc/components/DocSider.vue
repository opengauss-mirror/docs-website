<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vitepress';
import { ORadioGroup, ORadio, useMessage } from '@opensig/opendesign';

import SearchInput from '@/components/SearchInput.vue';
import DocVersion from './DocVersion.vue';
import DocMenu from './DocMenu.vue';

import { data as versions } from '@/config/version.data';
import { findNode } from '@/utils/tree';
import { useScreen } from '@/composables/useScreen';
import { useLocale } from '@/composables/useLocale';
import { useNodeStore } from '@/stores/node';
import { useSearchingStore } from '@/stores/common';
import { useViewStore } from '@/stores/view';
import { useVersionStore } from '@/stores/version';

const { locale, t } = useLocale();
const { isPhone } = useScreen();
const message = useMessage(null);
const nodeStore = useNodeStore();
const router = useRouter();
const route = useRoute();
const searchStore = useSearchingStore();
const viewStore = useViewStore();
const versionStore = useVersionStore();

// -------------------- 文档类型 --------------------
const docType = ref(versionStore.isLite ? 'lite' : '');

const showDocType = computed(() => {
  let url = route.path.replace(versionStore.version, versionStore.isLite ? versionStore.version.replace('-lite', '') : `${versionStore.version}-lite`);
  if (url.endsWith('/')) {
    url = `${url}/index.html`
  }
  
  const node = findNode(nodeStore.root, 'id', url);
  return node && versionStore.version !== 'common';
});

watch(
  () => versionStore.isLite,
  () => {
    docType.value = versionStore.isLite ? 'lite' : '';
  }
);

const onChangeDocType = (val: string) => {
  const { pathname, search } = window.location;
  const arr = pathname.split('/');
  arr[3] = val === '' ? versionStore.prefixVersion : `${versionStore.prefixVersion}-lite`;
  if (pathname.endsWith('/')) {
    arr.push('index.html');
  }

  const startNode = findNode(nodeStore.root, 'id', nodeStore.versionNodes!.id.replace(versionStore.version, arr[3]));
  if (!startNode) {
    message.info({
      content: '暂无对应版本的文档内容',
    });

    docType.value = versionStore.isLite ? 'lite' : '';
    return;
  }

  const href = arr.join('/');
  const searchHref = `${href}${search}`;
  const node = findNode(startNode, 'href', searchHref) || findNode(startNode, 'href', href);
  if (node) {
    router.go(node.href);
    return;
  }

  const item = versions[locale.value].find((item) => item.value === versionStore.prefixVersion);
  if (item) {
    router.go(val === '' ? item.link!.enterprise : item.link!.lite);
  } else {
    message.info({
      content: '暂无对应版本的文档内容',
    });

    docType.value = versionStore.isLite ? 'lite' : '';
  }
};

// -------------------- 菜单 --------------------
const menuVal = ref('');
const menuExpandedKeys = ref<string[]>([]);

const menuItems = computed(() => {
  if (viewStore.isNoMenuView) {
    const id = `docs-${locale.value}-${versionStore.version}`;
    const item = nodeStore.root.children.find((item) => item.id === id);
    if (item) {
      return item.children;
    }
  }

  return nodeStore.versionNodes?.type === 'docs-single-manual-root' ? [nodeStore.versionNodes] : nodeStore.versionNodes?.children;
});

const updateExpandedKeys = () => {
  if (!nodeStore.pageNode) {
    return;
  }

  const set = new Set([...menuExpandedKeys.value, ...nodeStore.prevNodes.map((item) => item.id)]);
  if (nodeStore.currentNode && nodeStore.currentNode === nodeStore.pageNode) {
    set.add(nodeStore.pageNode.id);
  }

  menuExpandedKeys.value = Array.from(set);
};

const onMenuChange = (val: string) => {
  if (nodeStore.pageNode?.href !== val) {
    router.go(val);
  } else {
    if (searchStore.isSearching) {
      searchStore.clearSearch();
    }
  }
};

watch(
  () => nodeStore.currentNode,
  () => {
    menuVal.value = nodeStore?.currentNode?.id || '';
    updateExpandedKeys();
  },
  {
    immediate: true,
  }
);
</script>

<template>
  <div class="doc-sidebar">
    <div v-if="versionStore.version !== 'common'" class="doc-sidebar-header" :class="{ 'no-doc-type': !showDocType }">
      <DocVersion v-if="!isPhone" :version="versionStore.prefixVersion" />
      <ORadioGroup v-if="showDocType" v-model="docType" :disabled="viewStore.isNoMenuView" @change="onChangeDocType">
        <ORadio value="">{{ t('docs.enterprise') }}</ORadio>
        <ORadio value="lite">{{ t('docs.lite') }}</ORadio>
      </ORadioGroup>
    </div>
    <SearchInput :disabled="viewStore.isNoMenuView" />
    <ClientOnly>
      <DocMenu v-model="menuVal" v-model:expanded="menuExpandedKeys" :items="menuItems" @change="onMenuChange" @loaded="viewStore.isPageLoaded = true" />
    </ClientOnly>
  </div>
</template>

<style lang="scss" scoped>
.doc-sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.doc-sidebar-header {
  display: flex;
  flex-direction: column;
  margin-bottom: var(--o-gap-32px);
}

.doc-sidebar-header.no-doc-type {
  margin-bottom: 12px;

  @include respond('<=laptop') {
    margin-bottom: 6px;
  }

  @include respond('phone') {
    margin-bottom: 0;
  }
}

:deep(.doc-menu-wrapper) {
  flex: 1;
  min-height: 0;
}
</style>
