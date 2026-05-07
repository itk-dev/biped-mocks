<template>
  <div class="mock-banner">
    <span class="banner-spacer" aria-hidden="true"></span>
    <span class="banner-text">This is a mockup — not the real application</span>
    <div class="banner-switcher">
      <PrototypeSwitcher />
    </div>
  </div>
</template>

<script setup>
import PrototypeSwitcher from './PrototypeSwitcher.vue'
</script>

<style scoped>
.mock-banner {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--banner-height);
  background-color: var(--color-accent-orange-bg);
  color: var(--color-accent-orange);
  font-family: var(--font-primary);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  display: flex;
  align-items: center;
  padding: 0 12px;
  z-index: 1000;
}

.banner-spacer,
.banner-switcher {
  flex: 1;
  display: flex;
}

.banner-spacer {
  justify-content: flex-start;
}

.banner-switcher {
  justify-content: flex-end;
}

.banner-text {
  flex: 0 0 auto;
  text-align: center;
}

@media (max-width: 767px) {
  .banner-text {
    font-size: 0.75rem;
  }
}
</style>
