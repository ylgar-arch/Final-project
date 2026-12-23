<template>
  <div class="container section">
    <h1>{{ $t('Page not found') }}</h1>
    <p>{{ $t("We couldn't find the page you requested.") }}</p>
    <RouterLink to="/" class="primary-link">{{ $t('Return home') }}</RouterLink>
  </div>
</template>
