<template>
  <iframe
    :src="iframeSrc"
    title="Profitability calculator prototype"
    class="prototype-iframe"
  ></iframe>
</template>

<script setup>
const iframeSrc = `${import.meta.env.BASE_URL}profitability-calculator/index.html`
</script>

<style scoped>
.prototype-iframe {
  display: block;
  border: none;
  width: 100vw;
  height: calc(100vh - var(--banner-height));
  margin-top: var(--banner-height);
}
</style>
