<script setup lang="ts">
import { ref, type PropType } from 'vue';
import { OPopup, ODropdownItem, OLink, OIcon, type PopupTriggerT } from '@opensig/opendesign';

import IconOutLink from '~icons/app/icon-outlink.svg';

import { useLocale } from '@/composables/useLocale';
import { getSourceUrl } from '@/utils/common';
import { useNodeStore } from '@/stores/node';
import { ATOMGIT_LINK } from '@/config/urls';
import { oaReport } from '@opendesign-plus/plugins';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  position: {
    type: String as PropType<'lt' | 'br' | 'rt' | 'tr' | 'rb' | 'top' | 'right' | 'left' | 'bottom' | 'tl' | 'bl' | 'lb'>,
    default: 'lt',
  },
  offset: {
    type: Number,
    default: 12,
  },
  trigger: {
    type: String as PropType<PopupTriggerT>,
    default: 'hover',
  },
  showDesc: {
    type: Boolean,
    default: true,
  },
  wrapper: {
    type: Boolean,
    default: true,
  },
  selectionText: {
    type: String,
    default: '',
  },
});

const emits = defineEmits(['click-item']);

const { t } = useLocale();
const nodeStore = useNodeStore();

const feedbackWrapperRef = ref<HTMLElement>();
const submitFeedback = (feedbackType: 'pr' | 'issue') => {
  emits('click-item');
  const sourceUrl = getSourceUrl(nodeStore.pageNode);
  const splits = sourceUrl.split('/');

  reportFeedbackClick(feedbackType);

  if (feedbackType === 'pr') {
    if (splits.length >= 6 && (splits[5] === 'blob' || splits[5] === 'tree')) {
      splits[5] = 'edit';
    }

    const url = `${splits.join('/')}${props.selectionText ? `?search=${props.selectionText}` : ''}`;
    if (url) {
      window.open(url, '_blank', 'noopener noreferrer');
      return;
    }
  }

  if (feedbackType === 'issue') {
    window.open(
      `${splits.slice(0, 5).join('/') || `${ATOMGIT_LINK}opengauss/docs`}/issues/create?labels=docs&title=${nodeStore.pageNode?.label || ''}&description=${nodeStore.pageNode?.label || ''}`,
      '_blank',
      'noopener noreferrer'
    );
    return;
  }
};

const reportFeedbackClick = (type: 'pr' | 'issue') => {
  const target = t(`feedback.${type}`);
  oaReport('click', {
    properties: {
      type: `feedback-${type}`,
      $url: location.href,
      target,
    },
  });
};
</script>

<template>
  <OPopup
    :visible="visible"
    :wrapper="wrapper ? feedbackWrapperRef : undefined"
    :position="position"
    :trigger="trigger"
    :offset="offset"
    :style="{
      '--popup-padding': '5px 4px',
      '--popup-shadow': 'var(--o-shadow-2)',
    }"
    body-class="popup-feedback-pr-issue"
  >
    <template #target>
      <div v-if="wrapper" ref="feedbackWrapperRef" class="feedback-pr-issue">
        <slot></slot>
      </div>
      <slot v-else></slot>
    </template>

    <ODropdownItem @click="submitFeedback('pr')">
      <OLink :hover-underline="false" color="primary">
        <span>{{ t('feedback.pr') }}&nbsp;</span>
        <OIcon>
          <IconOutLink />
        </OIcon>
      </OLink>
      <div v-if="showDesc" class="item-desc">{{ t('feedback.prTip') }}</div>
    </ODropdownItem>
    <ODropdownItem @click="submitFeedback('issue')">
      <OLink :hover-underline="false" color="primary">
        <span>{{ t('feedback.issue') }}&nbsp;</span>
        <OIcon>
          <IconOutLink />
        </OIcon>
      </OLink>
      <div v-if="showDesc" class="item-desc">{{ t('feedback.issueTip') }}</div>
    </ODropdownItem>
  </OPopup>
</template>

<style lang="scss">
.popup-feedback-pr-issue {
  padding: 5px 4px;
  background-color: var(--o-color-fill2);
  border-radius: var(--o-radius-xs);

  .o-dropdown-item {
    justify-content: flex-start;
    padding: 7px 12px;
    display: block;
    @include text1;

    .o-icon {
      --icon-btn-color: var(--o-color-primary1);
      --icon-btn-color-hover: var(--o-color-primary2);
      --icon-btn-color-active: var(--o-color-primary3);
      @include text1;
    }

    .o-link {
      display: block;
      .o-link-main {
        display: flex;
        align-items: center;
      }
    }
  }
}
</style>

<style lang="scss" scoped>
.feedback-pr-issue {
  :deep(.popup-feedback-pr-issue) {
    background-color: var(--o-color-fill2);
    border-radius: var(--o-radius-xs);
    width: 260px;
  }

  :deep(.o-dropdown-item) {
    justify-content: flex-start;
    padding: 7px 12px;
    display: block;
    @include text1;

    .o-icon {
      @include text1;
    }

    .o-link {
      display: block;
      .o-link-main {
        display: flex;
        align-items: center;
      }
    }

    .item-desc {
      color: var(--o-color-info3);
      margin-top: 8px;
      max-width: 236px;
      @include tip1;
    }
  }
}
</style>
