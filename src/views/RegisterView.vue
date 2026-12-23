<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'
import { useRequest } from '../composables/useRequest'
const auth = useAuthStore(),
  router = useRouter(),
  { loading, error, run } = useRequest()
const form = reactive({ name: '', email: '', password: '' })
async function submit() {
  await run(() => auth.register(form))
  if (!error.value) router.push('/profile')
}
</script>
<template>
  <div class="auth-layout">
    <div class="panel auth-panel">
      <h1>{{ $t('Create your account.') }}</h1>
      <p>{{ $t('Save time when you shop with Gramont.') }}</p>
      <a-alert v-if="error" :message="$t(error)" type="error" show-icon />
      <a-form layout="vertical" :model="form" @finish="submit">
        <a-form-item
          :label="$t('Full name')"
          name="name"
          :rules="[{ required: true, message: $t('Enter name') }]"
        >
          <a-input v-model:value="form.name" autocomplete="name" />
        </a-form-item>
        <a-form-item
          :label="$t('Email')"
          name="email"
          :rules="[{ required: true, type: 'email', message: $t('Enter a valid email') }]"
        >
          <a-input v-model:value="form.email" autocomplete="email" />
        </a-form-item>
        <a-form-item
          :label="$t('Password')"
          name="password"
          :rules="[{ required: true, min: 8, message: $t('At least 8 characters') }]"
        >
          <a-input-password v-model:value="form.password" autocomplete="new-password" />
        </a-form-item>
        <a-button block type="primary" size="large" html-type="submit" :loading="loading">
          {{ $t('Create account') }}
        </a-button>
      </a-form>
      <p>
        {{ $t('Already registered?') }}
        <RouterLink to="/login" class="text-link">{{ $t('Sign in') }}</RouterLink>
      </p>
    </div>
  </div>
</template>
