<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vitepress';
import { isClient } from '@opensig/opendesign';
import { OSearchDocResult, OSearchResultItem } from '@opendesign-plus/components';
import { useScreen } from '@opendesign-plus/composables';

import ResultEmpty from '@/components/ResultEmpty.vue';

import { getSearchDocs } from '@/api/api-search';
import type { SearchDocItemT } from '@/@types/type-search';
import { useLocale } from '@/composables/useLocale';
import { useSearchingStore } from '@/stores/common';
import { scrollToTop } from '@/utils/common';
import { useNodeStore } from '@/stores/node';
import { findNode, findPrevNode } from '@/utils/tree';

defineProps<{ scroller?: HTMLElement }>();

const result = ref<SearchDocItemT[]>([]);
const route = useRoute();
const { t, locale } = useLocale();
const { lePadV } = useScreen();
const searchStore = useSearchingStore();
const nodeStore = useNodeStore();

// 分页数据
const total = ref(0);
const currentPage = ref(1);
const pagesize = ref(10);

// 是否加载loading
const isLoading = ref(false);

// 是否没有更多结果（移动端触底加载）
const noMore = computed(() => result.value.length >= total.value);

// ----------------------- 路由变化取消搜索状态 -----------------------
watch(
  () => route.path,
  () => {
    if (searchStore.isSearching) {
      searchStore.clearSearch();
    }
  }
);

// ----------------------- 监听是否加载loading -----------------------
watch(
  () => searchStore.isLoading,
  () => {
    isLoading.value = searchStore.isLoading;
  },
  {
    immediate: true,
  }
);

// ----------------------- 单手册搜索范围（取 children id 最大公共前缀） -----------------------
const getManualPath = () => {
  const versionNode = nodeStore.versionNodes;
  if (!versionNode || versionNode.type !== 'docs-single-manual-root') {
    return undefined;
  }

  const ids = versionNode.children.map((child) => child.id);
  if (!ids.length) {
    return undefined;
  }

  let prefix = ids[0];
  for (let i = 1; i < ids.length; i++) {
    let len = 0;
    while (len < prefix.length && len < ids[i].length && prefix[len] === ids[i][len]) {
      len++;
    }
    prefix = prefix.slice(0, len);
  }

  // 公共前缀为单个文件路径（仅一个 child 时）则取到目录层级
  const lastSlash = prefix.lastIndexOf('/');
  const path = prefix.endsWith('.html') && lastSlash > 0 ? prefix.slice(0, lastSlash) : prefix;

  return path.split('/').filter(Boolean).slice(3).join('/') || undefined;
};

// ----------------------- 获取搜索结果 -----------------------
const searchResult = async () => {
  try {
    searchStore.setIsLoading(true);
    const res = await getSearchDocs({
      keyword: searchStore.keyword,
      lang: locale.value,
      page: currentPage.value,
      version: route.path.split('/')?.[3],
      path: getManualPath(),
    });

    let records: SearchDocItemT[] = [];
    if (res.status == 200) {
      records = res.obj.records;
      records.forEach((item) => {
        if (!item.path) {
          return;
        }

        item.path = `/${item.path}.html`.replace('master', 'latest');
        const node = findNode(nodeStore.versionNodes!, 'href', item.path);
        if (!node) {
          return;
        }

        let sourceData = [];
        const manualNode = findPrevNode(node, 'isManual', true);
        if (manualNode) {
          sourceData.push(manualNode);
        }

        sourceData.push(node);
        item.sourceData = sourceData;
        item.version = item.version.replace('master', 'latest');
      });
    }

    if (currentPage.value > 1) {
      result.value = [...result.value, ...records];
    } else {
      result.value = records;
    }
    total.value = res?.obj?.count || 0;
  } catch {
    // nothing
  } finally {
    searchStore.setIsLoading(false);
    if (!lePadV.value) {
      scrollToTop(0, false);
    }
  }
};

onMounted(() => {
  searchDoc();
});

// ----------------------- 监听搜索词变化触发搜索 -----------------------
watch(
  () => searchStore.keyword,
  () => {
    searchDoc();
  },
  {
    deep: true,
  }
);

// ----------------------- 获取搜索结果数量及结果 -----------------------
const searchDoc = () => {
  if (isClient) {
    if (currentPage.value === 1) {
      searchResult();
    } else {
      // 页码重置后由分页 watch 统一触发请求，避免重复请求
      currentPage.value = 1;
    }
  }
};

// ----------------------- 分页（翻页滚动顶部，触底加载不滚动） -----------------------
let pageChangeFromLoadMore = false;

watch([currentPage, pagesize], () => {
  searchStore.setCurrentPage(currentPage.value);
  searchResult();
  if (!pageChangeFromLoadMore) {
    scrollToTop();
  }
  pageChangeFromLoadMore = false;
});

const loadMore = () => {
  if (isLoading.value || noMore.value) return;
  pageChangeFromLoadMore = true;
  currentPage.value += 1;
};

// ------------埋点------------
const reportResultClick = (item: SearchDocItemT) => (ev: MouseEvent) => {
  return {
    properties: {
      type: 'search_result',
      target: item.path,
      keyword: searchStore.keyword,
      content: (ev.currentTarget as HTMLElement).textContent.trim(),
      score: item.score,
      $url: location.href,
      ...(item.recallType ? { recallType: item.recallType } : {}),
      ...(item.version ? { version: item.version } : {}),
    },
    service: 'search_docs',
  };
};

// ------------结果来源面包屑------------
const getItemFrom = (item: SearchDocItemT) => item.sourceData?.map((node) => node.label);
</script>
<template>
  <div class="inner-search">
    <OSearchDocResult
      v-model:page="currentPage"
      v-model:page-size="pagesize"
      :items="result"
      :loading="isLoading"
      :total="total"
      :no-more="noMore"
      :scroll-container="scroller"
      hide-sort
      class="search-result-card"
      @reach-bottom="loadMore"
      @back="searchStore.isSearching = false"
    >
      <template #list="{ items }">
        <OSearchResultItem
          v-for="item in items"
          :key="item.path"
          v-analytics="reportResultClick(item)"
          :title="item.title"
          :detail="item.textContent"
          :href="item.path"
          :from="getItemFrom(item)"
          :version="item.version"
        />
      </template>
      <template #empty>
        <div class="empty-wrapper">
          <ResultEmpty
            :description="t('docs.noResultText')"
            :style="{ '--result-image-width': '230px', '--result-image-height': 'auto' }"
          >
          </ResultEmpty>
        </div>
      </template>
    </OSearchDocResult>
  </div>
</template>

<style lang="scss" scoped>
.inner-search {
  position: relative;
  min-height: calc(100vh - var(--layout-header-height) - 128px);
}

.search-result-card {
  border-radius: 8px;
  --o-search-doc-result-content-min-height: calc(var(--layout-doc-content-min-height) - 64px);
}

.empty-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - var(--layout-header-height) - 220px);
}
</style>
