<script setup lang="ts">
import { ref } from 'vue'
import { validateUrl } from '~/utils/validation'

interface ShortenPayload {
  url: string
}

const props = defineProps<{
  loading?: boolean
}>()

const emit = defineEmits<{
  shorten: [payload: ShortenPayload]
}>()

const url = ref('')
const urlError = ref('')

function submit(): void {
  if (props.loading) {
    return
  }

  urlError.value = ''
  const urlCheck = validateUrl(url.value)

  if (!urlCheck.valid || !urlCheck.value) {
    urlError.value = urlCheck.message
    return
  }

  emit('shorten', {
    url: urlCheck.value
  })
}
</script>

<template>
  <form class="shorten-form" novalidate @submit.prevent="submit">
    <div class="field primary-field">
      <label for="long-url">Long URL</label>
      <div class="input-shell" :class="{ 'input-error': urlError }">
        <svg class="input-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M10 13.8a4.2 4.2 0 0 0 6 0l2.4-2.4a4.2 4.2 0 1 0-6-6L11.4 6.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          <path d="M14 10.2a4.2 4.2 0 0 0-6 0l-2.4 2.4a4.2 4.2 0 1 0 6 6l1-1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <input
          id="long-url"
          v-model="url"
          type="url"
          inputmode="url"
          autocomplete="off"
          spellcheck="false"
          placeholder="https://example.com/a/very/long/path"
          :aria-invalid="Boolean(urlError)"
          aria-describedby="long-url-error"
          required
        >
      </div>
      <p v-if="urlError" id="long-url-error" class="field-error" role="alert">{{ urlError }}</p>
    </div>

    <button class="shorten-button" type="submit" :disabled="props.loading">
      <span>{{ props.loading ? 'Shortening…' : 'Shorten URL' }}</span>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <p class="form-note">No account. No login. Just a short link.</p>
  </form>
</template>
