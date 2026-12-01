<script setup lang="ts">
import { languages, locale, setLocale } from '../i18n'

function onChange(event: Event) {
  setLocale((event.target as HTMLSelectElement).value)
}
</script>

<template>
  <label class="language-select">
    <span class="language-label">Language</span>
    <select :value="locale" @change="onChange">
      <option v-for="lang in languages" :key="lang.code" :value="lang.code">
        {{ lang.name }}
      </option>
    </select>
  </label>
</template>

<style scoped>
.language-select {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11px;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.language-select select {
  width: 100%;
  padding: 6px 8px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 13px;
  text-transform: none;
  letter-spacing: normal;
}
</style>
