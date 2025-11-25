<script>
	export default {
		globalData: {
			currentImage: null,
			selectedSize: null,
			exportQuality: 'standard',
			exportFormat: 'jpg',
			platformInfo: null,
			currentTheme: 'auto'
		},
		onLaunch: function() {
			console.log('App Launch')
			// 检测平台类型
			this.detectPlatform();
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		methods: {
			detectPlatform() {
				try {
					const systemInfo = uni.getSystemInfoSync();
					console.log('应用启动平台检测:', {
						platform: systemInfo.platform,
						system: systemInfo.system,
						uniPlatform: systemInfo.uniPlatform,
						brand: systemInfo.brand,
						model: systemInfo.model,
						version: systemInfo.version
					});
					
					// 设置全局平台信息
					this.globalData.platformInfo = {
						isHarmony: systemInfo.uniPlatform === 'harmony' || systemInfo.system?.includes('HarmonyOS') || systemInfo.platform === 'harmonyos',
						isWeixinMP: systemInfo.uniPlatform === 'mp-weixin',
						isAlipayMP: systemInfo.uniPlatform === 'mp-alipay',
						isH5: systemInfo.uniPlatform === 'web' || systemInfo.platform === 'h5',
						platform: systemInfo.platform,
						uniPlatform: systemInfo.uniPlatform,
						system: systemInfo.system
					};
					
					// 平台特有初始化
					if (this.globalData.platformInfo.isHarmony) {
						console.log('鸿蒙平台初始化');
						this.initHarmonyFeatures();
					} else if (this.globalData.platformInfo.isWeixinMP) {
						console.log('微信小程序初始化');
						this.initWeixinMPFeatures();
					}
					
				} catch (error) {
					console.error('平台检测失败:', error);
				}
			},
			
			initHarmonyFeatures() {
				// 鸿蒙平台特有功能初始化
				if (typeof plus !== 'undefined') {
					// 监听鸿蒙系统事件
					plus.globalEvent.addEventListener('harmony:permission', (e) => {
						console.log('鸿蒙权限事件:', e);
					});
				}
			},
			
			initWeixinMPFeatures() {
				// 微信小程序特有功能初始化
				// 设置分享配置
				wx.showShareMenu({
					withShareTicket: true,
					menus: ['shareAppMessage', 'shareTimeline']
				});
			},
			
			applyTheme(theme) {
				// 只在H5平台下应用主题样式，小程序平台不支持
				if (this.globalData.platformInfo?.isH5 && typeof document !== 'undefined') {
					if (theme === 'dark') {
						document.body.style.backgroundColor = '#1a1a1a';
						document.body.style.color = '#ffffff';
					} else if (theme === 'light') {
						document.body.style.backgroundColor = '#ffffff';
						document.body.style.color = '#000000';
					} else {
						// 跟随系统（仅H5支持）
						if (typeof window !== 'undefined' && window.matchMedia) {
							const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
							if (prefersDark) {
								document.body.style.backgroundColor = '#1a1a1a';
								document.body.style.color = '#ffffff';
							} else {
								document.body.style.backgroundColor = '#ffffff';
								document.body.style.color = '#000000';
							}
						}
					}
				}
				
				// 保存主题设置到全局数据
				this.globalData.currentTheme = theme;
			}
		}
	}
</script>

<style lang="scss">
	@import '@/uni_modules/tuniaoui-vue3/index.css';
	/* 青春风全局样式 */
	page {
		background-color: $neutral-bg;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
	}
	
	/* 按钮通用样式 - 青春风 */
	button {
		border-radius: $border-radius-lg;
		font-size: 32rpx;
		font-weight: 500;
		transition: all 0.2s ease;
	}
	
	button::after {
		border: none;
	}
	
	button:active {
		transform: scale(0.98);
	}
	
	/* 主按钮样式 */
	.btn-primary {
		background: $primary-gradient;
		color: #FFFFFF;
		box-shadow: $button-shadow;
	}
	
	.btn-primary:active {
		box-shadow: 0 4px 12px rgba(66, 194, 255, 0.2);
	}
	
	/* 次按钮样式 */
	.btn-secondary {
		background: #FFFFFF;
		color: $primary-color;
		border: 2rpx solid $neutral-border;
	}
	
	.btn-secondary:active {
		background: rgba(66, 194, 255, 0.05);
	}
	
	/* 输入框通用样式 - 青春风 */
	input, textarea {
		border: 2rpx solid $neutral-border;
		border-radius: $border-radius-md;
		padding: 24rpx;
		font-size: 28rpx;
		background: #FFFFFF;
		transition: all 0.2s ease;
	}
	
	input:focus, textarea:focus {
		border-color: $primary-color;
		outline: none;
		box-shadow: 0 0 0 4rpx rgba(66, 194, 255, 0.1);
	}
	
	/* 卡片通用样式 */
	.card {
		background: #FFFFFF;
		border-radius: $border-radius-md;
		box-shadow: $card-shadow;
		overflow: hidden;
		transition: all 0.2s ease;
	}
	
	.card:active {
		transform: translateY(-2rpx);
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
	}
	
	/* 滚动条样式 */
	::-webkit-scrollbar {
		width: 0;
		height: 0;
		color: transparent;
	}
	
	/* 通用阴影效果 - 青春风 */
	.shadow-card {
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
	}
	
	.shadow-card:hover {
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
	}
	
	/* 青春风文字样式 */
	.text-primary {
		color: $primary-color;
	}
	
	.text-secondary {
		color: $neutral-text-secondary;
	}
	
	.text-success {
		color: $secondary-green;
	}
	
	.text-warning {
		color: $warning-color;
	}
	
	/* 圆角工具类 */
	.rounded-sm { border-radius: $border-radius-sm; }
	.rounded-md { border-radius: $border-radius-md; }
	.rounded-lg { border-radius: $border-radius-lg; }
	
	/* 渐变背景 */
	.bg-gradient-primary {
		background: $primary-gradient;
	}
	
	/* 加载动画 */
	.loading-spinner {
		border: 4rpx solid rgba(66, 194, 255, 0.2);
		border-top: 4rpx solid $primary-color;
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}
	
	@keyframes spin {
		0% { transform: rotate(0deg); }
		100% { transform: rotate(360deg); }
	}
</style>
