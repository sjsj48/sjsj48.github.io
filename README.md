# SJSJ48 · 水晶的个人主页

My Personal Workspace · [访问主页](https://sjsj48.github.io/) · [Lunar Viewer](https://sjsj48.github.io/sjsj48-Lunar-Viewer/)

## 仓库文件导航

按用途分类，点击文件名即可查看。为避免影响线上资源路径，现有文件保留原位置。

| 分类 | 文件或目录 | 用途 |
| --- | --- | --- |
| 页面 | [index.html](index.html) | 主页入口 |
| 样式 | [style.css](style.css) | 页面布局、视觉样式 |
| 功能 | [app.js](app.js) | 主要前端逻辑 |
| 互动 | [crystal-clicks.js](crystal-clicks.js) | 水晶点击特效 |
| 互动 | [小人脚本 v12](crystal-companion-v12.js) · [v13](crystal-companion-v13.js) · [v14](crystal-companion-v14.js) · [v15](crystal-companion-v15.js) · [v16](crystal-companion-v16.js) · [v18](crystal-companion-v18.js) | 小人互动的不同版本，当前入口使用 v18，其余保留供核查 |
| 后台 | [admin/](admin/) | 站长管理页面，支持编辑相册和选择更新日志图标 |
| 留言 | [guest-config.js](guest-config.js) | 留言相关前端配置 |
| 数据库 | [supabase/migrations/](supabase/migrations/) | 数据库迁移记录 |
| 巡检 | [website-health.yml](.github/workflows/website-health.yml) | 网站健康检查工作流 |
| 音乐 | [media/](media/) | 音频资源 |
| 相册 | [gallery/](gallery/) | 相册原图与 WebP 资源 |
| 下载 | [downloads/](downloads/) | 插件下载包 |

## 图片资源索引

- 头像：[avatar.jpg](avatar.jpg) · [avatar.webp](avatar.webp) · [avatar-160.webp](avatar-160.webp)
- 主视觉：[hero-mint.png](hero-mint.png) · [hero-mint.webp](hero-mint.webp) · [hero-640.webp](hero-640.webp) · [hero-1000.webp](hero-1000.webp)
- 项目图片：[astrbot.png](astrbot.png) · [astrbot.webp](astrbot.webp) · [lunar.png](lunar.png) · [lunar.webp](lunar.webp)
- 小人素材：[companion.gif](companion.gif)
- 相册缩略图：[1](thumb-1.webp) · [2](thumb-2.webp) · [3](thumb-3.webp) · [4](thumb-4.webp) · [5](thumb-5.webp)

## 维护入口

- [提交历史](https://github.com/sjsj48/sjsj48.github.io/commits/main/)
- [自动巡检与部署记录](https://github.com/sjsj48/sjsj48.github.io/actions)
- [问题反馈](https://github.com/sjsj48/sjsj48.github.io/issues)

## 修改注意事项

- 按上表分类维护，优先修改现有文件。更新脚本和样式时在引用处更新缓存参数，测试脚本和预览截图不放入站点目录。
- 新增日志图标时，同步更新 `app.js` 和 `admin/index.html` 的 `logSymbols`，并在 `supabase/migrations/` 记录图标键约束变更。自动选择使用空值。

- 移动或重命名资源前，核对 HTML、CSS、JavaScript、后台页面及巡检脚本中的引用。
- 不要仅凭版本号删除旧脚本或原图；先确认实际引用及回退需求。
- 不要将数据库密钥或私人留言写入公开仓库。
- 修改后检查深浅主题、移动端、音乐、留言、项目入口及互动特效。

