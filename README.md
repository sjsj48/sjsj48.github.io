# SJSJ48 · 水晶的个人主页

My Personal Workspace · [访问主页](https://sjsj48.github.io/) · [Lunar Viewer](https://sjsj48.github.io/sjsj48-Lunar-Viewer/)

## 仓库文件导航

按用途分类，点击文件名即可查看。本分支按用途移动资源并同步更新引用；合并前须进行浏览器回归测试。

| 分类 | 文件或目录 | 用途 |
| --- | --- | --- |
| 页面 | [index.html](index.html) | 主页入口 |
| 样式 | [style.css](style.css) | 页面布局、视觉样式 |
| 功能 | [app.js](scripts/app.js) | 主要前端逻辑 |
| 互动 | [crystal-clicks.js](scripts/interaction/crystal-clicks.js) | 水晶点击特效 |
| 互动 | [小人脚本 v12](archive/companions/crystal-companion-v12.js) · [v13](archive/companions/crystal-companion-v13.js) · [v14](archive/companions/crystal-companion-v14.js) · [v15](archive/companions/crystal-companion-v15.js) · [v16](archive/companions/crystal-companion-v16.js) · [v18](scripts/interaction/crystal-companion-v18.js) | 小人互动的不同版本，保留供核查 |
| 后台 | [admin/](admin/) | 站长管理页面 |
| 留言 | [guest-config.js](scripts/guest-config.js) | 留言相关前端配置 |
| 数据库 | [supabase/migrations/](supabase/migrations/) | 数据库迁移记录 |
| 巡检 | [website-health.yml](.github/workflows/website-health.yml) | 网站健康检查工作流 |
| 音乐 | [media/](media/) | 音频资源 |
| 相册 | [gallery/](gallery/) | 相册原图与 WebP 资源 |
| 下载 | [downloads/](downloads/) | 插件下载包 |

## 图片资源索引

- 头像：[avatar.jpg](assets/avatar/avatar.jpg) · [avatar.webp](assets/avatar/avatar.webp) · [avatar-160.webp](assets/avatar/avatar-160.webp)
- 主视觉：[hero-mint.png](assets/hero/hero-mint.png) · [hero-mint.webp](assets/hero/hero-mint.webp) · [hero-640.webp](assets/hero/hero-640.webp) · [hero-1000.webp](assets/hero/hero-1000.webp)
- 项目图片：[astrbot.png](assets/projects/astrbot.png) · [astrbot.webp](assets/projects/astrbot.webp) · [lunar.png](assets/projects/lunar.png) · [lunar.webp](assets/projects/lunar.webp)
- 小人素材：[companion.gif](assets/companion/companion.gif)
- 相册缩略图：[1](assets/thumbnails/thumb-1.webp) · [2](assets/thumbnails/thumb-2.webp) · [3](assets/thumbnails/thumb-3.webp) · [4](assets/thumbnails/thumb-4.webp) · [5](assets/thumbnails/thumb-5.webp)

## 维护入口

- [提交历史](https://github.com/sjsj48/sjsj48.github.io/commits/main/)
- [自动巡检与部署记录](https://github.com/sjsj48/sjsj48.github.io/actions)
- [问题反馈](https://github.com/sjsj48/sjsj48.github.io/issues)

## 修改注意事项

- 移动或重命名资源前，核对 HTML、CSS、JavaScript、后台页面及巡检脚本中的引用。
- 不要仅凭版本号删除旧脚本或原图；先确认实际引用及回退需求。
- 不要将数据库密钥或私人留言写入公开仓库。
- 修改后检查深浅主题、移动端、音乐、留言、项目入口及互动特效。

