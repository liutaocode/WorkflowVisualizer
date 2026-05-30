# Claude Code 动态工作流 · 编排可视化

[English](README.md) · **简体中文** · [日本語](README.ja.md) · [한국어](README.ko.md)

**🔗 在线演示：<https://liutaocode.github.io/WorkflowVisualizer/>**

一个**纯静态、零依赖**的单页工具，用于可视化 [Claude Code](https://claude.com/claude-code) 的*动态工作流*——也就是把任务扇出到多个子 agent 的确定性 JavaScript 编排脚本。它讲解原语指令集，实时演示数据如何在工作流中流动，并内置一个**静态解析器**：仅从源码还原任意工作流的结构，**全程不执行任何代码**。

> 确定性留在结构里，随机性关进叶子里；协调者的上下文从设计上始终保持为空。

## 功能特性

- **原理模型与原语指令集** —— `agent` · `parallel` · `pipeline` · `phase` · `workflow` · `log` · `budget`，每个原语都带着明确的契约（并发上限、失败语义、什么会跨越边界）。
- **实时编排示意图** —— 数据驱动的动画图。阶段自左向右流动：看扇出如何展开、流水线如何无屏障地流动、parallel 屏障如何在进入下一阶段前汇齐每个单元；某个被丢弃的单元（`✗`）则表明故障被隔离、不会传染。
- **实时解析器** —— 粘贴或上传一个工作流脚本。先抹除字符串与注释，再纯粹依据原语调用的嵌套关系还原编排结构。**不执行任何代码。** 你会得到相位流、编排结构树、计数与输出 schema 契约，以及高亮显示检测到调用的源码视图。
- **上传即重绘** —— 拖入你自己的 `.js`（或直接粘贴），示意图**和**解析器面板会一起更新。
- **四种语言** —— English（默认）、简体中文、日本語、한국어。界面与解释性文字会被翻译；代码 token 按设计保持英文。
- **蓝图美学** —— 等宽字体、网格纸、制图刻度。无构建步骤、无框架、无埋点追踪。

## 如何使用

它就是一个普通静态页面——选最方便的方式即可：

```bash
# 1. 直接打开
open docs/index.html     # macOS（或双击文件）

# 2. 或本地起一个服务（推荐——字体与相对脚本能正常加载）
cd docs && python3 -m http.server 8000
# 然后访问 http://localhost:8000
```

### 用 GitHub Pages 免费发布

1. 把本仓库推送到 GitHub。
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch**。
3. 分支选 `main`，目录选 `/docs`，点击 **Save**。
4. 站点将上线于 `https://<你的用户名>.github.io/<仓库名>/`。

## 隐私

完全运行在浏览器端。**没有后端、没有统计分析、没有任何追踪。** 你上传或粘贴的工作流脚本都在本地浏览器中解析，绝不会离开你的设备。唯一的外部请求是向 Google Fonts 拉取字体。

## 项目结构

站点文件都放在 `docs/` 目录下，便于用 GitHub Pages 的 **/docs** 源直接发布。

| 文件 | 作用 |
| --- | --- |
| `docs/index.html` | 页面结构 + 内嵌的 `deep-research` 示例工作流 |
| `docs/styles.css` | 蓝图/制图风格主题与布局 |
| `docs/i18n.js` | EN / ZH / JA / KO 词典与语言切换 |
| `docs/parser.js` | 静态分析：抹除 → 查找原语调用 → 还原嵌套树 |
| `docs/diagram.js` | 数据驱动的动画 SVG 示意图 |
| `docs/app.js` | 渲染解析结果并连接交互控件 |

纯原生 HTML/CSS/JS——零依赖、无构建工具。字体：通过 Google Fonts 加载 IBM Plex Mono/Sans 与 Noto Sans SC/JP/KR。

## 许可证

[MIT](LICENSE) —— 可自由使用、修改与分享。
