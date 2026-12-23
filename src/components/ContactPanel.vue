<script setup>
const map = 'https://2gis.kz/almaty/geo/70030077039604076/76.889508,43.283240'
</script>
<template>
  <section class="contact-panel">
    <div class="contact-copy">
      <h2>{{ $t('Visit store') }}</h2>
      <p>{{ $t('Contact description') }}</p>
      <strong>{{ $t('Store address') }}</strong>
      <a href="tel:+77087651315" class="phone-link">+7 708 765 13 15</a>
      <div class="contact-links">
        <a :href="map" target="_blank" rel="noopener noreferrer" class="primary-link">
          {{ $t('Open 2GIS') }}
        </a>
        <a
          href="https://wa.me/77087651315"
          target="_blank"
          rel="noopener noreferrer"
          class="outline-link"
        >
          WhatsApp
        </a>
        <a
          href="https://l.kaspi.kz/shop/AK3tvmUtTdW3gM1?sessionId=42ec6c40-4d85-455a-8e63-e60ba9fbe0661798059881"
          target="_blank"
          rel="noopener noreferrer"
          class="outline-link"
        >
          {{ $t('Kaspi shop') }}
        </a>
      </div>
    </div>
    <a :href="map" target="_blank" rel="noopener noreferrer" :aria-label="$t('Open 2GIS')">
      <img src="/images/brand/location.jpg" :alt="$t('Store address')" loading="lazy" />
    </a>
  </section>
</template>
