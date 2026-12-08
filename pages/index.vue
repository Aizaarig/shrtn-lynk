<script setup lang="ts">
import { nextTick, ref } from 'vue'
import SiteHeader from '~/components/SiteHeader.vue'
import UrlShortenForm from '~/components/UrlShortenForm.vue'
import ShortenResult from '~/components/ShortenResult.vue'
import { useShortener, type ShortLink, type ShortenInput } from '~/composables/useShortener'

const { shorten } = useShortener()
const result = ref<ShortLink | null>(null)
const formError = ref('')
const isShortening = ref(false)

async function handleShorten(payload: ShortenInput): Promise<void> {
  isShortening.value = true
  result.value = null
  formError.value = ''

  try {
    const outcome = await shorten(payload)

    if (!outcome.ok) {
      formError.value = outcome.error
      return
    }

    result.value = outcome.link

    await nextTick()
    document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  } finally {
    isShortening.value = false
  }
}
</script>

<template>
  <div id="top" class="page-shell">
    <SiteHeader />

    <main>
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <span class="eyebrow"><span class="eyebrow-dot" /> Free public URL shortener</span>
            <h1>Short links.<br><span>Simple sharing.</span></h1>
            <p class="hero-subtitle">Turn long, messy URLs into clean links in seconds. No account, no login, no friction — just share and go.</p>
            <ul class="hero-points" aria-label="Key benefits">
              <li>Instant shortening</li>
              <li>Basic click counts</li>
              <li>QR codes built in</li>
            </ul>
          </div>

          <div class="hero-card-wrap">
            <div id="shorten" class="shorten-card">
              <div class="card-topline">
                <span class="card-topline-title">Create a short link</span>
                <span class="card-topline-status">No signup required</span>
              </div>
              <UrlShortenForm :loading="isShortening" @shorten="handleShorten" />
              <p v-if="formError" class="form-level-error" role="alert">{{ formError }}</p>
            </div>
          </div>
        </div>

        <div v-if="result" id="result" class="container result-wrap">
          <ShortenResult :link="result" />
        </div>
      </section>

      <section id="features" class="section features-section">
        <div class="container">
          <div class="section-heading">
            <span class="section-kicker">Everything you need</span>
            <h2>Small tool. Serious utility.</h2>
            <p>Built for quick sharing, clean links, and enough insight to know what happens after you post.</p>
          </div>

          <div class="feature-grid">
            <article class="feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><path d="M13 5 6 13h5l-1 6 8-9h-5l1-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /></svg>
              </span>
              <h3>Instant shortening</h3>
              <p>Paste a long URL and get a compact link right away.</p>
            </article>
            <article class="feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><path d="M9 7H6a3 3 0 0 0 0 6h3M15 11h3a3 3 0 0 1 0 6h-3M8 10h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
              </span>
              <h3>Random short codes</h3>
              <p>Get a compact code without choosing or remembering one.</p>
            </article>
            <article class="feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.8" /><rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.8" /><rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.8" /><path d="M14 14h3v3h-3zM19 19h1v1h-1z" stroke="currentColor" stroke-width="1.8" /></svg>
              </span>
              <h3>QR codes</h3>
              <p>Generate a scannable QR code locally in your browser.</p>
            </article>
            <article class="feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><path d="M5 19V9m7 10V5m7 14v-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              </span>
              <h3>Click counting</h3>
              <p>Start with basic counts. Detailed analytics can come later.</p>
            </article>
            <article class="feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8" /><path d="M12 8v4l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
              </span>
              <h3>No signup needed</h3>
              <p>Create and share links without an account.</p>
            </article>
            <article class="feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none"><path d="M12 3 5 6v5c0 4.4 2.9 8.4 7 10 4.1-1.6 7-5.6 7-10V6l-7-3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </span>
              <h3>Security first</h3>
              <p>Strict URL checks and basic rate limiting are already in place.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="how-it-works" class="section steps-section">
        <div class="container">
          <div class="section-heading">
            <span class="section-kicker">How it works</span>
            <h2>Three steps. Done.</h2>
          </div>
          <div class="steps-grid">
            <article class="step-card"><span>01</span><h3>Paste</h3><p>Drop in the long URL you want to shorten.</p></article>
            <article class="step-card"><span>02</span><h3>Shorten</h3><p>Get a unique random code from the Worker.</p></article>
            <article class="step-card"><span>03</span><h3>Share</h3><p>Copy the link or scan the QR code.</p></article>
          </div>
        </div>
      </section>

      <section id="security" class="section security-section">
        <div class="container security-panel">
          <div>
            <span class="section-kicker">Built with guardrails</span>
            <h2>Short links should not be risky links.</h2>
            <p>Validation happens before a link is ever created. The Worker applies the same rules server-side.</p>
          </div>
          <ul class="security-list">
            <li>Only <strong>http://</strong> and <strong>https://</strong> destinations</li>
            <li>No embedded credentials or private network addresses</li>
            <li>Cryptographic codes with collision checks</li>
            <li>Basic rate limiting is active on the API</li>
          </ul>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <span class="footer-brand">SHRTN LYNK</span>
        <span>Short links. Simple sharing.</span>
        <span>Built on Cloudflare Workers and D1.</span>
      </div>
    </footer>
  </div>
</template>
