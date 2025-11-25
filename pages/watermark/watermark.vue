<template>
	<view class="container">
		<!-- 用于水印处理的canvas，设置为隐藏 -->
		<!-- 用于水印处理的canvas，设置为隐藏 -->
		<canvas canvas-id="watermarkCanvas" 
			style="position: absolute; left: -9999px; top: -9999px;"></canvas>

		<!-- 上传区域 -->
		<view class="upload-section" v-if="!currentImage">
			<view class="upload-card" @click="chooseImageFromAlbum">
				<text class="upload-icon">📤</text>
				<text class="upload-text">点击上传图片</text>
				<text class="upload-desc">支持 JPG、PNG、WebP 格式</text>
			</view>
		</view>

		<!-- 图片预览和水印编辑区域 -->
		<view class="edit-section" v-if="currentImage">
			<!-- 原图预览 -->
			<view class="preview-section">
				<image :src="currentImage" class="preview-image" mode="aspectFit"></image>
				<!-- 水印预览层 -->
				<view class="watermark-preview" v-if="showWatermarkPreview && watermarkType === 'text'">
					<!-- 平铺水印预览 -->
					<view v-if="tileWatermark" class="tile-watermark-container" :style="watermarkTextStyle">
						<view v-for="i in 9" :key="i" class="tile-watermark-item">
							{{ watermarkText }}
						</view>
					</view>
					<!-- 单一水印预览 -->
					<text v-else class="watermark-text-preview" :style="watermarkTextStyle">{{ watermarkText }}</text>
				</view>
			</view>

			<!-- 水印设置 -->
			<view class="settings-section">
				<!-- 水印类型选择 -->
				<view class="setting-group">
					<text class="setting-label">水印类型</text>
					<view class="setting-options">
						<view class="option" :class="{ active: watermarkType === 'text' }"
							@click="watermarkType = 'text'">
							<text class="option-text">文字水印</text>
						</view>
						<view class="option" :class="{ active: watermarkType === 'image' }"
							@click="watermarkType = 'image'">
							<text class="option-text">图片水印</text>
						</view>
					</view>
				</view>

				<!-- 文字水印设置 -->
				<view class="setting-group" v-if="watermarkType === 'text'">
					<text class="setting-label">水印文字</text>
					<input type="text" class="input" v-model="watermarkText" placeholder="请输入水印文字"
						@input="updateWatermarkPreview">
				</view>

				<!-- 文字大小设置 -->
				<view class="setting-group" v-if="watermarkType === 'text'">
					<text class="setting-label">文字大小：{{ fontSize }}px</text>
					<slider min="12" max="48" :value="fontSize" class="slider" @change="handleFontSizeChange"></slider>
				</view>

				<!-- 文字颜色设置 -->
				<view class="setting-group" v-if="watermarkType === 'text'">
					<text class="setting-label">文字颜色</text>
					<view class="color-options">
						<view class="color-item" v-for="color in colorOptions" :key="color"
							:style="{ backgroundColor: color }" :class="{ active: textColor === color }"
							@click="textColor = color; updateWatermarkPreview()">
						</view>
					</view>
				</view>

				<!-- 透明度设置 -->
				<view class="setting-group">
					<text class="setting-label">透明度：{{ opacity * 100 }}%</text>
					<slider min="0.1" max="1" :value="opacity" step="0.1" class="slider" @change="handleOpacityChange">
					</slider>
				</view>

				<!-- 水印位置设置 -->
				<view class="setting-group">
					<text class="setting-label">水印位置</text>
					<view class="position-options">
						<view class="position-item" :class="{ active: watermarkPosition === 'top-left' }"
							@click="watermarkPosition = 'top-left'; updateWatermarkPreview()">
							<text class="position-text">左上</text>
						</view>
						<view class="position-item" :class="{ active: watermarkPosition === 'top-right' }"
							@click="watermarkPosition = 'top-right'; updateWatermarkPreview()">
							<text class="position-text">右上</text>
						</view>
						<view class="position-item" :class="{ active: watermarkPosition === 'bottom-left' }"
							@click="watermarkPosition = 'bottom-left'; updateWatermarkPreview()">
							<text class="position-text">左下</text>
						</view>
						<view class="position-item" :class="{ active: watermarkPosition === 'bottom-right' }"
							@click="watermarkPosition = 'bottom-right'; updateWatermarkPreview()">
							<text class="position-text">右下</text>
						</view>
						<view class="position-item" :class="{ active: watermarkPosition === 'center' }"
							@click="watermarkPosition = 'center'; updateWatermarkPreview()">
							<text class="position-text">居中</text>
						</view>
						<view class="position-item" :class="{ active: watermarkPosition === 'custom' }"
							@click="watermarkPosition = 'custom'; updateWatermarkPreview()">
							<text class="position-text">自定义</text>
						</view>
					</view>
				</view>

				<!-- 自定义位置设置 -->
				<view class="setting-group" v-if="watermarkPosition === 'custom'">
					<text class="setting-label">自定义位置</text>
					<view class="custom-position-group">
						<text class="setting-sublabel">X坐标：{{ customPosition.x }}%</text>
						<slider min="0" max="100" :value="customPosition.x" @change="updateCustomX" class="slider"></slider>
						<text class="setting-sublabel">Y坐标：{{ customPosition.y }}%</text>
						<slider min="0" max="100" :value="customPosition.y" @change="updateCustomY" class="slider"></slider>
					</view>
				</view>

				<!-- 旋转角度设置 -->
				<view class="setting-group" v-if="watermarkType === 'text'">
					<text class="setting-label">旋转角度：{{ watermarkRotation }}°</text>
					<slider min="-180" max="180" :value="watermarkRotation" @change="handleRotationChange" class="slider"></slider>
				</view>

				<!-- 字体样式设置 -->
				<view class="setting-group" v-if="watermarkType === 'text'">
					<text class="setting-label">字体样式</text>
					<view class="font-style-options">
						<view class="font-style-item" :class="{ active: fontStyle.bold }"
							@click="fontStyle.bold = !fontStyle.bold; updateWatermarkPreview()">
							<text class="style-icon">粗体</text>
						</view>
						<view class="font-style-item" :class="{ active: fontStyle.italic }"
							@click="fontStyle.italic = !fontStyle.italic; updateWatermarkPreview()">
							<text class="style-icon">斜体</text>
						</view>
						<view class="font-style-item" :class="{ active: fontStyle.underline }"
							@click="fontStyle.underline = !fontStyle.underline; updateWatermarkPreview()">
							<text class="style-icon">下划线</text>
						</view>
					</view>
				</view>

				<!-- 平铺水印设置 -->
				<view class="setting-group">
					<text class="setting-label">平铺水印</text>
					<view class="toggle-switch">
						<switch :checked="tileWatermark" @change="handleTileWatermarkChange"></switch>
					</view>
				</view>
			</view>

			<!-- 操作按钮 -->
			<view class="action-buttons">
				<button class="btn btn-outline" @click="resetWatermark">重置设置</button>
				<button class="btn btn-primary" @click="addWatermark">添加水印</button>
			</view>

			<!-- 结果预览 -->
			<view class="result-section" v-if="watermarkedImage">
				<text class="section-title">处理结果</text>
				<view class="result-preview">
					<image :src="watermarkedImage" class="result-image" mode="aspectFit"></image>
				</view>
				<button class="btn btn-primary save-btn" @click="saveWatermarkedImage">保存图片</button>
			</view>
		</view>

		<!-- 提示信息 -->
		<view class="tip-section" v-if="!currentImage">
			<text class="tip-text">💡 提示：上传图片后可以自定义水印内容和样式</text>
		</view>

		<!-- 加载提示 -->
		<view class="loading-mask" v-if="loading">
			<view class="loading-content">
				<text class="loading-text">处理中...</text>
			</view>
		</view>
		<!-- 用于水印处理的canvas，设置为隐藏 -->
		<canvas canvas-id="watermarkCanvas" style="position: absolute; left: -9999px; top: -9999px;"></canvas>
	</view>
</template>

<script>
export default {
	data() {
		return {
			currentImage: '',
			watermarkedImage: '',
			watermarkType: 'text',
			watermarkText: '水印文字',
			fontSize: 24,
			textColor: '#FFFFFF',
			opacity: 0.5,
			watermarkPosition: 'bottom-right',
			tileWatermark: false,
			showWatermarkPreview: true,
			loading: false,
			colorOptions: ['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00'],
			// 新增：自定义位置相关变量
			customPosition: {
				x: 50,
				y: 50
			},
			// 新增：旋转角度
			watermarkRotation: 0,
			// 新增：字体样式
			fontStyle: {
				bold: false,
				italic: false,
				underline: false
			}
		};
	},
	computed: {
		watermarkTextStyle() {
			let positionStyle = {};
			const padding = 20;

			// 如果是平铺水印，使用特殊的平铺样式
			if (this.tileWatermark) {
				return {
					position: 'static',
					display: 'grid',
					gridTemplateColumns: 'repeat(3, 1fr)',
					gridTemplateRows: 'repeat(3, 1fr)',
					gap: '20rpx',
					width: '100%',
					height: '100%',
					alignItems: 'center',
					justifyItems: 'center',
					fontSize: this.fontSize + 'px',
					color: this.textColor,
					opacity: this.opacity,
					textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
				};
			}

			switch (this.watermarkPosition) {
				case 'top-left':
					positionStyle = {
						top: padding + 'rpx',
						left: padding + 'rpx'
					};
					break;
				case 'top-right':
					positionStyle = {
						top: padding + 'rpx',
						right: padding + 'rpx'
					};
					break;
				case 'bottom-left':
					positionStyle = {
						bottom: padding + 'rpx',
						left: padding + 'rpx'
					};
					break;
				case 'bottom-right':
					positionStyle = {
						bottom: padding + 'rpx',
						right: padding + 'rpx'
					};
					break;
				case 'center':
					positionStyle = {
						top: '50%',
						left: '50%',
						transform: 'translate(-50%, -50%)'
					};
					break;
			}

			return {
				position: 'absolute',
				...positionStyle,
				fontSize: this.fontSize + 'px',
				color: this.textColor,
				opacity: this.opacity,
				textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
			};
		}
	},
	methods: {
		// 处理字体大小变化
		handleFontSizeChange(e) {
			this.fontSize = e.detail.value;
			this.updateWatermarkPreview();
		},

		// 处理透明度变化
		handleOpacityChange(e) {
			this.opacity = e.detail.value;
			this.updateWatermarkPreview();
		},

		// 处理平铺水印变化
		handleTileWatermarkChange(e) {
			this.tileWatermark = e.detail.value;
			this.updateWatermarkPreview();
		},

		// 处理自定义X坐标变化
		updateCustomX(e) {
			this.customPosition.x = e.detail.value;
			this.updateWatermarkPreview();
		},

		// 处理自定义Y坐标变化
		updateCustomY(e) {
			this.customPosition.y = e.detail.value;
			this.updateWatermarkPreview();
		},

		// 处理旋转角度变化
		handleRotationChange(e) {
			this.watermarkRotation = e.detail.value;
			this.updateWatermarkPreview();
		},

		// 从相册选择图片
		chooseImageFromAlbum() {
			uni.chooseImage({
				count: 1,
				sizeType: ['original', 'compressed'],
				sourceType: ['album'],
				success: (res) => {
					console.log('选择图片成功:', res.tempFilePaths[0]);
					this.currentImage = res.tempFilePaths[0];
					this.watermarkedImage = '';
					this.showWatermarkPreview = true;
					console.log('currentImage设置后的值:', this.currentImage);
					console.log('showWatermarkPreview:', this.showWatermarkPreview);
				},
				fail: (err) => {
					console.error('选择图片失败', err);
					uni.showToast({
						title: '选择图片失败',
						icon: 'none'
					});
				}
			});
		},

		// 更新水印预览
		updateWatermarkPreview() {
			console.log('预览更新:', this.watermarkText, this.fontSize, this.textColor, this.opacity, this.watermarkPosition);
		},

		// 添加水印
		addWatermark() {
			if (!this.currentImage) {
				uni.showToast({
					title: '请先上传图片',
					icon: 'none'
				});
				return;
			}

			this.loading = true;

			// 获取图片信息
			uni.getImageInfo({
				src: this.currentImage,
				success: (imgInfo) => {
					console.log('获取图片信息成功:', imgInfo);

					// 获取图片的原始尺寸
					const imgWidth = imgInfo.width;
					const imgHeight = imgInfo.height;
					console.log('原图尺寸:', imgWidth, 'x', imgHeight);

					// 微信小程序中更简单直接的canvas处理方式
					// 直接创建canvas上下文，不需要复杂的DOM操作
					const ctx = uni.createCanvasContext('watermarkCanvas', this);
					console.log('创建canvas上下文成功');

					// 绘制背景色，确保图片有底色
					ctx.setFillStyle('#ffffff');
					ctx.fillRect(0, 0, imgWidth, imgHeight);

					// 绘制原图，使用原始尺寸
					ctx.drawImage(this.currentImage, 0, 0, imgWidth, imgHeight);

					if (this.watermarkType === 'text') {
						// 设置水印样式
						ctx.setFontSize(this.fontSize);
						ctx.setFillStyle(this.textColor);
						ctx.setGlobalAlpha(this.opacity);

						if (this.tileWatermark) {
							// 基于原图尺寸的平铺水印
							const spacingX = imgWidth / 4;
							const spacingY = imgHeight / 4;
							
							for (let i = 0; i < 5; i++) {
								for (let j = 0; j < 5; j++) {
									const x = j * spacingX;
									const y = i * spacingY + this.fontSize;
									ctx.fillText(this.watermarkText, x, y);
								}
							}
						} else {
							// 单一水印，基于原图尺寸计算位置
							const padding = Math.min(imgWidth, imgHeight) * 0.05; // 使用5%的边距
							let x = padding, y = imgHeight - padding;
							if (this.watermarkPosition === 'top-left') {
								x = padding; y = this.fontSize + padding;
							} else if (this.watermarkPosition === 'top-right') {
								x = imgWidth - padding;
								y = this.fontSize + padding;
								ctx.setTextAlign('right');
							} else if (this.watermarkPosition === 'bottom-left') {
								x = padding; y = imgHeight - padding;
							} else if (this.watermarkPosition === 'bottom-right') {
								x = imgWidth - padding; y = imgHeight - padding;
								ctx.setTextAlign('right');
							} else if (this.watermarkPosition === 'center') {
								x = imgWidth / 2; y = imgHeight / 2;
								ctx.setTextAlign('center');
							}
							ctx.fillText(this.watermarkText, x, y);
						}
					}

					// 导出图片
					ctx.draw(false, () => {
						console.log('canvas绘制完成，开始生成临时文件路径');
						// 在微信小程序中，canvasToTempFilePath需要正确传入this
						uni.canvasToTempFilePath({
							canvasId: 'watermarkCanvas',
							destWidth: imgWidth,   // 导出图片的宽度，与原图一致
							destHeight: imgHeight, // 导出图片的高度，与原图一致
							width: imgWidth,   // canvas宽度
							height: imgHeight, // canvas高度
							success: (res) => {
								console.log('生成临时文件路径成功:', res.tempFilePath);
								this.watermarkedImage = res.tempFilePath;
								console.log('watermarkedImage设置后的值:', this.watermarkedImage);
								this.loading = false;
								uni.showToast({
									title: '水印添加成功',
									icon: 'success'
								});
							},
							fail: (err) => {
								console.error('导出图片失败', err);
								this.loading = false;
								uni.showToast({
									title: '处理失败，请重试',
									icon: 'none'
								});
							}
						}, this); // 传入this作为第二个参数，确保在组件实例中正确执行
					});
				},
				fail: (err) => {
					console.error('获取图片信息失败', err);
					this.loading = false;
					uni.showToast({
						title: '获取图片信息失败',
						icon: 'none'
					});
				}
			});
		},

		// 重置水印设置
		resetWatermark() {
			this.watermarkType = 'text';
			this.watermarkText = '水印文字';
			this.fontSize = 24;
			this.textColor = '#FFFFFF';
			this.opacity = 0.5;
			this.watermarkPosition = 'bottom-right';
			this.tileWatermark = false;
			this.watermarkedImage = '';
			this.updateWatermarkPreview();
		},

		// 保存水印图片
		saveWatermarkedImage() {
			if (!this.watermarkedImage) {
				uni.showToast({
					title: '请先生成水印图片',
					icon: 'none'
				});
				return;
			}

			uni.saveImageToPhotosAlbum({
				filePath: this.watermarkedImage,
				success: () => {
					uni.showToast({
						title: '保存成功',
						icon: 'success'
					});
				},
				fail: (err) => {
					console.error('保存失败', err);
					uni.showToast({
						title: '保存失败，请重试',
						icon: 'none'
					});
				}
			});
		}
	}
};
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

/* 背景装饰 */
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

.container::after {
	content: '';
	position: absolute;
	bottom: 20%;
	left: -100rpx;
	width: 250rpx;
	height: 250rpx;
	background: radial-gradient(circle, rgba(66, 194, 255, 0.08) 0%, transparent 70%);
	border-radius: 50%;
	z-index: 0;
}

/* 页面标题 */
.header {
	text-align: center;
	margin-bottom: 60rpx;
	position: relative;
	z-index: 1;
}

.page-title {
	font-size: 44rpx;
	font-weight: 700;
	color: $neutral-text;
	margin-bottom: 10rpx;
	display: block;
	letter-spacing: 2rpx;
}

.page-subtitle {
	font-size: 28rpx;
	color: #667788;
	display: block;
	font-weight: 500;
}

/* 上传区域 */
.upload-section {
	position: relative;
	z-index: 1;
}

.upload-card {
	background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
	border-radius: $border-radius-lg;
	padding: 60rpx 30rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
	box-shadow: $card-shadow;
	border: 2rpx dashed rgba(66, 194, 255, 0.3);
	transition: all 0.3s ease;
}

.upload-card:active {
	transform: scale(0.98);
	box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.upload-icon {
	font-size: 80rpx;
	margin-bottom: 20rpx;
}

.upload-text {
	font-size: 32rpx;
	font-weight: 600;
	color: $primary-color;
	margin-bottom: 10rpx;
}

.upload-desc {
	font-size: 24rpx;
	color: #667788;
}

/* 编辑区域 */
.edit-section {
	position: relative;
	z-index: 1;
}

/* 预览区域 */
.preview-section {
	background: #FFFFFF;
	border-radius: $border-radius-lg;
	padding: 30rpx;
	margin-bottom: 40rpx;
	box-shadow: $card-shadow;
	position: relative;
	min-height: 400rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
}

.preview-title {
	font-size: 28rpx;
	font-weight: 600;
	color: $primary-color;
	margin-bottom: 20rpx;
	display: block;
}

.preview-image {
	width: 100%;
	height: 400rpx;
	object-fit: contain;
	background-color: #f0f0f0;
	/* 添加背景色，便于观察图片是否显示 */
	border: 1px solid #ccc;
	/* 添加边框，便于观察图片区域 */
	z-index: 10;
	/* 确保图片在最上层 */
	display: block;
}

/* 水印预览 */
.watermark-preview {
	position: absolute;
	width: 100%;
	height: 100%;
	top: 0;
	left: 0;
	pointer-events: none;
	display: flex;
	align-items: center;
	z-index: 20;
	/* 提高水印层级，确保显示在图片上方 */
	justify-content: center;
}

.watermark-text-preview {
	position: absolute;
	font-size: 24px;
	color: #FFFFFF;
	opacity: 0.5;
	text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

/* 平铺水印容器 */
.tile-watermark-container {
	width: 100%;
	height: 100%;
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	grid-template-rows: repeat(3, 1fr);
	gap: 20rpx;
	align-items: center;
	justify-items: center;
	padding: 20rpx;
}

.tile-watermark-item {
	display: flex;
	align-items: center;
	justify-content: center;
	text-align: center;
}

/* 设置区域 */
.settings-section {
	background: #FFFFFF;
	border-radius: $border-radius-lg;
	padding: 30rpx;
	margin-bottom: 40rpx;
	box-shadow: $card-shadow;
}

.setting-group {
	margin-bottom: 40rpx;
}

.setting-group:last-child {
	margin-bottom: 0;
}

.setting-label {
	font-size: 28rpx;
	font-weight: 600;
	color: $neutral-text;
	margin-bottom: 20rpx;
	display: block;
}

/* 输入框 */
.input {
	width: 100%;
	background: #F5F7FA;
	border-radius: $border-radius-md;
	padding: 20rpx 25rpx;
	font-size: 28rpx;
	color: $neutral-text;
	border: 2rpx solid rgba(66, 194, 255, 0.1);
}

.input:focus {
	outline: none;
	border-color: $primary-color;
}

/* 滑块 */
.slider {
	width: 100%;
}

/* 选项组 */
.setting-options {
	display: flex;
	gap: 20rpx;
}

.option {
	flex: 1;
	background: #F5F7FA;
	border-radius: $border-radius-md;
	padding: 20rpx;
	text-align: center;
	transition: all 0.3s ease;
}

.option.active {
	background: $primary-gradient;
}

.option-text {
	font-size: 26rpx;
	color: $neutral-text;
	font-weight: 500;
}

.option.active .option-text {
	color: #FFFFFF;
}

/* 颜色选项 */
.color-options {
	display: flex;
	gap: 20rpx;
	flex-wrap: wrap;
}

.color-item {
	width: 50rpx;
	height: 50rpx;
	border-radius: 50%;
	border: 3rpx solid #E0E0E0;
	transition: all 0.3s ease;
}

.color-item.active {
	border-color: $primary-color;
	transform: scale(1.1);
}

/* 位置选项 */
.position-options {
	display: grid;
	grid-template-columns: repeat(5, 1fr);
	gap: 15rpx;
}

.position-item {
	background: #F5F7FA;
	border-radius: $border-radius-md;
	padding: 15rpx 10rpx;
	text-align: center;
	transition: all 0.3s ease;
}

.position-item.active {
	background: $primary-gradient;
}

.position-text {
	font-size: 24rpx;
	color: $neutral-text;
}

.position-item.active .position-text {
	color: #FFFFFF;
}

/* 开关 */
.toggle-switch {
	display: flex;
	justify-content: flex-end;
	align-items: center;
}

/* 操作按钮 */
.action-buttons {
	display: flex;
	gap: 20rpx;
	margin-bottom: 40rpx;
	position: relative;
	z-index: 1;
}

.btn {
	flex: 1;
	padding: 25rpx;
	border-radius: $border-radius-lg;
	font-size: 28rpx;
	font-weight: 600;
	transition: all 0.3s ease;
}

.btn-outline {
	background: #FFFFFF;
	color: $primary-color;
	border: 2rpx solid $primary-color;
}

.btn-primary {
	background: $primary-gradient;
	color: #FFFFFF;
	border: none;
	box-shadow: $button-shadow;
}

.btn:active {
	opacity: 0.8;
}

/* 结果区域 */
.result-section {
	position: relative;
	z-index: 1;
	background: #FFFFFF;
	border-radius: $border-radius-lg;
	padding: 30rpx;
	box-shadow: $card-shadow;
}

.section-title {
	font-size: 32rpx;
	font-weight: 600;
	color: $neutral-text;
	margin-bottom: 20rpx;
	display: block;
}

.result-preview {
	background: #F5F7FA;
	border-radius: $border-radius-md;
	padding: 20rpx;
	margin-bottom: 30rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 300rpx;
}

.result-image {
	width: 100%;
	max-height: 400rpx;
	background-color: #f0f0f0;
	border: 1px solid #ddd;
	display: block;
	object-fit: contain;
}

.save-btn {
	width: 100%;
	margin-bottom: 0;
}

/* 提示信息 */
.tip-section {
	position: relative;
	z-index: 1;
	text-align: center;
	margin-top: 40rpx;
}

.tip-text {
	font-size: 24rpx;
	color: #8899AA;
	line-height: 1.5;
	background: rgba(255, 255, 255, 0.8);
	padding: 15rpx 20rpx;
	border-radius: 20rpx;
	backdrop-filter: blur(4rpx);
}

/* 加载遮罩 */
.loading-mask {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: rgba(0, 0, 0, 0.3);
	z-index: 999;
	display: flex;
	align-items: center;
	justify-content: center;
}

.loading-content {
	background: #FFFFFF;
	border-radius: $border-radius-lg;
	padding: 40rpx 60rpx;
	box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.2);
}

.loading-text {
	font-size: 28rpx;
	color: $neutral-text;
}
</style>
