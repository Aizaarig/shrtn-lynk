<script setup lang="ts">
import { ref, watch } from 'vue'
import QRCode from 'qrcode'

const props = defineProps<{
  value: string
}>()

const dataUrl = ref('')
const error = ref('')

watch(
  () => props.value,
  async (value) => {
    if (!value) {
      dataUrl.value = ''
      error.value = ''
      return
    }

    try {
      dataUrl.value = await QRCode.toDataURL(value, {
        width: 256,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#070b18',
          light: '#ffffff'
        }
      })
      error.value = ''
    } catch {
      dataUrl.value = ''
      error.value = 'QR code could not be generated.'
    }
  },
  { immediate: true }
)
</script>

<template>
  <div class="qr-panel">
    <img v-if="dataUrl" :src="dataUrl" alt="QR code for the shortened URL" width="256" height="256">
    <p v-else-if="error" class="field-error" role="alert">{{ error }}</p>
    <div v-else class="qr-placeholder" aria-hidden="true" />
  </div>
</template>
