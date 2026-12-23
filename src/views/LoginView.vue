<script setup>
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'
import { useRequest } from '../composables/useRequest'
const auth = useAuthStore(),
  route = useRoute(),
  router = useRouter()
const form = reactive({ email: '', password: '' }),
  { loading, error, run } = useRequest()
async function submit() {
  await run(() => auth.login(form))
  if (!error.value) {
    const redirect = route.query.redirect
    router.push(
      typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
        ? redirect
        : auth.isAdmin
          ? '/admin'
          : '/profile',
    )
  }
}
</script>
<template>
  <div class="auth-layout">
    <div class="panel auth-panel">
      <h1>{{ $t('Welcome back.') }}</h1>
      <p>{{ $t('Sign in to your Gramont account.') }}</p>
      <a-alert v-if="error" :message="$t(error)" type="error" show-icon />
      <a-form layout="vertical" :model="form" @finish="submit">
        <a-form-item
          :label="$t('Email')"
          name="email"
          :rules="[{ required: true, type: 'email', message: $t('Enter a valid email') }]"
        >
          <a-input v-model:value="form.email" autocomplete="email" placeholder="you@example.com" />
        </a-form-item>
        <a-form-item
          :label="$t('Password')"
          name="password"
          :rules="[{ required: true, message: $t('Enter password') }]"
        >
          <a-input-password v-model:value="form.password" autocomplete="current-password" />
        </a-form-item>
        <a-button block type="primary" size="large" html-type="submit" :loading="loading">
          {{ $t('Sign in') }}
        </a-button>
      </a-form>
      <p>
        {{ $t('New here?') }}
        <RouterLink to="/register" class="text-link">{{ $t('Create account') }}</RouterLink>
      </p>
    </div>
  </div>
</template>
