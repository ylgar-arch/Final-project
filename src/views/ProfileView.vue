<script setup>
import { useAuthStore } from '../store/auth'
import SectionHeading from '../components/SectionHeading.vue'
const auth = useAuthStore()
</script>
<template>
  <div class="container section">
    <SectionHeading :title="$t('My account')" :description="$t('Manage your Gramont account.')" />
    <div v-if="auth.user" class="panel profile-panel">
      <div class="avatar">{{ auth.user.name[0] }}</div>
      <h2>{{ auth.user.name }}</h2>
      <p>{{ auth.user.email }}</p>
      <a-tag>{{ $t(auth.user.role) }}</a-tag>
      <div class="profile-links">
        <RouterLink to="/orders" class="primary-link">{{ $t('View orders →') }}</RouterLink>
        <RouterLink v-if="auth.isAdmin" to="/admin" class="text-link">
          {{ $t('Manage catalog →') }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>
