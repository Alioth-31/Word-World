import { defineConfig } from 'vitepress'
import { githubReleases, origin } from '../../release.mjs'

const guide = {
  text: '用户手册',
  items: [
    { text: '快速开始', link: '/guide/' },
    { text: '安装和更新', link: '/guide/install/' },
    { text: '备份与恢复', link: '/guide/backup/' },
  ],
}

const releases = {
  text: '版本与支持',
  items: [
    { text: '下载', link: '/download/' },
    { text: '更新日志', link: '/changelog/' },
    { text: '隐私说明', link: '/privacy/' },
  ],
}

export default defineConfig({
  cleanUrls: true,
  lang: 'zh-CN',
  title: 'Word World · 词页',
  description: '以语篇为核心的离线英语学习应用。结合真题语篇、词卡和复习计划，学习词汇在上下文中的用法。',
  head: [['link', { rel: 'icon', href: '/word-world.png', type: 'image/png' }]],
  transformHead({ pageData }) {
    const route = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '/')
    return [['link', { rel: 'canonical', href: origin + '/' + route }]]
  },
  themeConfig: {
    logo: '/word-world.png',
    nav: [
      { text: '用户手册', link: '/guide/', activeMatch: '^/guide/' },
      { text: '下载', link: '/download/' },
      { text: '更新日志', link: '/changelog/' },
    ],
    sidebar: [guide, releases],
    socialLinks: [{ icon: 'github', link: githubReleases.replace(/\/releases$/, '') }],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索站内内容' },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清除搜索',
            backButtonTitle: '返回',
            noResultsText: '没有找到相关内容',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
    outline: { level: [2, 3], label: '本页目录' },
    sidebarMenuLabel: '章节',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '深浅主题',
    docFooter: { prev: '上一篇', next: '下一篇' },
    footer: {
      message: '<a href="/privacy/">隐私说明</a> · <a href="https://ct.yctstudy.xyz/">澄题</a>',
      copyright: 'Word World · 词页',
    },
  },
})
