<script setup lang="ts">
import { compactNumber } from '~/utils/formatters'

const props = defineProps<{
  clicks: number
}>()
</script>

<template>
  <div class="stats-grid">
    <div class="stat-card">
      <span class="stat-label">Clicks</span>
      <strong class="stat-value">{{ compactNumber(props.clicks) }}</strong>
      <span class="stat-hint">Counted when the short URL is opened.</span>
    </div>
    <div class="stat-card">
      <span class="stat-label">Status</span>
      <strong class="stat-value stat-value-small">Active</strong>
      <span class="stat-hint">This link is ready to redirect.</span>
    </div>
  </div>
</template>
