<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import type { ShortLink } from '~/composables/useShortener'
import { formatDate } from '~/utils/formatters'
import QrCodePanel from '~/components/QrCodePanel.vue'
import LinkStats from '~/components/LinkStats.vue'

const props = defineProps<{
  link: ShortLink
}>()

const copied = ref(false)
const copyError = ref('')
let timer: number | undefined

function fallbackCopy(text: string): void {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  area.remove()
}

async function copy(): Promise<void> {
  copyError.value = ''

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.link.shortUrl)
    } else {
      fallbackCopy(props.link.shortUrl)
    }

    copied.value = true
    if (timer !== undefined) {
      window.clearTimeout(timer)
    }
    timer = window.setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copyError.value = 'Copy failed. Select the link and copy it manually.'
  }
}

onUnmounted(() => {
  if (timer !== undefined) {
    window.clearTimeout(timer)
  }
})
</script>

<template>
  <section class="result-card" aria-live="polite">
    <div class="result-heading">
      <div>
        <span class="result-kicker">Your short link is ready</span>
        <h2>Ready to share</h2>
      </div>
      <span class="result-badge">Random code</span>
    </div>

    <div class="result-url-row">
      <output class="short-url-value">{{ props.link.shortUrl }}</output>
      <button class="copy-button" type="button" @click="copy">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.8" />
          <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        {{ copied ? 'Copied' : 'Copy' }}
      </button>
    </div>
    <p v-if="copyError" class="field-error" role="alert">{{ copyError }}</p>

    <p class="original-url" :title="props.link.originalUrl">
      <span>Points to</span>
      {{ props.link.originalUrl }}
    </p>

    <div class="result-body">
      <div class="result-details">
        <div class="detail-row">
          <span>Short code</span>
          <strong>{{ props.link.code }}</strong>
        </div>
        <div class="detail-row">
          <span>Created</span>
          <strong>{{ formatDate(props.link.createdAt) }}</strong>
        </div>
        <p class="demo-note">Saved in D1. Opening this short URL redirects to the original link.</p>
      </div>
      <QrCodePanel :value="props.link.shortUrl" />
    </div>

    <LinkStats :clicks="props.link.clickCount" />
  </section>
</template>
