<script setup lang="ts">
import { nextTick, onMounted, provide, readonly, ref, type PropType } from 'vue';
import { useVModel } from '@vueuse/core';
import { OMenu, OScroller } from '@opensig/opendesign';

import type { TreeNodeT } from '@/@types/type-tree';
import DocMenuItem from './DocMenuItem.vue';

const props = defineProps({
  // 绑定值
  modelValue: {
    type: String,
    default: '',
  },
  // 菜单项
  items: {
    type: Array as PropType<TreeNodeT[]>,
    default: () => [],
  },
  // 展开项
  expanded: {
    type: Array as PropType<string[]>,
    default: () => [],
  },
  // 菜单宽度（默认跟随 ODocLayout 目录栏宽度，拖拽调宽时联动）
  menuWidth: {
    type: String,
    default: 'var(--o-doc-layout-sider-content-width, 272px)',
  },
});

const emits = defineEmits<{
  (evt: 'update:modelValue', value: string): void;
  (evt: 'update:expanded', value: string): void;
  (evt: 'change', value: string): void;
  (evt: 'loaded'): void;
}>();

const menuValue = useVModel(props, 'modelValue', emits);
const expanded = useVModel(props, 'expanded', emits);
const menuScrollerRef = ref();

provide('menuValue', readonly(menuValue));
provide('menuExpanded', readonly(expanded));
provide('getMenuScrollerEl', () => menuScrollerRef.value?.getContainerEl());

onMounted(async () => {
  await nextTick();
  emits('loaded');
});
</script>

<template>
  <div class="doc-menu-wrapper">
    <OScroller ref="menuScrollerRef" show-type="hover" size="small" disabled-x auto-update-on-scroll-size>
      <OMenu
        v-model="menuValue"
        v-model:expanded="expanded"
        class="doc-menu"
        size="small"
        @change="(val: string) => emits('change', val)"
        arrow-position="left"
      >
        <template v-for="node in items" :key="node.id">
          <div class="doc-menu-title-item">{{ node.label }}</div>
          <DocMenuItem v-for="child in node.children" :key="child.id" :node="child" />
        </template>
      </OMenu>
    </OScroller>
  </div>
</template>

<style lang="scss" scoped>
.o-scroller {
  height: 100%;
  margin-right: -14px;
  padding-right: 14px;

  @include respond('<=laptop') {
    margin-right: -12px;
    padding-right: 12px;
  }

  @include respond('phone') {
    margin-right: -8px;
    padding-right: 8px;
  }
}

.doc-menu {
  --menu-width: v-bind(menuWidth);
  --menu-padding-v: 8px;
  --menu-padding-h: 8px;
  --menu-secondary-padding-v: 8px;
  --menu-secondary-padding-h: 8px;
  --menu-selected-gap-v: 0px;
}

.doc-menu-title-item {
  --menu-item-level-indent: 0;
  padding: 4px 0px 11px 0;
  margin-top: var(--o-gap-16px);
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: var(--o-color-info2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.doc-menu-title-item:first-child {
  margin-top: 0;
}
</style>
