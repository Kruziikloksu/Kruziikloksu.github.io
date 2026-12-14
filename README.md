# Staadnauvaal 博客

## 发文

1. 在 `blog` 分支上将 `writing/post.md` 复制为 `_posts/YYYY-MM-DD-英文短名.md`，日期采用台北时区。
2. 修改标题、摘要、标签与唯一的 `slug`，然后写 Markdown。图片放进 `assets/posts/<slug>/`。
3. 提交并推送 `blog`。如果启用 GitHub Pages 的分支发布，站点会自动重建；文章链接是 `/posts/<slug>/`。发表后不要修改 slug，避免旧链接失效。

随仓库保留的 `writing/` 是模板目录，不会发布。未定稿的文章可放进 `_drafts/`，正常上线不会发布它们。不要把私密内容放进发布文件、文章或附件。

## 本地预览

```sh
bundle install
bundle exec jekyll serve
```

预览草稿加 `--drafts`。页面代码放在 `_layouts/`，可跨站复用的背景和表面规则在 `assets/frostglass.css`，博客布局在 `assets/blog.css`，动效在 `assets/blog.js`。头图、双狼横竖屏背景和图标复用 Staadnauvaal Index 素材的本地副本，不向家庭服务器请求图片。

## 部署

源为 `blog` 分支的 `/ (root)`，而不是旧站分支。`main` 不需要修改。私有仓库的 Pages 发布资格取决于 GitHub 方案；不要为开启 Pages 而把带有旧历史的仓库改公开。公开站点需要先在 GitHub 验证自定义域，再绑定站点；DNSPod 仅为 `blog` 增加 CNAME，指向 `kruziikloksu.github.io`。最后启用 HTTPS 强制跳转并验证域名、文章和 RSS。

页眉以与 Index 相同的 `assets/suite/` 组件渲染，头图区共用 `assets/staad-feature-v1.css` 的版式与遮罩。本地保留这些资源，正文访问不依赖家中网关在线。
