<template>
  <div ref="rootEl" class="switcher">
    <button
      type="button"
      class="trigger"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="open = !open"
    >
      <span class="label">{{ activePrototype.label }}</span>
      <ChevronDown :size="14" :stroke-width="2.5" />
    </button>
    <ul v-if="open" class="menu" role="listbox">
      <li
        v-for="p in prototypes"
        :key="p.name"
        :class="['menu-item', { active: p.name === activePrototype.name }]"
        role="option"
        :aria-selected="p.name === activePrototype.name"
        @click="select(p)"
      >
        {{ p.label }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronDown } from 'lucide-vue-next'

const prototypes = [
  { name: 'civora', label: 'Civora demo', path: '/' },
  { name: 'profitability-calculator', label: 'Profitability calculator', path: '/profitability-calculator' },
]

const route = useRoute()
const router = useRouter()
const open = ref(false)
const rootEl = ref(null)

const activePrototype = computed(() => {
  const match = prototypes.find((p) => p.name === route.name)
  return match ?? prototypes[0]
})

function select(p) {
  open.value = false
  if (p.name !== activePrototype.value.name) {
    router.push(p.path)
  }
}

function onDocumentClick(event) {
  if (!open.value) return
  if (rootEl.value && !rootEl.value.contains(event.target)) {
    open.value = false
  }
}

function onKeydown(event) {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.switcher {
  position: relative;
  display: inline-flex;
  align-items: center;
  line-height: 1;
}

.trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.6);
  border: 1px solid var(--color-accent-orange);
  color: var(--color-accent-orange);
  font: inherit;
  font-weight: 600;
  font-size: 0.78rem;
  letter-spacing: 0.02em;
  padding: 4px 10px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 0.15s;
}

.trigger:hover {
  background: rgba(255, 255, 255, 0.9);
}

.label {
  white-space: nowrap;
}

.menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  min-width: 220px;
  margin: 0;
  padding: 6px 0;
  list-style: none;
  background: var(--color-white);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  z-index: 1100;
}

.menu-item {
  padding: 8px 14px;
  font-size: 0.85rem;
  color: var(--color-darkest);
  cursor: pointer;
  text-align: left;
}

.menu-item:hover {
  background: var(--color-bg-hover);
}

.menu-item.active {
  color: var(--color-teal);
  font-weight: 600;
}

@media (max-width: 767px) {
  .trigger {
    padding: 4px 8px;
    font-size: 0.72rem;
  }
  .label {
    max-width: 110px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
