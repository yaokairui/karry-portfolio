# React Bits 参考与适配

本次全站翻新参考 [React Bits](https://github.com/DavidHDev/react-bits)，选用以下交互思路，按本项目的 Astro 静态输出要求实现轻量适配：

- [SpotlightCard](https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/Components/SpotlightCard)：指针位置驱动的柔光反馈。对应 `src/components/animations/Spotlight.astro` 及 `refined-motion.ts`，仅用于首页几何装置和联系面板，降低光照强度，不引入持续渲染或 WebGL。
- [BlurText](https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/TextAnimations/BlurText)：模糊到清晰的入场语言。对应 `refined-motion.ts`，使用原生 IntersectionObserver 和 Web Animations，对区域只播放一次。不是直接安装上游 React 组件。

保留已有 Astro 架构与依赖，不额外安装 Motion。关闭 JavaScript 时内容仍完整可读；减少动态效果偏好关闭渐入、跟随柔光和几何装置浮动。键盘焦点保持可见。

上游版权归 David Haz。完整声明见 [REACT-BITS-LICENSE.md](./REACT-BITS-LICENSE.md)。本地适配随此网站使用，不作为独立组件库分发。
