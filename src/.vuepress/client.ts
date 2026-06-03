import { defineClientConfig } from 'vuepress/client'

export default defineClientConfig({
  enhance({ app, router, siteData }) {
    app.config.globalProperties.$siteTitle = siteData.title
  },

  setup() {},

  rootComponents: [],
})
