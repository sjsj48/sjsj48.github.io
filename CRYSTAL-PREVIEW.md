# 小水晶的方块奇遇 V16

使用 preview/crystal-explore 分支。仓库根目录运行 `python3 -m http.server 8166 --bind 127.0.0.1`。

- 打开 /?noanalytics 并连续点击头像五次，在同一标签页进入 /scripts/preview/crystal/index.html?v=16 。测试主页只通过 sessionStorage 传递一次召唤。正式主页尚未发布此改动。
- 也可直接访问 /scripts/preview/crystal/index.html?v=16#home 模拟召唤。测试页不加载访客统计。
- island.js 负责页面、召唤及入场，wardrobe.js 和 skin.js 负责教程和访客换装。viewer.js 复用相邻 moonrise/scripts 下的九个原始分片，保留 scripts/moonrise-model.js 兼容路径。walk.js 负责输入，actor.js 和 friend.js 负责角色，physics.js 负责碰撞和路径。
- 回归时检查左右半屏拖动、摇杆与跳跃并用、蹲下释放、横竖屏、安全区、H/K、F5/V、背面预览、退出及刷新不重复邀请。
- 发布前检查当前分支。仅使用现有 Gystack workflow 的 workflow_dispatch 选择 preview/crystal-explore。非 main 引用只允许上传 scripts/preview/crystal 下的 html、css、js，并跳过全站 manifest。正式站后续部署可能覆盖同目录，必须先核对版本。不要对 main 触发发布。
