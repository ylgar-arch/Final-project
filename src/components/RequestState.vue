<script setup>
defineProps({ loading: Boolean, error: String })
defineEmits(['retry'])
</script>
<template>
  <div v-if="loading" class="request-state">
    <a-spin size="large" />
    <p>{{ $t('Loading...') }}</p>
  </div>
  <div v-else-if="error" class="request-state">
    <a-alert type="error" show-icon :message="$t(error)" />
    <a-button @click="$emit('retry')">{{ $t('Try again') }}</a-button>
  </div>
  <slot v-else />
</template>
