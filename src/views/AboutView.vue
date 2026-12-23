<script setup>
import ContactPanel from '../components/ContactPanel.vue'
</script>
<template>
  <div class="container section">
    <div class="about-intro">
      <img src="/images/brand/kitchen-5.jpg" alt="Gramont" />
      <div>
        <h1>{{ $t('About title') }}</h1>
        <p>{{ $t('About intro') }}</p>
        <p>{{ $t('About detail') }}</p>
        <RouterLink to="/products" class="primary-link">{{ $t('Explore collection') }}</RouterLink>
      </div>
    </div>
    <ContactPanel />
  </div>
</template>
