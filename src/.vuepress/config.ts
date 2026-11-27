import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { plumeTheme } from 'vuepress-theme-plume'
import { docsNav } from './docs-nav'

interface NavItem {
  text: string
  link: string
}

const navbar: NavItem[] = [
  { text: '首页', link: '/' },
  { text: '算法模板', link: '/Algorithm/00-tricks/' },
]

const sidebar = Object.fromEntries(
  docsNav.map(group => [group.base, [{ text: group.text, items: group.items }]]),
)

export default defineUserConfig({
  lang: 'zh-CN',
  title: 'AlgoVault',
  description: 'ACM 竞赛 C++ 算法模板库',
  base: '/AlgoVault/',

  bundler: viteBundler(),

  theme: plumeTheme({
    navbarLayout: 'center',

    search: {
      provider: 'local',
    },

    appearance: true,

    comment: {
      provider: 'Giscus',
      comment: true,
      repo: 'Felix777Lin/AlgoVault',
      repoId: 'R_kgDOSv_gGg',
      category: 'Q&A',
      categoryId: 'DIC_kwDOSv_gGs4C-n5u',
      mapping: 'pathname',
      strict: false,
      reactionsEnabled: true,
      emitMetadata: false,
      inputPosition: 'bottom',
      theme: 'light',
      lang: 'zh-CN',
      lazyLoading: true,
    },

    markdown: {
      codeTree: true,
      annotation: true,
      mermaid: true,
      math: {
        type: 'katex',
      },
    },

    navbar,

    sidebar,

    profile: {
      name: 'AlgoVault',
      description: 'ACM 竞赛算法模板库',
    },
  }),
})
