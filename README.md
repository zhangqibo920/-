<div align="center">
  <img src="static/logo.jpg" width="120" height="120" alt="寸图智裁 Logo" style="border-radius: 20px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
  <h1>寸图智裁</h1>
  <p><strong>智能图片处理专家</strong> | 自动裁剪图片工具</p>
  
  [![Version](https://img.shields.io/badge/version-1.0.2-blue.svg)](https://github.com/your-username/your-repo)
  [![Platform](https://img.shields.io/badge/platform-uni--app-green.svg)](https://uniapp.dcloud.io/)
  [![License](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
</div>

---

## 🎯 项目简介

寸图智裁是一款专注于**预设标准尺寸 + 自动精准裁剪**的智能图片处理工具，采用圆润简洁的年轻化设计，零学习成本操作，轻松搞定所有图片尺寸需求！

### ✨ 核心优势
- 🚀 **零学习成本** - 简洁直观的操作界面
- 🎯 **精准裁剪** - 智能识别 + 手动微调
- 📱 **多平台支持** - 微信小程序优先适配
- 💾 **本地处理** - 保护隐私，无需联网
- 🎨 **年轻化设计** - 圆润简洁的视觉风格

寸图智裁是一款专注于"预设标准尺寸 + 自动精准裁剪"的工具类产品，覆盖应用商店图片（图标/截图）、证件照、打印照片等场景，满足开发者、运营人员及个人用户的高效裁剪需求。

## 功能特性

### 核心功能模块
- **图片上传与加载**：支持相册选择和相机拍摄，兼容JPG/PNG/WEBP格式
- **预设尺寸选择**：内置应用商店、证件照、打印照片、自定义四大类标准尺寸
- **自动裁剪与手动微调**：智能识别核心内容，支持手动调整裁剪框
- **图片导出与分享**：支持多种质量和格式导出，可分享至微信等平台
- **基础设置与帮助**：主题切换、缓存清理、帮助中心等功能

### 技术栈
- 前端框架：uni-app (Vue.js)
- 平台支持：微信小程序（优先），可扩展至iOS/Android App

## 项目结构

```
├── pages/                 # 页面文件
│   ├── index/            # 首页
│   ├── upload/           # 上传页面
│   ├── size/             # 尺寸选择页面
│   ├── crop/             # 裁剪页面
│   ├── result/           # 结果页面
│   └── settings/         # 设置页面
├── static/               # 静态资源
│   ├── tabbar/           # 底部导航图标
│   └── icons/            # 功能图标
├── App.vue              # 应用入口
├── main.js              # 主程序入口
├── manifest.json        # 应用配置
├── pages.json           # 页面配置
└── uni.scss             # 样式变量
```

## 安装与运行

### 环境要求
- HBuilderX 3.0+
- 微信开发者工具（小程序调试）

### 运行步骤
1. 使用HBuilderX打开项目
2. 配置manifest.json中的小程序AppID
3. 运行到微信开发者工具
4. 在微信开发者工具中预览和调试

## 图标文件说明

项目需要以下图标文件，请按以下规格创建：

### 底部导航图标 (static/tabbar/)
- `home.png` / `home-active.png` - 首页图标 (48×48px)
- `settings.png` / `settings-active.png` - 设置图标 (48×48px)

### 功能图标 (static/)
- `upload-icon.png` - 上传图标 (120×120px)
- `app-icon.png` - 应用商店图标 (80×80px)
- `id-photo.png` - 证件照图标 (80×80px)
- `camera-icon.png` - 相机图标 (120×120px)
- `album-icon.png` - 相册图标 (120×120px)
- `success-icon.png` - 成功图标 (120×120px)
- `wechat-icon.png` - 微信图标 (80×80px)
- `moments-icon.png` - 朋友圈图标 (80×80px)
- `save-icon.png` - 保存图标 (80×80px)

### 图标设计建议
- 使用简洁的线性图标风格
- 主色调：#007AFF（蓝色）
- 激活状态可使用填充效果
- 确保在不同背景色下清晰可见

## 开发说明

### 全局数据管理
应用使用App.vue中的globalData管理全局状态：
- `currentImage`: 当前处理的图片路径
- `selectedSize`: 用户选择的尺寸类型
- `exportQuality`: 导出质量设置
- `exportFormat`: 导出格式设置

### 页面路由
- 首页：`/pages/index/index`
- 上传页面：`/pages/upload/upload`
- 尺寸选择：`/pages/size/size`
- 裁剪页面：`/pages/crop/crop`
- 结果页面：`/pages/result/result`
- 设置页面：`/pages/settings/settings`

### 尺寸数据配置
尺寸数据在`pages/size/size.vue`中配置，包含：
- 应用商店类尺寸（图标、截图）
- 证件照类尺寸（一寸、二寸等）
- 打印照片类尺寸（五寸、六寸）
- 自定义尺寸输入

## 功能实现说明

### 图片处理流程
1. 用户选择/拍摄图片
2. 系统检查格式和大小，自动压缩大图
3. 用户选择预设尺寸或自定义尺寸
4. 系统自动识别核心内容进行裁剪
5. 用户手动微调裁剪框
6. 选择导出质量和格式
7. 保存到相册或分享

### 性能优化
- 大图片自动压缩至5MB以内
- 裁剪操作实时响应（延迟≤100ms）
- 图片缓存72小时自动清理
- 仅申请必要的相册和相机权限

## 后续开发计划

### P1优先级功能
- [ ] 人脸识别自动定位（证件照场景）
- [ ] 批量导出多尺寸图片
- [ ] 背景色替换功能
- [ ] 更精细的手动调整控件

### P2优先级功能
- [ ] 主题切换完整实现
- [ ] 多平台分享集成
- [ ] 帮助中心内容完善
- [ ] 性能监控和优化

## 注意事项

1. 小程序环境下，部分API需要用户授权才能使用
2. 图片处理功能在小程序中受限于微信API能力
3. 实际裁剪精度取决于原图质量和设备性能
4. 分享功能需要配置小程序分享参数

## 版权声明

本项目仅用于学习和演示目的，请勿用于商业用途。"# -"