<template>
	<view class="container">

		<!-- 帮助中心 -->
		<view class="settings-section">
			<text class="section-title">帮助中心</text>

			<!-- 常见问题 -->
			<view class="help-item" @click="showFAQ">
				<text class="help-label">常见问题</text>
				<text class="help-arrow">›</text>
			</view>

			<!-- 联系我们 -->
			<view class="help-item" @click="showFeedback">
				<text class="help-label">联系我们</text>
				<text class="help-arrow">›</text>
			</view>

			<!-- 关于我们 -->
			<view class="help-item" @click="showAbout">
				<text class="help-label">关于我们</text>
				<text class="help-arrow">›</text>
			</view>
		</view>
		<!-- 基础设置 -->
		<view class="settings-section">
			<text class="section-title">基础设置</text>

			<!-- 清除缓存 -->
			<view class="setting-item">
				<text class="setting-label">清除缓存</text>
				<view class="cache-info">
					<text class="cache-size">{{ cacheSize }}</text>
					<button class="clear-btn" @click="clearCache">清除</button>
				</view>
			</view>

			<!-- 图片质量设置 -->
			<view class="setting-item">
				<text class="setting-label">图片质量</text>
				<view class="slider-container">
					<slider class="quality-slider" :value="imageQuality" @change="onQualityChange" min="10" max="100"
						step="10" activeColor="#42C2FF" inactiveColor="#E0E0E0" backgroundColor="#F0F0F0"
						:show-value="false" block-size="24" />
					<text class="quality-value">{{ imageQuality }}%</text>
				</view>
			</view>

			<!-- 自动保存开关 -->
			<view class="setting-item">
				<text class="setting-label">自动保存</text>
				<view class="switch-container" @click="toggleAutoSave">
					<view class="toggle-switch" :class="{ active: autoSave }">
						<view class="toggle-ball"></view>
					</view>
					<text class="switch-status">{{ autoSave ? '已开启' : '已关闭' }}</text>
				</view>
			</view>
		</view>
		<!-- 常见问题弹窗 -->
		<view class="modal" v-if="showFAQModal">
			<view class="modal-content">
				<view class="modal-header">
					<text class="modal-title">常见问题</text>
					<text class="modal-close" @click="showFAQModal = false">×</text>
				</view>
				<scroll-view class="modal-body" scroll-y="true">
					<view class="faq-item" v-for="(faq, index) in faqList" :key="index">
						<text class="faq-question">Q: {{ faq.question }}</text>
						<text class="faq-answer">A: {{ faq.answer }}</text>
					</view>
				</scroll-view>
			</view>
		</view>

		<!-- 反馈弹窗 -->
		<view class="modal" v-if="showFeedbackModal">
			<view class="modal-content">
				<view class="modal-header">
					<text class="modal-title">联系我们</text>
					<text class="modal-close" @click="showFeedbackModal = false">×</text>
				</view>
				<view class="modal-body">
					<!-- 使用图鸟UI的TnSwitchTab组件 -->
					<TnSwitchTab v-model="currentTabIndex" :tabs="tabs" activeBgColor="$primary-color"
						activeTextColor="#000000">
						<!-- 微信联系方式 -->
						<view v-if="currentTabIndex === 0" class="contact-content">
							<view class="contact-section">
								<image class="contact-qr-code" src="/static/images/wechat.jpg" mode="aspectFit"
									@click="saveQRCode('/static/images/wechat.jpg', '客服微信二维码')"></image>
								<text class="contact-desc">点击图片保留到本地</text>
								<text class="contact-title">扫码添加客服微信</text>
								<text class="contact-desc">工作时间：周一至周五 9:00-18:00</text>
								<text class="contact-desc">客服会第一时间回复您的问题</text>
							</view>
						</view>

						<!-- QQ联系方式 -->
						<view v-if="currentTabIndex === 1" class="contact-content">
							<view class="contact-section qq-section">
								<!-- QQ群二维码 -->
								<image class="contact-qr-code" src="/static/images/qq.jpg" mode="aspectFit"
									@click="saveQRCode('/static/images/qq.jpg', 'QQ群二维码')"></image>
								<text class="contact-desc">点击图片保留到本地</text>
								<!-- 群信息卡片 -->
								<view class="qq-group-info-card">
									<view class="qq-group-header">
										<text class="group-title">寸图智裁官方交流群</text>
									</view>
									<view class="qq-group-info">
										<text class="qq-group-label">群号：</text>
										<text class="qq-group-number">627533557</text>
										<button class="copy-btn" @click="copyQQGroup">复制</button>
									</view>
								</view>
								<!-- 服务时间 -->
								<text class="contact-desc service-time">服务时间：工作日 9:00-18:00</text>
							</view>
						</view>
					</TnSwitchTab>
				</view>
			</view>
		</view>

		<!-- 关于弹窗 -->
		<view class="modal" v-if="showAboutModal">
			<view class="modal-content">
				<view class="modal-header">
					<text class="modal-title">关于我们</text>
					<text class="modal-close" @click="showAboutModal = false">×</text>
				</view>
				<view class="modal-body">
					<image class="about-logo" src="/static/logo.jpg"></image>
					<text class="app-name">寸图智裁</text>
					<text class="app-version">版本号：V1.0.0</text>
					<text class="app-update">更新时间：2025-11-11</text>
					<view class="about-links">
						<text class="link-item" @click="openPrivacyPolicy">隐私政策</text>
						<text class="link-separator">|</text>
						<text class="link-item" @click="openUserAgreement">用户协议</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import TnSwitchTab from '@/uni_modules/tuniaoui-vue3/components/switch-tab/src/switch-tab.vue'

	export default {
		components: {
			TnSwitchTab
		},
		data() {
			return {
				// 基础设置数据
				cacheSize: '2.5MB',
				imageQuality: 80, // 图片质量百分比
				batchSize: 3, // 批量处理数量
				autoSave: true, // 自动保存开关
				watermark: false, // 水印开关

				// 高级设置数据
				currentFormat: 'jpeg', // 当前输出格式
				showFormatList: false, // 是否显示格式选择列表
				compressionLevel: 'medium', // 压缩强度

				// 弹窗状态
				showFAQModal: false,
				showFeedbackModal: false,
				showAboutModal: false,
				currentTabIndex: 0, // 当前选中的标签索引
				tabs: ['微信', 'QQ'], // 标签数组

				// 格式选项
				formatOptions: [{
						value: 'jpeg',
						name: 'JPEG',
						description: '适合照片，文件小'
					},
					{
						value: 'png',
						name: 'PNG',
						description: '支持透明，质量高'
					},
					{
						value: 'webp',
						name: 'WebP',
						description: '现代格式，压缩好'
					}
				],

				// 压缩等级选项
				compressionLevels: [{
						value: 'low',
						name: '低压缩',
						description: '质量优先'
					},
					{
						value: 'medium',
						name: '中压缩',
						description: '平衡模式'
					},
					{
						value: 'high',
						name: '高压缩',
						description: '大小优先'
					}
				],



				// FAQ数据
				faqList: [{
						question: '为什么裁剪后图片模糊？',
						answer: '可能是原图分辨率较低或压缩过度，建议使用高清原图并选择高质量导出。'
					},
					{
						question: '应用商店尺寸是否会更新？',
						answer: '我们会定期更新应用商店尺寸标准，请保持应用最新版本。'
					},
					{
						question: '支持哪些图片格式？',
						answer: '支持 JPG、PNG、WEBP 格式，其他格式会自动提示转换。'
					},
					{
						question: '如何批量导出多尺寸？',
						answer: '选择小米多尺寸等批量选项，系统会自动生成多个尺寸的图片。'
					}
				]
			}
		},
		methods: {
			// 清除缓存
			clearCache() {
				uni.showModal({
					title: '确认清除',
					content: '确定清除所有缓存吗？清除后未导出的裁剪图片将丢失。',
					success: (res) => {
						if (res.confirm) {
							// 清除缓存逻辑
							uni.clearStorageSync();
							this.cacheSize = '0MB';
							uni.showToast({
								title: '缓存清除成功',
								icon: 'success'
							});
						}
					}
				});
			},

			// 图片质量改变
			onQualityChange(e) {
				this.imageQuality = e.detail.value;
				// 保存到本地存储
				uni.setStorageSync('imageQuality', this.imageQuality);
				uni.showToast({
					title: `质量已设置为 ${this.imageQuality}%`,
					icon: 'none'
				});
			},

			// 增加批量处理数量
			increaseBatch() {
				if (this.batchSize < 20) {
					this.batchSize++;
					uni.setStorageSync('batchSize', this.batchSize);
				}
			},

			// 减少批量处理数量
			decreaseBatch() {
				if (this.batchSize > 1) {
					this.batchSize--;
					uni.setStorageSync('batchSize', this.batchSize);
				}
			},

			// 切换自动保存
			toggleAutoSave() {
				this.autoSave = !this.autoSave;
				uni.setStorageSync('autoSave', this.autoSave);
				uni.showToast({
					title: this.autoSave ? '已开启自动保存' : '已关闭自动保存',
					icon: 'none'
				});
			},

			// 切换水印
			toggleWatermark() {
				this.watermark = !this.watermark;
				uni.setStorageSync('watermark', this.watermark);
				uni.showToast({
					title: this.watermark ? '已开启水印' : '已关闭水印',
					icon: 'none'
				});
			},

			// 切换格式列表显示
			toggleFormatList() {
				this.showFormatList = !this.showFormatList;
			},

			// 选择输出格式
			selectFormat(format) {
				this.currentFormat = format;
				this.showFormatList = false;
				uni.setStorageSync('outputFormat', format);

				const formatNames = {
					'jpeg': 'JPEG',
					'png': 'PNG',
					'webp': 'WebP'
				};

				uni.showToast({
					title: `已选择 ${formatNames[format]} 格式`,
					icon: 'none'
				});
			},

			// 选择压缩等级
			selectCompression(level) {
				this.compressionLevel = level;
				uni.setStorageSync('compressionLevel', level);

				const levelNames = {
					'low': '低压缩',
					'medium': '中压缩',
					'high': '高压缩'
				};

				uni.showToast({
					title: `已选择 ${levelNames[level]}`,
					icon: 'none'
				});
			},



			// 显示常见问题
			showFAQ() {
				this.showFAQModal = true;
			},

			// 显示联系我们
			showFeedback() {
				this.showFeedbackModal = true;
			},

			// 复制QQ群号 - 多平台兼容版本
			copyQQGroup() {
				const qqGroupNumber = '627533557';
				const systemInfo = uni.getSystemInfoSync();
				const uniPlatform = systemInfo.uniPlatform || '';
				const platform = systemInfo.platform || '';
				const isHarmony = uniPlatform === 'harmony' || platform === 'harmonyos' || (systemInfo.system && systemInfo
					.system.includes('HarmonyOS'));
				const isWechat = uniPlatform === 'mp-weixin';

				console.log('当前平台信息:', {
					uniPlatform,
					platform,
					system: systemInfo.system,
					isHarmony,
					isWechat
				});

				// 创建一个Promise版本的setClipboardData
				const setClipboardDataPromise = (data) => {
					return new Promise((resolve, reject) => {
						try {
							uni.setClipboardData({
								data: data,
								success: (res) => resolve(res),
								fail: (err) => reject(err)
							});
						} catch (e) {
							reject(e);
						}
					});
				};

				// 平台特定的复制处理
				const handleCopy = async () => {
					try {
						// 1. 先尝试标准的复制API
						console.log('尝试使用标准API复制:', qqGroupNumber);
						await setClipboardDataPromise(qqGroupNumber);

						// 2. 复制成功后，使用getClipboardData验证是否真的复制成功
						const clipboardRes = await new Promise((resolve) => {
							uni.getClipboardData({
								success: resolve,
								fail: () => resolve({
									data: null
								})
							});
						});

						if (clipboardRes.data === qqGroupNumber) {
							console.log('复制并验证成功');
							uni.showToast({
								title: '群号已复制',
								icon: 'success',
								duration: 2000
							});
						} else {
							throw new Error('验证失败，剪贴板数据不匹配');
						}
					} catch (err) {
						console.error('复制失败:', err);

						// 3. 失败时的降级方案
						if (isHarmony) {
							// 鸿蒙平台降级方案
							uni.showModal({
								title: '群号信息',
								content: `QQ群号: ${qqGroupNumber}\n\n请手动记录此群号`,
								showCancel: false,
								confirmText: '知道了'
							});
						} else if (isWechat) {
							// 微信小程序降级方案
							uni.showModal({
								title: '群号信息',
								content: `QQ群号: ${qqGroupNumber}\n\n复制失败，请手动记录`,
								showCancel: false,
								confirmText: '知道了'
							});
						} else {
							// 其他平台降级方案
							uni.showModal({
								title: '群号信息',
								content: `QQ群号: ${qqGroupNumber}`,
								showCancel: false,
								confirmText: '确定'
							});
						}
					}
				};

				// 执行复制操作
				handleCopy();
			},

			// 保存二维码到相册 - 针对鸿蒙和微信小程序优化
			saveQRCode(imageUrl, title) {
				// 获取平台信息
				const systemInfo = uni.getSystemInfoSync();
				const uniPlatform = systemInfo.uniPlatform;
				const platform = systemInfo.platform;
				const isHarmony = uniPlatform === 'harmony' || platform === 'harmonyos' || systemInfo.system?.includes(
					'HarmonyOS');
				const isWechat = uniPlatform === 'mp-weixin';

				console.log('保存二维码平台信息:', {
					uniPlatform,
					platform,
					isHarmony,
					isWechat
				});

				// 先提示用户将要保存
				uni.showModal({
					title: '保存二维码',
					content: `确定要保存${title}到相册吗？`,
					success: async (res) => {
						if (res.confirm) {
							try {
								// 先检查权限
								if (isWechat) {
									// 微信小程序先请求权限
									const authSetting = await uni.getSetting();
									if (!authSetting.authSetting['scope.writePhotosAlbum']) {
										console.log('需要请求微信相册写入权限');
										const authResult = await uni.authorize({
											scope: 'scope.writePhotosAlbum'
										});
										console.log('权限请求结果:', authResult);
									}
								}

								// 对于本地资源，不需要下载，直接使用
								let filePath = imageUrl;

								// 如果是远程URL才需要下载
								if (imageUrl.startsWith('http')) {
									console.log('开始下载远程图片');
									const downloadRes = await uni.downloadFile({
										url: imageUrl,
										success: () => {},
										fail: () => {}
									});

									if (downloadRes.statusCode !== 200) {
										throw new Error('下载图片失败');
									}
									filePath = downloadRes.tempFilePath;
								}

								console.log('准备保存图片，路径:', filePath);

								// 鸿蒙平台特殊处理
								if (isHarmony) {
									// 鸿蒙平台保存逻辑
									console.log('使用鸿蒙平台保存逻辑');

									// 尝试直接保存
									uni.saveImageToPhotosAlbum({
										filePath: filePath,
										success: () => {
											console.log('鸿蒙平台保存成功');
											uni.showToast({
												title: `二维码已保存到相册`,
												icon: 'success'
											});
										},
										fail: (err) => {
											console.error('鸿蒙平台保存失败:', err);
											// 鸿蒙平台可能需要使用其他API，这里提供提示
											uni.showModal({
												title: '保存失败',
												content: '请在设置中开启相册写入权限后重试',
												success: (modalRes) => {
													if (modalRes.confirm) {
														// 跳转到系统设置
														uni.openSetting();
													}
												}
											});
										}
									});
								} else {
									// 微信小程序或其他平台
									console.log('使用标准保存逻辑');
									uni.saveImageToPhotosAlbum({
										filePath: filePath,
										success: () => {
											console.log('保存成功');
											uni.showToast({
												title: `二维码已保存到相册`,
												icon: 'success'
											});
										},
										fail: (err) => {
											console.error('保存失败:', err);
											// 微信小程序权限被拒绝的处理
											if (isWechat && err.errMsg.indexOf('auth deny') !== -
												1) {
												uni.showModal({
													title: '提示',
													content: '需要授权相册权限才能保存图片，请在设置中开启权限',
													success: (modalRes) => {
														if (modalRes.confirm) {
															uni.openSetting();
														}
													}
												});
											} else {
												uni.showToast({
													title: '保存失败，请重试',
													icon: 'none'
												});
											}
										}
									});
								}
							} catch (error) {
								console.error('保存二维码异常:', error);
								uni.showToast({
									title: '保存失败：' + (error.message || '未知错误'),
									icon: 'none'
								});
							}
						}
					}
				});
			},

			// 显示关于我们
			showAbout() {
				this.showAboutModal = true;
			},

			// 打开隐私政策
			openPrivacyPolicy() {
				uni.navigateTo({
					url: '/pages/privacy/privacy'
				});
			},

			// 打开用户协议
			openUserAgreement() {
				uni.navigateTo({
					url: '/pages/agreement/agreement'
				});
			},

			// 加载保存的设置
			loadSavedSettings() {
				// 加载用户设置
				const savedSettings = uni.getStorageSync('userSettings') || {};
				this.currentFormat = savedSettings.format || 'jpeg';
				this.compressionLevel = savedSettings.compression || 'medium';
				this.batchSize = savedSettings.batchSize || 3;
				this.imageQuality = savedSettings.imageQuality || 80;
				this.autoSave = savedSettings.autoSave !== false;

				console.log('设置已加载:', savedSettings);
			},

			// 页面生命周期函数
			onLoad() {
				this.loadSavedSettings();
			},

			onShow() {
				// 页面显示时初始化
			},

			mounted() {
				// 组件挂载完成
			}
		},
	}
</script>

<style scoped lang="scss">
	@import '@/uni.scss';

	.container {
		padding: 40rpx;
		min-height: 100vh;
		background: linear-gradient(135deg, #E3F2FD 0%, #FCE4EC 100%);
		position: relative;
		overflow: hidden;
	}

	.container::before {
		content: '';
		position: absolute;
		top: -200rpx;
		right: -200rpx;
		width: 400rpx;
		height: 400rpx;
		background: radial-gradient(circle, rgba(66, 194, 255, 0.1) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 0;
	}

	.container::after {
		content: '';
		position: absolute;
		bottom: -150rpx;
		left: -150rpx;
		width: 300rpx;
		height: 300rpx;
		background: radial-gradient(circle, rgba(255, 184, 0, 0.08) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 0;
	}

	.header {
		text-align: center;
		margin-bottom: 60rpx;
		position: relative;
		z-index: 1;
	}

	.title {
		font-size: 48rpx;
		font-weight: 700;
		color: $neutral-text;
		position: relative;
		display: inline-block;
		padding-bottom: 16rpx;
	}

	.title::after {
		content: '';
		position: absolute;
		bottom: 0;
		left: 50%;
		transform: translateX(-50%);
		width: 60rpx;
		height: 4rpx;
		background: $primary-gradient;
		border-radius: 2rpx;
	}

	.settings-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 40rpx;
		margin-bottom: 40rpx;
		box-shadow: $card-shadow;
		position: relative;
		z-index: 1;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		overflow: hidden;
	}



	.section-title {
		display: block;
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 30rpx;
		position: relative;
		padding-left: 16rpx;
	}

	.section-title::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 6rpx;
		height: 20rpx;
		background: $secondary-pink;
		border-radius: 3rpx;
	}

	.setting-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 30rpx 0;
		border-bottom: 1rpx solid $neutral-border;
		transition: all 0.3s ease;
	}

	.setting-item:last-child {
		border-bottom: none;
	}

	.setting-label {
		font-size: 28rpx;
		color: $neutral-text;
		font-weight: 500;
	}



	.cache-info {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.cache-size {
		font-size: 26rpx;
		color: $neutral-text-secondary;
		font-weight: 500;
		background: rgba(66, 194, 255, 0.1);
		padding: 8rpx 16rpx;
		border-radius: 20rpx;
		min-width: 100rpx;
		text-align: center;
	}

	.clear-btn {
		background: $uni-color-error;
		color: #FFFFFF;
		border: none;
		border-radius: 24rpx;
		padding: 12rpx 32rpx;
		font-size: 24rpx;
		font-weight: 600;
		transition: all 0.2s ease;
		box-shadow: 0 4rpx 12rpx rgba(255, 68, 68, 0.2);
		line-height: 1.5;
	}

	.clear-btn:active {
		box-shadow: 0 2rpx 8rpx rgba(255, 68, 68, 0.15);
	}

	.help-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 30rpx 0;
		border-bottom: 1rpx solid $neutral-border;
		transition: all 0.3s ease;
	}

	.help-item:active {
		background: rgba(66, 194, 255, 0.05);
	}

	.help-item:last-child {
		border-bottom: none;
	}

	.help-label {
		font-size: 28rpx;
		color: $neutral-text;
		font-weight: 500;
	}

	.help-arrow {
		font-size: 32rpx;
		color: $neutral-text-secondary;
		transition: transform 0.3s ease;
	}

	.help-item:active .help-arrow {
		transform: translateX(4rpx);
	}

	.modal {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		backdrop-filter: blur(4rpx);
	}

	.modal-content {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		width: 90%;
		max-width: 600rpx;
		max-height: 80vh;
		display: flex;
		flex-direction: column;
		box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.15);
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		overflow: hidden;
		position: relative;
	}

	.modal-content::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 6rpx;
		border-radius: $border-radius-lg $border-radius-lg 0 0;
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 40rpx 40rpx 20rpx;
		border-bottom: 2rpx solid $neutral-border;
		position: relative;
		z-index: 1;
	}

	.modal-title {
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
	}

	.modal-close {
		font-size: 40rpx;
		color: $neutral-text-secondary;
		padding: 10rpx;
		transition: all 0.2s ease;
		border-radius: 50%;
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.modal-close:active {
		background: rgba(66, 194, 255, 0.1);
		transform: scale(0.9);
	}

	.modal-body {
		flex: 1;
		padding: 20rpx;
		overflow-y: auto;
		max-height: 60vh;
	}

	.faq-item {
		width: 80%;
		margin-bottom: 30rpx;
		padding: 30rpx;
		background: #FFFFFF;
		border-radius: $border-radius-md;
		border: 2rpx solid rgba(66, 194, 255, 0.2);
		box-shadow: 0 2rpx 10rpx rgba(66, 194, 255, 0.1);
	}

	.faq-question {
		display: block;
		font-size: 28rpx;
		font-weight: 600;
		color: $primary-color;
		margin-bottom: 15rpx;
	}

	.faq-answer {
		display: block;
		font-size: 26rpx;
		color: $neutral-text-secondary;
		line-height: 1.6;
		font-weight: 400;
	}

	.about-logo {
		width: 120rpx;
		height: 120rpx;
		margin: 0 auto 20rpx;
		display: block;
		filter: drop-shadow(0 4rpx 8rpx rgba(0, 0, 0, 0.1));
	}

	.app-name {
		display: block;
		font-size: 32rpx;
		font-weight: 700;
		color: $neutral-text;
		text-align: center;
		margin-bottom: 15rpx;
		letter-spacing: 1rpx;
	}

	.app-version,
	.app-update {
		display: block;
		font-size: 26rpx;
		color: $neutral-text-secondary;
		text-align: center;
		margin-bottom: 10rpx;
		font-weight: 500;
	}

	.about-links {
		display: flex;
		justify-content: center;
		align-items: center;
		margin-top: 30rpx;
	}

	.link-item {
		font-size: 26rpx;
		color: $primary-color;
		padding: 10rpx 20rpx;
		font-weight: 500;
		transition: all 0.2s ease;
		border-radius: $border-radius-sm;
	}

	.link-item:active {
		background: rgba(66, 194, 255, 0.1);
	}

	.link-separator {
		color: $neutral-border;
		margin: 0 10rpx;
	}

	/* 内容区域样式 */
	.contact-content {
		padding: 20rpx 0;
		text-align: center;
	}

	/* 统一联系方式区域样式 */
	.contact-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 30rpx 0;
	}

	/* QQ专区特有样式 */
	.qq-section {
		position: relative;
	}

	/* 联系图标样式 */
	.contact-icon {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		background: #FFFFFF;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
		margin-bottom: 20rpx;
	}

	.contact-icon image {
		width: 50rpx;
		height: 50rpx;
	}

	/* 统一二维码样式 */
	.contact-qr-code {
		width: 320rpx;
		height: 320rpx;
		margin-bottom: 30rpx;
		border-radius: $border-radius-md;
		box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.12);
		transition: transform 0.3s ease;
	}

	.contact-qr-code:active {
		transform: scale(0.98);
	}

	/* 统一标题样式 */
	.contact-title {
		display: block;
		font-size: 34rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 20rpx;
		letter-spacing: 1rpx;
	}

	/* 统一描述样式 */
	.contact-desc {
		display: block;
		font-size: 26rpx;
		color: $neutral-text-secondary;
		margin-bottom: 15rpx;
		line-height: 1.6;
		text-align: center;
		padding: 0 20rpx;
	}

	/* 服务时间样式 */
	.service-time {
		font-size: 24rpx;
		color: $primary-color;
		background: rgba(66, 194, 255, 0.1);
		padding: 8rpx 20rpx;
		border-radius: 20rpx;
		margin: 20rpx 0;
	}

	/* 功能特性列表 */
	.qq-features {
		width: 90%;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20rpx;
		margin: 25rpx 0;
	}

	.feature-item {
		display: flex;
		align-items: center;
		gap: 10rpx;
		background: #FFFFFF;
		padding: 16rpx 20rpx;
		border-radius: $border-radius-md;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
	}

	.feature-icon {
		width: 32rpx;
		height: 32rpx;
		background: $primary-color;
		color: #FFFFFF;
		border-radius: 50%;
		font-size: 20rpx;
		font-weight: bold;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.feature-text {
		font-size: 24rpx;
		color: $neutral-text;
		line-height: 1.4;
		flex: 1;
	}

	/* 快速加入按钮 */
	.join-qq-group-btn {
		background: linear-gradient(135deg, $primary-color 0%, #3BA0FF 100%);
		color: #FFFFFF;
		border: none;
		border-radius: 36rpx;
		padding: 20rpx 60rpx;
		font-size: 30rpx;
		font-weight: 600;
		margin-top: 20rpx;
		box-shadow: 0 8rpx 24rpx rgba(66, 194, 255, 0.3);
		transition: all 0.3s ease;
	}

	.join-qq-group-btn:active {
		transform: scale(0.96);
		box-shadow: 0 4rpx 16rpx rgba(66, 194, 255, 0.2);
	}

	.join-text {
		letter-spacing: 2rpx;
	}

	/* QQ群信息区域 */
	/* QQ群信息卡片样式 */
	.qq-group-info-card {
		width: 90%;
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%);
		border-radius: $border-radius-lg;
		padding: 25rpx;
		margin: 25rpx 0;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.08);
		border: 2rpx solid rgba(66, 194, 255, 0.15);
	}

	.qq-group-header {
		text-align: center;
		margin-bottom: 20rpx;
		padding-bottom: 20rpx;
		border-bottom: 1rpx solid $neutral-border;
	}

	.group-title {
		display: block;
		font-size: 30rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 8rpx;
	}

	.group-member-count {
		display: block;
		font-size: 24rpx;
		color: $neutral-text-secondary;
		background: rgba(66, 194, 255, 0.1);
		padding: 6rpx 16rpx;
		border-radius: 16rpx;
		margin: 0 auto;
		width: fit-content;
	}

	.qq-group-info {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16rpx;
		flex-wrap: wrap;
	}

	.qq-group-label {
		font-size: 28rpx;
		color: $neutral-text;
		font-weight: 500;
	}

	.qq-group-number {
		font-size: 30rpx;
		color: $primary-color;
		font-weight: 700;
		background: rgba(66, 194, 255, 0.15);
		padding: 12rpx 24rpx;
		border-radius: 28rpx;
		min-width: 200rpx;
		text-align: center;
		letter-spacing: 2rpx;
	}

	/* 复制按钮样式 */
	.copy-btn {
		background: $primary-color;
		color: #FFFFFF;
		border: none;
		border-radius: 28rpx;
		padding: 14rpx 36rpx;
		font-size: 26rpx;
		font-weight: 600;
		transition: all 0.2s ease;
		box-shadow: 0 4rpx 16rpx rgba(66, 194, 255, 0.3);
		line-height: 1.5;
	}

	.copy-btn:active {
		box-shadow: 0 2rpx 10rpx rgba(66, 194, 255, 0.2);
		transform: scale(0.95);
	}

	/* ================== 新增高级设置样式 ================== */

	/* 图片质量滑块样式 */
	.slider-container {
		display: flex;
		align-items: center;
		gap: 20rpx;
		flex: 1;
		justify-content: flex-end;
	}

	.quality-slider {
		flex: 1;
		max-width: 300rpx;
	}

	.quality-value {
		font-size: 28rpx;
		color: $primary-color;
		font-weight: 600;
		min-width: 80rpx;
		text-align: right;
	}

	/* 批量处理控制样式 */
	.batch-controls {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}

	.batch-btn {
		width: 60rpx;
		height: 60rpx;
		border: 2rpx solid $primary-color;
		background: #FFFFFF;
		color: $primary-color;
		border-radius: 50%;
		font-size: 32rpx;
		font-weight: 600;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.3s ease;
		line-height: 1;
	}

	.batch-btn:active {
		background: $primary-color;
		color: #FFFFFF;
		transform: scale(0.9);
	}

	.batch-btn:disabled {
		opacity: 0.5;
		transform: none;
	}

	.batch-value {
		font-size: 30rpx;
		color: $neutral-text;
		font-weight: 600;
		min-width: 60rpx;
		text-align: center;
	}

	/* 开关容器样式 */
	.switch-container {
		display: flex;
		align-items: center;
		gap: 16rpx;
		cursor: pointer;
	}

	/* 自定义开关样式 */
	.toggle-switch {
		position: relative;
		width: 80rpx;
		height: 44rpx;
		background: #E0E0E0;
		border-radius: 22rpx;
		transition: all 0.3s ease;
		border: 2rpx solid transparent;
	}

	.toggle-switch.active {
		background: linear-gradient(135deg, $primary-color 0%, #3BA0FF 100%);
	}

	.toggle-ball {
		position: absolute;
		top: 2rpx;
		left: 2rpx;
		width: 36rpx;
		height: 36rpx;
		background: #FFFFFF;
		border-radius: 50%;
		transition: all 0.3s ease;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.2);
	}

	.toggle-switch.active .toggle-ball {
		transform: translateX(36rpx);
	}

	.switch-status {
		font-size: 26rpx;
		color: $neutral-text-secondary;
		font-weight: 500;
	}

	/* 格式选择器样式 */
	.format-selector {
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 16rpx 24rpx;
		background: rgba(66, 194, 255, 0.05);
		border: 2rpx solid rgba(66, 194, 255, 0.2);
		border-radius: $border-radius-md;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.format-selector:active {
		background: rgba(66, 194, 255, 0.1);
		transform: scale(0.98);
	}

	.format-current {
		font-size: 28rpx;
		color: $primary-color;
		font-weight: 600;
	}

	.format-arrow {
		font-size: 20rpx;
		color: $neutral-text-secondary;
		transition: transform 0.3s ease;
	}

	.format-selector:active .format-arrow {
		transform: translateY(2rpx);
	}

	/* 格式选择列表样式 */
	.format-list {
		margin-top: 16rpx;
		background: #FFFFFF;
		border: 2rpx solid rgba(66, 194, 255, 0.15);
		border-radius: $border-radius-md;
		overflow: hidden;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
		animation: slideDown 0.3s ease;
	}

	@keyframes slideDown {
		from {
			opacity: 0;
			transform: translateY(-10rpx);
		}

		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.format-item {
		padding: 20rpx 24rpx;
		border-bottom: 1rpx solid rgba(0, 0, 0, 0.05);
		transition: all 0.3s ease;
		cursor: pointer;
	}

	.format-item:last-child {
		border-bottom: none;
	}

	.format-item:active {
		background: rgba(66, 194, 255, 0.05);
	}

	.format-item.active {
		background: rgba(66, 194, 255, 0.1);
		position: relative;
	}

	.format-item.active::after {
		content: '✓';
		position: absolute;
		right: 20rpx;
		top: 50%;
		transform: translateY(-50%);
		color: $primary-color;
		font-weight: bold;
	}

	.format-name {
		display: block;
		font-size: 28rpx;
		color: $neutral-text;
		font-weight: 600;
		margin-bottom: 4rpx;
	}

	.format-item.active .format-name {
		color: $primary-color;
	}

	.format-desc {
		display: block;
		font-size: 24rpx;
		color: $neutral-text-secondary;
	}

	.format-item.active .format-desc {
		color: $primary-color;
	}

	/* 压缩等级控制样式 */
	.compression-controls {
		display: flex;
		gap: 16rpx;
		width: 100%;
	}

	.compression-level {
		flex: 1;
		padding: 20rpx 16rpx;
		background: #FFFFFF;
		border: 2rpx solid $neutral-border;
		border-radius: $border-radius-md;
		text-align: center;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.compression-level:active {
		transform: scale(0.95);
	}

	.compression-level.active {
		background: linear-gradient(135deg, rgba(66, 194, 255, 0.1) 0%, rgba(59, 160, 255, 0.1) 100%);
		border-color: $primary-color;
		position: relative;
	}

	.compression-level.active::before {
		content: '';
		position: absolute;
		top: -2rpx;
		left: -2rpx;
		right: -2rpx;
		bottom: -2rpx;
		background: linear-gradient(135deg, $primary-color 0%, #3BA0FF 100%);
		border-radius: $border-radius-md;
		z-index: -1;
		opacity: 0.2;
	}

	.level-text {
		display: block;
		font-size: 26rpx;
		color: $neutral-text;
		font-weight: 600;
		margin-bottom: 4rpx;
	}

	.compression-level.active .level-text {
		color: $primary-color;
	}

	.level-desc {
		display: block;
		font-size: 22rpx;
		color: $neutral-text-secondary;
		line-height: 1.3;
	}

	.compression-level.active .level-desc {
		color: $primary-color;
	}

	/* 响应式调整 */
	@media (max-width: 375px) {
		.slider-container {
			gap: 12rpx;
		}

		.quality-slider {
			max-width: 200rpx;
		}

		.batch-controls {
			gap: 12rpx;
		}

		.batch-btn {
			width: 50rpx;
			height: 50rpx;
			font-size: 28rpx;
		}

		.compression-controls {
			flex-direction: column;
			gap: 12rpx;
		}
	}

	/* ================== 数据可视化面板样式 ================== */

	/* 统计概览卡片 */
	.stats-overview {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20rpx;
		margin-bottom: 40rpx;
	}

	.stat-card {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%);
		border-radius: $border-radius-lg;
		padding: 24rpx;
		display: flex;
		align-items: center;
		gap: 20rpx;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		transition: all 0.3s ease;
		position: relative;
		overflow: hidden;
	}

	.stat-card:active {
		transform: scale(0.95);
	}

	.stat-card::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 4rpx;
		background: linear-gradient(90deg, $primary-color 0%, #3BA0FF 100%);
	}

	.stat-icon {
		font-size: 48rpx;
		width: 80rpx;
		height: 80rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(66, 194, 255, 0.1);
		border-radius: 50%;
		flex-shrink: 0;
	}

	.stat-content {
		flex: 1;
		text-align: left;
	}

	.stat-value {
		display: block;
		font-size: 36rpx;
		font-weight: 700;
		color: $neutral-text;
		margin-bottom: 4rpx;
		letter-spacing: 1rpx;
	}

	.stat-label {
		display: block;
		font-size: 24rpx;
		color: $neutral-text-secondary;
		margin-bottom: 8rpx;
	}

	.stat-change {
		display: block;
		font-size: 22rpx;
		font-weight: 600;
		padding: 4rpx 12rpx;
		border-radius: 12rpx;
		line-height: 1.2;
	}

	.stat-change.up {
		color: #10B981;
		background: rgba(16, 185, 129, 0.1);
	}

	.stat-change.down {
		color: #EF4444;
		background: rgba(239, 68, 68, 0.1);
	}
</style>