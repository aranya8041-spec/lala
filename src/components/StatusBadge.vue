<template>
  <span class="status-badge" :class="status">{{ label }}</span>
</template>

<script setup>
import { computed } from 'vue'
import { STATUS_LABEL } from '../constants'

const props = defineProps({ status: String })
const label = computed(() => STATUS_LABEL[props.status] || props.status)
</script>
