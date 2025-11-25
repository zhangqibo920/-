<template>
	<view class="container">
		<!-- 上传方式选择 -->
		<view class="upload-options" v-if="!currentImage">
			<view class="option-item" @click="chooseImageFromAlbum">
				<image class="option-icon" src="/static/album-icon.png"></image>
				<text class="option-text">从相册选择</text>
			</view>
			<view class="option-item" @click="takePhoto">
				<image class="option-icon" src="/static/camera-icon.png"></image>
				<text class="option-text">拍照</text>
			</view>
		</view>
		
		<!-- 简化的图片预览区域 -->
		<view v-if="currentImage">
			<view class="simple-preview-container" :key="previewKey">
				<!-- 显示图片路径用于调试 -->
				<view class="debug-info">
					<text>图片路径: {{currentImage.substring(0, 30)}}...</text>
				</view>
				
				<!-- 单一图片组件，移除平台条件编译 -->
				<image 
					class="simple-preview-image" 
					:src="displayImagePath" 
					mode="aspectFit"
					@load="onImageLoad"
					@error="onImageError"
				></image>
				
				<view class="loading-overlay" v-if="isLoading">
					<view class="loading-spinner"></view>
					<text class="loading-text">{{loadingProgress}}%</text>
				</view>
			</view>
			
			<!-- 操作按钮 -->
			<view class="action-buttons">
				<button class="btn btn-secondary" @click="rechooseImage">重新选择</button>
				<button class="btn btn-primary" @click="navigateToSizeSelect" :disabled="!isImageLoaded">
					下一步：选择尺寸
				</button>
			</view>
		</view>
		
		<!-- 错误提示 -->
		<view class="error-message" v-if="errorMessage">
			<text>{{errorMessage}}</text>
			<button class="btn btn-error" @click="clearError">重新上传</button>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				currentImage: null,
				displayImagePath: '', // 实际用于显示的图片路径
				isLoading: false,
				loadingProgress: 0,
				isImageLoaded: false,
				errorMessage: '',
				quickSize: null,
				previewKey: 0 // 用于强制刷新预览
			}
		},
		onLoad(options) {
			if (options.quickSize) {
				this.quickSize = options.quickSize;
			}
		},
		onUnload() {
			uni.removeStorageSync('upload_state');
		},
		methods: {
			// 从相册选择图片
			async chooseImageFromAlbum() {
				await this.chooseImage('album');
			},
			
			// 拍照
			async takePhoto() {
				await this.chooseImage('camera');
			},
			
			// 保存状态到本地存储
			saveStateToStorage() {
				// H5端的blob:url地址关闭页面后会失效，不进行缓存
				// #ifdef H5
				if (this.currentImage && this.currentImage.startsWith('blob:')) {
					uni.removeStorageSync('upload_state');
					return;
				}
				// #endif
				const state = {
					currentImage: this.currentImage,
					isImageLoaded: this.isImageLoaded,
					timestamp: Date.now()
				};
				uni.setStorageSync('upload_state', state);
			},
			
			// 从本地存储恢复状态
			restoreStateFromStorage() {
				try {
					const state = uni.getStorageSync('upload_state');
					if (state && state.currentImage) {
						// 检查状态是否过期（24小时）
						const isExpired = Date.now() - state.timestamp > 24 * 60 * 60 * 1000;
						if (!isExpired) {
							this.currentImage = state.currentImage;
							this.isImageLoaded = state.isImageLoaded;
							// 同步到全局状态
							getApp().globalData.currentImage = state.currentImage;
							return true;
						}
					}
				} catch (error) {
					console.warn('恢复状态失败:', error);
				}
				return false;
			},
			
			// 选择图片
			chooseImage(sourceType) {
				// 检测平台类型
				const systemInfo = uni.getSystemInfoSync();
				const platform = systemInfo.platform;
				const uniPlatform = systemInfo.uniPlatform;
				
				console.log('上传平台信息:', { platform, uniPlatform, system: systemInfo.system });
				
				// 鸿蒙平台特殊处理
				if (uniPlatform === 'harmony' || systemInfo.system?.includes('HarmonyOS') || platform === 'harmonyos') {
					console.log('检测到鸿蒙平台，使用鸿蒙专用图片选择器');
					this.chooseImageHarmony(sourceType);
					return;
				}
				
				// 小程序和H5平台使用标准API
				this.chooseImageStandard(sourceType);
			},
			
			// 标准平台选择图片
			chooseImageStandard(sourceType) {
				uni.chooseImage({
					count: 1,
					sizeType: ['original', 'compressed'],
					sourceType: [sourceType],
					success: async (res) => {
						const filePath = res.tempFilePaths[0];
						const file = (res.tempFiles && res.tempFiles.length > 0) ? res.tempFiles[0] : null;
						await this.processImage(filePath, file);
					},
					fail: (err) => {
						console.error('选择图片失败:', err);
						if (err.errMsg !== 'chooseImage:fail cancel') {
							this.showError('选择图片失败，请重试');
						}
					}
				});
			},
			
			// 鸿蒙平台选择图片
			chooseImageHarmony(sourceType) {
				if (typeof plus !== 'undefined' && plus.android) {
					try {
						// 使用鸿蒙原生图片选择器
						const Intent = plus.android.importClass('android.content.Intent');
						const main = plus.android.runtimeMainActivity();
						
						const intent = new Intent(Intent.ACTION_PICK);
						intent.setType('image/*');
						
						main.onActivityResult = (requestCode, resultCode, data) => {
							if (resultCode === -1 && data) {
								const uri = data.getData();
								if (uri) {
									// 获取图片路径
									const ContentResolver = plus.android.importClass('android.content.ContentResolver');
									const cursor = main.getContentResolver().query(uri, null, null, null, null);
									
									if (cursor && cursor.moveToFirst()) {
										const columnIndex = cursor.getColumnIndex('_data');
										if (columnIndex >= 0) {
											const filePath = cursor.getString(columnIndex);
											cursor.close();
											this.processImage(filePath);
										} else {
											cursor.close();
											// 使用备用方法获取路径
											this.processImageHarmonyUri(uri);
										}
									}
								}
							}
						};
						
						main.startActivityForResult(intent, 1001);
						
					} catch (error) {
						console.error('鸿蒙图片选择失败:', error);
						// 降级到标准API
						this.chooseImageStandard(sourceType);
					}
				} else {
					// 降级到标准API
					this.chooseImageStandard(sourceType);
				}
			},
			
			// 处理鸿蒙URI
			async processImageHarmonyUri(uri) {
				try {
					// 将鸿蒙URI转换为临时文件
					const InputStream = plus.android.importClass('java.io.InputStream');
					const FileOutputStream = plus.android.importClass('java.io.FileOutputStream');
					const BitmapFactory = plus.android.importClass('android.graphics.BitmapFactory');
					const main = plus.android.runtimeMainActivity();
					
					const inputStream = main.getContentResolver().openInputStream(uri);
					const bitmap = BitmapFactory.decodeStream(inputStream);
					
					if (bitmap) {
						const tempPath = '_doc/temp_' + Date.now() + '.jpg';
						const fileOutputStream = new FileOutputStream(tempPath);
						
						bitmap.compress(Bitmap.CompressFormat.JPEG, 90, fileOutputStream);
						fileOutputStream.flush();
						fileOutputStream.close();
						inputStream.close();
						
						// 释放位图资源
						bitmap.recycle();
						
						await this.processImage(tempPath);
					} else {
						throw new Error('无法解码图片');
					}
					
				} catch (error) {
					console.error('鸿蒙URI处理失败:', error);
					this.showError('鸿蒙图片处理失败');
				}
			},
			
			// 处理图片
			async processImage(filePath, file = null) {
				try {
					console.log('开始处理图片:', filePath);
					console.log('文件对象:', file);
					console.log('当前平台:', getApp().globalData.platformInfo);
					this.isLoading = true;
					this.loadingProgress = 0;
					this.isImageLoaded = false;
					this.errorMessage = '';
					
					const progressInterval = setInterval(() => {
						if (this.loadingProgress < 90) {
							this.loadingProgress += 10;
						}
					}, 100);

					try {
						// 使用 uni.getImageInfo 检查文件格式和获取信息
					const imageInfo = await new Promise((resolve, reject) => {
						uni.getImageInfo({
							src: filePath,
							success: (info) => {
								console.log('获取图片信息成功:', info);
								resolve(info);
							},
							fail: (err) => {
								console.error('获取图片信息失败:', err);
								reject(err);
							}
						});
					});

						const fileType = imageInfo.type.toLowerCase();
						if (!this.isSupportedFormat(fileType)) {
							clearInterval(progressInterval);
							this.showError(`不支持的文件格式 (${fileType})，请选择 JPG、PNG 或 WebP 格式的图片`);
							return;
						}

						// 检查文件大小（大于10MB需要压缩）
						const fileSize = file && file.size ? file.size : await this.getFileSize(filePath);
						let processedPath = filePath;
						
						if (fileSize > 10 * 1024 * 1024) { // 10MB
							// 压缩图片
							processedPath = await this.compressImage(filePath);
						}
						
						// 完成加载
						clearInterval(progressInterval);
						this.loadingProgress = 100;
						
						// 统一的图片路径处理逻辑
				const systemInfo = uni.getSystemInfoSync();
				const isHarmony = systemInfo.platform === 'harmonyos' || 
				                 systemInfo.uniPlatform === 'harmony' || 
				                 systemInfo.system?.includes('HarmonyOS');
				
				console.log('图片处理完成，平台类型:', isHarmony ? '鸿蒙' : '其他');
				
				// 设置实际存储的图片路径
				this.currentImage = processedPath;
				
				// 为显示路径做特殊处理
				let displayPath = processedPath;
				
				// 鸿蒙平台路径处理 - 使用绝对路径
				if (isHarmony) {
					console.log('鸿蒙平台图片路径处理');
					// 尝试直接使用/data/路径，不添加前缀
					if (displayPath.startsWith('/data/')) {
						console.log('使用/data/绝对路径:', displayPath);
					}
				}
				
				// 使用一个独立的显示路径变量
				this.displayImagePath = displayPath;
				console.log('设置显示图片路径:', displayPath);
				
				// 强制刷新整个预览区域
				this.previewKey += 1;
					
					// 验证图片路径有效性
					if (!processedPath) {
						console.error('错误：图片路径为空');
						this.showError('图片路径无效');
						return;
					}
					
					// 平台特殊处理
					// #ifdef H5
					if (processedPath.startsWith('blob:')) {
						console.log('检测到H5 blob URL，需要特殊处理');
						// H5 blob URL需要等待DOM更新
						this.$nextTick(() => {
							console.log('H5 DOM更新完成');
						});
					}
					// #endif
					
					// #ifdef MP-WEIXIN
					console.log('微信小程序平台，图片路径:', processedPath);
					// 微信小程序需要确保路径有效
					if (processedPath && !processedPath.startsWith('http')) {
						console.log('本地路径处理完成');
					}
					// #endif
					
					// 尝试预加载图片
					this.preloadImage(processedPath);
						
						// 强制刷新预览组件
						this.previewKey += 1;
						
						// 保存到全局状态
						getApp().globalData.currentImage = processedPath;
						
						// 延迟一小段时间确保UI更新
						setTimeout(() => {
							this.isLoading = false;
							console.log('UI更新完成，当前图片:', this.currentImage);
						}, 300);

					} catch (imageError) {
						clearInterval(progressInterval);
						console.error('获取图片信息失败:', imageError);
						this.showError('无法识别图片信息，请选择有效图片');
						return;
					}

				} catch (error) {
					console.error('处理图片失败:', error);
					this.showError('图片处理失败，请重新上传');
				}
			},
			
			// 获取文件信息
			getFileInfo(filePath) {
				return new Promise((resolve, reject) => {
					uni.getFileInfo({
						filePath: filePath,
						success: resolve,
						fail: reject
					});
				});
			},
			
			// 获取文件大小
			async getFileSize(filePath) {
				try {
					const fileInfo = await this.getFileInfo(filePath);
					return fileInfo.size;
				} catch (error) {
					console.error('获取文件大小失败:', error);
					// 如果无法获取文件大小，默认返回0
					return 0;
				}
			},
			
			// 检查是否支持的文件格式
			isSupportedFormat(fileType) {
				const supportedTypes = ['jpg', 'jpeg', 'png', 'webp'];
				// 确保fileType不为undefined或null
				if (!fileType) return false;
				const type = fileType.toLowerCase();
				console.log('检测到的文件类型:', type); // 调试信息
				return supportedTypes.includes(type);
			},
			
			// 压缩图片
			compressImage(filePath) {
				return new Promise((resolve, reject) => {
					uni.compressImage({
						src: filePath,
						quality: 80, // 压缩质量
						success: (res) => {
							resolve(res.tempFilePath);
						},
						fail: reject
					});
				});
			},
			
			// 图片加载完成
			onImageLoad(event) {
				console.log('图片加载完成 - 存储路径:', this.currentImage);
				console.log('图片加载完成 - 显示路径:', this.displayImagePath);
				console.log('图片尺寸信息:', event && event.detail ? event.detail : '无事件信息');
				this.isImageLoaded = true;
				this.isLoading = false;
				
				console.log('图片成功显示，isImageLoaded设置为true');
			},
			
			// 图片加载错误 - 简化处理，减少干扰
			onImageError(err) {
				console.error('图片加载错误:', err);
				console.error('存储路径:', this.currentImage);
				console.error('显示路径:', this.displayImagePath);
				
				// 检测是否为鸿蒙平台
				const systemInfo = uni.getSystemInfoSync();
				const isHarmony = systemInfo.platform === 'harmonyos' || 
				                 systemInfo.uniPlatform === 'harmony' || 
				                 systemInfo.system?.includes('HarmonyOS');
				
				if (isHarmony) {
					console.log('鸿蒙平台图片加载错误，尝试直接设置状态为已加载');
					// 鸿蒙平台特殊处理：即使报错，也尝试继续
					this.isImageLoaded = true;
					this.isLoading = false;
					return;
				}
				
				// 非鸿蒙平台正常报错
				this.isImageLoaded = false;
				this.isLoading = false;
				this.showError('图片加载失败，请重新上传');
			},
			
			// 重新选择图片
			rechooseImage() {
				this.currentImage = null;
				this.isImageLoaded = false;
				this.errorMessage = '';
				this.isLoading = false;
				this.loadingProgress = 0;
				// 清除本地存储
				uni.removeStorageSync('upload_state');
				// 清除全局状态
				getApp().globalData.currentImage = null;
				console.log('重新选择图片，状态已重置');
			},
			
			// 重新选择图片（别名方法）
			reselectImage() {
				this.rechooseImage();
			},
			
			// 跳转到尺寸选择页面
			navigateToSizeSelect() {
				if (!this.currentImage || !this.isImageLoaded) return;
				
				// 保存图片路径到全局状态或传递参数
				getApp().globalData.currentImage = this.currentImage;
				
				uni.navigateTo({
					url: `/pages/size/size?quickSize=${this.quickSize || ''}`
				});
			},
			
			// 显示错误信息
			showError(message) {
				this.errorMessage = message;
				this.isLoading = false;
				this.currentImage = null;
			},
			
			// 清除错误信息
			clearError() {
				this.errorMessage = '';
			},
			
			// 简化的图片预加载方法
			preloadImage(imagePath) {
				console.log('预加载图片:', imagePath);
				
				// 检测是否为鸿蒙平台
				const systemInfo = uni.getSystemInfoSync();
				const isHarmony = systemInfo.platform === 'harmonyos' || 
				                 systemInfo.uniPlatform === 'harmony' || 
				                 systemInfo.system?.includes('HarmonyOS');
				
				if (isHarmony) {
					console.log('鸿蒙平台：直接刷新组件');
					// 鸿蒙平台：直接刷新，不再做复杂的预加载
					this.$nextTick(() => {
						this.previewKey += 1;
					});
				} else {
					// 其他平台保留原有逻辑
					this.$nextTick(() => {
						this.previewKey += 1;
					});
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/uni.scss';

	.container {
		padding: 40rpx;
		min-height: 100vh;
		background: $neutral-bg;
		position: relative;
		overflow: hidden;
	}
	
	/* 青春风背景装饰 */
	.container::before {
		content: '';
		position: absolute;
		top: 20%;
		right: -100rpx;
		width: 250rpx;
		height: 250rpx;
		background: radial-gradient(circle, rgba(255, 126, 182, 0.08) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 0;
	}
	
	.upload-options {
		display: flex;
		flex-direction: column;
		gap: 40rpx;
		margin-top: 100rpx;
		position: relative;
		z-index: 1;
	}
	
	.option-item {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 60rpx 40rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		transition: all 0.3s ease;
	}
	
	.option-item:active {
		transform: scale(0.98);
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
	}
	
	.option-icon {
		width: 120rpx;
		height: 100rpx;
		margin-bottom: 30rpx;
		filter: drop-shadow(0 4rpx 8rpx rgba(66, 194, 255, 0.2));
	}
	
	.option-text {
		font-size: 36rpx;
		font-weight: 600;
		color: $neutral-text;
		letter-spacing: 1rpx;
	}
	
	.simple-preview-container {
		margin-top: 40rpx;
		position: relative;
		z-index: 1;
		background: #fff;
		border-radius: $border-radius-lg;
		padding: 20rpx;
		margin-bottom: 40rpx;
		min-height: 500rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		box-shadow: $card-shadow;
	}
	
	.debug-info {
		font-size: 24rpx;
		color: #666;
		margin-bottom: 20rpx;
		text-align: center;
		word-break: break-all;
	}
	
	.simple-preview-image {
		/* 关键样式：设置固定尺寸确保显示 */
		width: 600rpx;
		height: 600rpx;
		background-color: #f5f5f5;
		border-radius: $border-radius-md;
		/* 确保图片正确缩放 */
		object-fit: contain;
		/* 强制显示 */
		display: block !important;
		visibility: visible !important;
		opacity: 1 !important;
		/* 添加边框便于调试 */
		border: 2rpx solid #ddd;
	}
	
	/* 鸿蒙平台特殊处理 */
	@media screen and (device-type: harmony) {
		.simple-preview-image {
			/* 鸿蒙平台可能需要不同的尺寸 */
			width: 700rpx;
			height: 700rpx;
			/* 确保路径正确应用 */
			content-box: padding-box;
		}
	}
	
	.loading-overlay {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(255, 255, 255, 0.95);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border-radius: $border-radius-md;
		backdrop-filter: blur(4rpx);
	}
	
	.loading-spinner {
		width: 80rpx;
		height: 80rpx;
		border: 8rpx solid rgba(66, 194, 255, 0.2);
		border-top: 8rpx solid $primary-color;
		border-radius: 50%;
		animation: spin 1s linear infinite;
		margin-bottom: 20rpx;
	}
	
	.loading-text {
		color: $primary-color;
		font-size: 28rpx;
		font-weight: 500;
	}
	
	@keyframes spin {
		0% { transform: rotate(0deg); }
		100% { transform: rotate(360deg); }
	}
	
	.action-buttons {
		display: flex;
		gap: 20rpx;
	}
	
	.btn {
		flex: 1;
		height: 88rpx;
		border: none;
		border-radius: $border-radius-lg;
		font-size: 32rpx;
		font-weight: 600;
		display: flex;
		align-items: center;
		justify-content: center;
		letter-spacing: 1rpx;
		transition: all 0.2s ease;
	}
	
	.btn-primary {
		background: $primary-gradient;
		color: #FFFFFF;
		box-shadow: $button-shadow;
	}
	
	.btn-primary:active {
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}
	
	.btn-primary:disabled {
		background: #cccccc;
		color: #666666;
		box-shadow: none;
	}
	
	.btn-secondary {
		background: #FFFFFF;
		color: $primary-color;
		border: 2rpx solid rgba(66, 194, 255, 0.2);
	}
	
	.btn-secondary:active {
		background: rgba(66, 194, 255, 0.05);
	}
	
	.btn-error {
		background: linear-gradient(135deg, #FF6B6B 0%, #FF5252 100%);
		color: #FFFFFF;
		box-shadow: 0 2rpx 8rpx rgba(255, 107, 107, 0.1);
	}
	
	.btn:disabled {
		opacity: 0.5;
		transform: none;
	}
	
	.error-message {
		background: linear-gradient(135deg, #FFF5F5 0%, #FFEBEB 100%);
		border: 2rpx solid rgba(255, 107, 107, 0.2);
		border-radius: $border-radius-md;
		padding: 30rpx;
		text-align: center;
		margin-top: 40rpx;
		box-shadow: $card-shadow;
	}
	
	.error-message text {
		display: block;
		font-size: 28rpx;
		color: #FF6B6B;
		margin-bottom: 20rpx;
		font-weight: 500;
	}
</style>
