export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: '2026-11-23',
  devtools: {
    enabled: false
  },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'SHRTN LYNK — Short links. Simple sharing.',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'SHRTN LYNK is a free public URL shortener. Create short links, QR codes, and basic click counts without signing up.' },
        { name: 'theme-color', content: '#070b18' },
        { property: 'og:title', content: 'SHRTN LYNK — Short links. Simple sharing.' },
        { property: 'og:description', content: 'Shorten long URLs instantly. No account, no login, no friction.' },
        { property: 'og:type', content: 'website' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
      ]
    }
  },
  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:8787'
    }
  },
  nitro: {
    prerender: {
      routes: ['/']
    }
  }
})
