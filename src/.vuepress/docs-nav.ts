// 由 scripts/sync-feishu-cli.js 自动生成，请勿手动修改
export interface DocsNavItem {
  text: string
  link: string
}

export interface DocsNavGroup {
  base: string
  text: string
  items: DocsNavItem[]
}

export const docsNav: DocsNavGroup[] = [
  {
    "base": "/Algorithm/",
    "text": "算法模板",
    "items": [
      {
        "text": "通用算法模板",
        "link": "/Algorithm/general-templates/"
      },
      {
        "text": "零、编程技巧相关操作",
        "link": "/Algorithm/00-tricks/"
      },
      {
        "text": "一、基础数据结构",
        "link": "/Algorithm/01-basic-data-structures/"
      },
      {
        "text": "二、高级数据结构",
        "link": "/Algorithm/02-advanced-data-structures/"
      },
      {
        "text": "三、字符串算法",
        "link": "/Algorithm/03-string-algorithms/"
      },
      {
        "text": "四、数论",
        "link": "/Algorithm/04-number-theory/"
      },
      {
        "text": "五、组合数学",
        "link": "/Algorithm/05-combinatorics/"
      },
      {
        "text": "六、搜索",
        "link": "/Algorithm/06-search/"
      },
      {
        "text": "七、动态规划 DP",
        "link": "/Algorithm/07-dynamic-programming/"
      },
      {
        "text": "八、图论",
        "link": "/Algorithm/08-graph-theory/"
      },
      {
        "text": "九、计算几何",
        "link": "/Algorithm/09-computational-geometry/"
      },
      {
        "text": "十、常用贪心 & 构造",
        "link": "/Algorithm/10-greedy/"
      },
      {
        "text": "十一、排序专题",
        "link": "/Algorithm/11-sorting/"
      },
      {
        "text": "十二、博弈论",
        "link": "/Algorithm/12-game-theory/"
      },
      {
        "text": "十三、位运算专题",
        "link": "/Algorithm/13-bit-operations/"
      },
      {
        "text": "十四、高精度专题",
        "link": "/Algorithm/14-big-integer/"
      },
      {
        "text": "附录",
        "link": "/Algorithm/appendix/"
      }
    ]
  }
]
