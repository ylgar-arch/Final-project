<script setup>
defineProps({ title: String, description: String })
</script>
<template>
  <div class="section-heading">
    <div>
      <h1>{{ title }}</h1>
      <p v-if="description">{{ description }}</p>
    </div>
    <slot name="actions" />
  </div>
</template>
