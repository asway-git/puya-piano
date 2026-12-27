# 谱芽 · 钢琴识谱练习

在浏览器里看谱、弹琴、编辑自己的短曲，也可以导入 MusicXML 分手练习。无需注册，曲谱和练习记录保存在当前浏览器。换设备前请单独导出完整备份。

[在线练习](https://puya-piano.talentedeagle8.chatgpt.site/) · [使用说明](使用说明.md) · [项目交接文档](项目交接文档.md)

## 在电脑上运行

下载并解压项目，或用 Git 克隆仓库。直接打开 `web/index.html` 即可练习。要生成方便分享的离线版，请在安装了 Node.js 的电脑上打开项目根目录，在终端执行以下命令。

```powershell
node tools/package.cjs
```

双击生成的“谱芽.html”即可离线使用。“谱芽-静态网站.zip”用于静态网站部署。两个文件都能从源码生成，不随仓库提交。

网页源码、可直接播放的钢琴采样和第三方授权在 `web/`。预览、打包和测试脚本在 `tools/`。只有重新制作音源时才需要按 `tools/samples.cjs` 的说明另备原始采样和编码器。

## 如何保存一次修改

在项目根目录打开 PowerShell。开始工作前用 `git status` 检查本地修改，工作区干净时用 `git pull --ff-only` 获取远端更新。如有冲突或提示分支分叉，先停下来核对双方改动，避免强制推送。

假设这次只改了琴键样式，预览和测试完成后，逐行执行以下命令。请按实际改动替换文件名和提交说明。

```powershell
git status
git diff -- web/style.css
git add -- web/style.css
git diff --cached
git commit -m "调整手机横屏时的琴键宽度"
git push
```

`add` 选中要保存的改动，`commit` 在本机保存一个版本，`push` 将提交上传到 GitHub。推送后在仓库的 **Code** 页核对最新提交，点 **Commits** 可查看历史版本。推送不会更新 Sites 站点。

换电脑时，在希望存放项目的父目录执行 `git clone https://github.com/asway-git/puya-piano.git`，按提示登录有权限的 GitHub 账号。原电脑已有仓库，无需重复克隆。
