import { defineConfig } from '@vite-pwa/assets-generator/config'

export default defineConfig({
  preset: {
    transparent: { sizes: [192, 512], favicons: [] },
    maskable: { sizes: [] },
    apple: { sizes: [] },
  },
  images: ['public/logo.svg'],
})
