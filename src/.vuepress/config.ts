import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { plumeTheme } from 'vuepress-theme-plume'

interface NavItem {
  text: string
  link: string
}

const navbar: NavItem[] = [
  { text: '首页', link: '/' },
  { text: '算法模板', link: '/Algorithm/00-tricks/' },
]

const sidebar = {
  '/Algorithm/': [
    {
      text: '算法模板',
      items: [
        { text: '零、编程技巧',     link: '/Algorithm/00-tricks/' },
        { text: '一、基础数据结构', link: '/Algorithm/01-basic-data-structures/' },
        { text: '二、高级数据结构', link: '/Algorithm/02-advanced-data-structures/' },
        { text: '三、字符串算法',   link: '/Algorithm/03-string-algorithms/' },
        { text: '四、数论',         link: '/Algorithm/04-number-theory/' },
        { text: '五、组合数学',     link: '/Algorithm/05-combinatorics/' },
        { text: '六、搜索',         link: '/Algorithm/06-search/' },
        { text: '七、动态规划',     link: '/Algorithm/07-dynamic-programming/' },
        { text: '八、图论',         link: '/Algorithm/08-graph-theory/' },
        { text: '九、计算几何',     link: '/Algorithm/09-computational-geometry/' },
        { text: '十、贪心',         link: '/Algorithm/10-greedy/' },
        { text: '十一、排序',       link: '/Algorithm/11-sorting/' },
        { text: '十二、博弈论',     link: '/Algorithm/12-game-theory/' },
      ],
    },
  ],
}

export default defineUserConfig({
  lang: 'zh-CN',
  title: 'AlgoVault',
  description: 'ACM 竞赛 C++ 算法模板库',
  base: '/',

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
