<template>
	<view class="container">
		<!-- 尺寸分类 -->
		<view class="category-section">
			<scroll-view class="category-scroll" scroll-x="true">
				<view class="category-item" v-for="category in categories" :key="category.id"
					:class="{ active: activeCategory === category.id }"
					@click="selectCategory(category.id)">
					<text>{{category.name}}</text>
				</view>
			</scroll-view>
		</view>
		
		<!-- 尺寸列表 -->
		<view class="size-section">
			<scroll-view class="size-scroll" scroll-y="true">
				<view class="size-group" v-for="group in getCurrentCategorySizes()" :key="group.name">
					<text class="group-title">{{group.name}}</text>
					<view class="size-list">
						<view class="size-item" v-for="size in group.sizes" :key="size.id"
							:class="{ active: selectedSize === size.id }"
							@click="selectSize(size)">
							<text class="size-name">{{size.name}}</text>
							<text class="size-dimension">{{size.dimension}}</text>
							<view class="check-icon" v-if="selectedSize === size.id">✓</view>
						</view>
					</view>
				</view>
			</scroll-view>
		</view>
		
		<!-- 自定义尺寸输入 -->
		<view class="custom-section" v-if="activeCategory === 'custom'">
			<view class="input-group">
				<text class="input-label">比例输入</text>
				<view class="ratio-input">
					<input class="ratio-input-field" v-model="customRatio.width" placeholder="宽" type="number" />
					<text class="ratio-separator">:</text>
					<input class="ratio-input-field" v-model="customRatio.height" placeholder="高" type="number" />
				</view>
				<button class="confirm-btn" @click="confirmCustomRatio">确认</button>
			</view>
			
			<view class="input-group">
				<text class="input-label">像素输入</text>
				<view class="pixel-input">
					<input class="pixel-input-field" v-model="customPixel.width" placeholder="宽度" type="number" />
					<text class="pixel-separator">×</text>
					<input class="pixel-input-field" v-model="customPixel.height" placeholder="高度" type="number" />
				</view>
				<button class="confirm-btn" @click="confirmCustomPixel">确认</button>
			</view>
		</view>
		
		<!-- 底部操作按钮 -->
		<view class="action-section">
			<button class="action-btn" @click="navigateToCrop" :disabled="!selectedSize">
				下一步：裁剪图片
			</button>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				activeCategory: 'app-store',
				selectedSize: null,
				customRatio: { width: '', height: '' },
				customPixel: { width: '', height: '' },
				categories: [
					{ id: 'app-store', name: '应用商店' },
					{ id: 'id-photo', name: '证件照' },
					{ id: 'print', name: '打印照片' },
					{ id: 'custom', name: '自定义' }
				],
				sizeData: {
					'app-store': {
						name: '应用商店',
						groups: [
							{
								name: '图标',
								sizes: [
									{ id: 'app-icon-512', name: '通用图标', dimension: '512×512px' },
									{ id: 'huawei-192', name: '华为图标', dimension: '192×192px' },
									{ id: 'xiaomi-multi', name: '小米多尺寸', dimension: '90/136/168px' },
									{ id: 'oppo-200', name: 'OPPO图标', dimension: '200×200px' }
								]
							},
							{
								name: '截图',
								sizes: [
									{ id: 'screenshot-480', name: '通用竖屏', dimension: '480×800px' },
									{ id: 'screenshot-720', name: '通用竖屏', dimension: '720×1280px' },
									{ id: 'screenshot-1080', name: '通用竖屏', dimension: '1080×1920px' },
									{ id: 'meizu-horizontal', name: '魅族横屏', dimension: '1280×800px' },
									{ id: 'meizu-vertical', name: '魅族竖屏', dimension: '800×1280px' }
								]
							}
						]
					},
					'id-photo': {
						name: '证件照',
						groups: [
							{
								name: '标准证件照',
								sizes: [
									{ id: 'id-1', name: '一寸', dimension: '295×413px (25mm×35mm)' },
									{ id: 'id-2', name: '二寸', dimension: '413×579px (35mm×49mm)' },
									{ id: 'id-small2', name: '小二寸', dimension: '413×531px (35mm×45mm)' },
									{ id: 'id-driver', name: '电子驾照', dimension: '520×756px (44mm×64mm)' },
									{ id: 'id-social', name: '电子社保卡', dimension: '358×441px (30mm×37mm)' }
								]
							}
						]
					},
					'print': {
						name: '打印照片',
						groups: [
							{
								name: '标准照片',
								sizes: [
									{ id: 'print-5', name: '五寸', dimension: '1050×1500px (89mm×127mm)' },
									{ id: 'print-6', name: '六寸', dimension: '1200×1800px (102mm×152mm)' }
								]
							}
						]
					}
				}
			}
		},
		onLoad(options) {
			// 如果有快速选择的尺寸
			if (options.quickSize) {
				this.selectedSize = options.quickSize;
				// 根据快速选择设置对应的分类
				if (options.quickSize.includes('app-icon')) {
					this.activeCategory = 'app-store';
				} else if (options.quickSize.includes('id-photo')) {
					this.activeCategory = 'id-photo';
				}
			} else {
				// 尝试从本地存储恢复状态
				this.restoreStateFromStorage();
			}
		},
		onUnload() {
			// 页面卸载时保存状态
			if (this.selectedSize) {
				this.saveStateToStorage();
			}
		},
		methods: {
			// 选择分类
			selectCategory(categoryId) {
				this.activeCategory = categoryId;
				this.selectedSize = null;
				// 保存状态
				this.saveStateToStorage();
			},
			
			// 选择尺寸
			selectSize(size) {
				this.selectedSize = size.id;
				// 保存状态
				this.saveStateToStorage();
				
				// 如果是小米多尺寸，特殊处理
				if (size.id === 'xiaomi-multi') {
					uni.showModal({
						title: '批量生成',
						content: '将同时生成90×90px、136×136px、168×168px三种尺寸',
						showCancel: false
					});
				}
			},
			
			// 获取当前分类的尺寸数据
			getCurrentCategorySizes() {
				return this.sizeData[this.activeCategory]?.groups || [];
			},
			
			// 确认自定义比例
			confirmCustomRatio() {
				if (!this.customRatio.width || !this.customRatio.height) {
					uni.showToast({ title: '请输入完整的比例', icon: 'none' });
					return;
				}
				
				const width = parseInt(this.customRatio.width);
				const height = parseInt(this.customRatio.height);
				
				if (width <= 0 || height <= 0) {
					uni.showToast({ title: '比例值必须大于0', icon: 'none' });
					return;
				}
				
				this.selectedSize = `custom-ratio-${width}-${height}`;
				uni.showToast({ title: '比例设置成功', icon: 'success' });
				// 保存状态
				this.saveStateToStorage();
			},
			
			// 确认自定义像素
			confirmCustomPixel() {
				if (!this.customPixel.width || !this.customPixel.height) {
					uni.showToast({ title: '请输入完整的像素值', icon: 'none' });
					return;
				}
				
				const width = parseInt(this.customPixel.width);
				const height = parseInt(this.customPixel.height);
				
				if (width < 100 || width > 4096 || height < 100 || height > 4096) {
					uni.showToast({ title: '像素范围需在100-4096px之间', icon: 'none' });
					return;
				}
				
				this.selectedSize = `custom-pixel-${width}-${height}`;
				uni.showToast({ title: '像素设置成功', icon: 'success' });
				// 保存状态
				this.saveStateToStorage();
			},
			
			// 保存状态到本地存储
			saveStateToStorage() {
				const state = {
					activeCategory: this.activeCategory,
					selectedSize: this.selectedSize,
					customRatio: this.customRatio,
					customPixel: this.customPixel,
					timestamp: Date.now()
				};
				uni.setStorageSync('size_state', state);
			},
			
			// 从本地存储恢复状态
			restoreStateFromStorage() {
				try {
					const state = uni.getStorageSync('size_state');
					if (state) {
						// 检查状态是否过期（24小时）
						const isExpired = Date.now() - state.timestamp > 24 * 60 * 60 * 1000;
						if (!isExpired) {
							this.activeCategory = state.activeCategory;
							this.selectedSize = state.selectedSize;
							this.customRatio = state.customRatio;
							this.customPixel = state.customPixel;
							// 同步到全局状态
							getApp().globalData.selectedSize = state.selectedSize;
							return true;
						}
					}
				} catch (error) {
					console.warn('恢复状态失败:', error);
				}
				return false;
			},
			
			// 跳转到裁剪页面
			navigateToCrop() {
				if (!this.selectedSize) {
					uni.showToast({ title: '请选择尺寸', icon: 'none' });
					return;
				}
				
				// 保存选择的尺寸到全局状态
				getApp().globalData.selectedSize = this.selectedSize;
				// 保存状态到本地存储
				this.saveStateToStorage();
				
				// 确保图片路径也存在，如果不存在则提示返回上传页面
				const app = getApp();
				if (!app.globalData.currentImage) {
					uni.showToast({ 
						title: '图片路径丢失，请重新选择图片', 
						icon: 'none',
						duration: 2000
					});
					setTimeout(() => {
						uni.navigateBack();
					}, 2000);
					return;
				}
				
				uni.navigateTo({
					url: '/pages/crop/crop'
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/uni.scss';
	.container {
		display: flex;
		flex-direction: column;
		height: 100vh;
		background: linear-gradient(135deg, #F8FBFF 0%, #FFFFFF 100%);
		padding-bottom: 120rpx; /* 为固定按钮留出空间 */
		padding-top: 100rpx; /* 为固定分类留出空间 */
		position: relative;
	}
	
	/* 青春风背景装饰 */
	.container::before {
		content: '';
		position: absolute;
		top: 30%;
		right: -50rpx;
		width: 200rpx;
		height: 200rpx;
		background: radial-gradient(circle, rgba(255, 126, 182, 0.08) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 0;
	}
	
	.category-section {
		background: #FFFFFF;
		padding: 20rpx 0;
		border-bottom: 2rpx solid $neutral-border;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
	}
	
	.category-scroll {
		white-space: nowrap;
		padding: 0 20rpx;
	}
	
	.category-item {
		display: inline-block;
		padding: 20rpx 40rpx;
		margin: 0 10rpx;
		background: #F8F9FA;
		border-radius: 50rpx;
		font-size: 28rpx;
		color: $neutral-text-secondary;
		transition: all 0.3s ease;
		border: 2rpx solid transparent;
		font-weight: 500;
	}
	
	.category-item.active {
		background: $primary-color;
		color: #FFFFFF;
		border-color: $primary-color;
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}
	
	.category-item:active {
		transform: scale(0.95);
	}
	
	.size-section {
		flex: 1;
		padding: 30rpx;
		position: relative;
		z-index: 1;
		padding-bottom: 0;
		padding-top: 30rpx;
	}
	
	.size-scroll {
		height: 100%;
	}
	
	.group-title {
		display: block;
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 20rpx;
		padding-left: 20rpx;
		border-left: 8rpx solid $primary-color;
		position: relative;
	}
	
	.group-title::after {
		content: '';
		position: absolute;
		left: 20rpx;
		bottom: -8rpx;
		width: 40rpx;
		height: 2rpx;
		background: $primary-gradient;
		border-radius: 1rpx;
	}
	
	.size-list {
		margin-bottom: 40rpx;
	}
	
	.size-item {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-md;
		padding: 30rpx;
		margin-bottom: 20rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		transition: all 0.3s ease;
		position: relative;
		overflow: hidden;
	}
	

	
	.size-item.active {
		background: linear-gradient(135deg, #F8FBFF 0%, #E8F4FF 100%);
		border: 2rpx solid $primary-color;
		box-shadow: 0 4rpx 16rpx rgba(66, 194, 255, 0.15);
	}
	

	
	.size-item:active {
		transform: translateY(-2rpx);
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.08);
	}
	
	.size-name {
		font-size: 28rpx;
		font-weight: 600;
		color: $neutral-text;
	}
	
	.size-dimension {
		font-size: 24rpx;
		color: $neutral-text-secondary;
		font-weight: 400;
	}
	
	.check-icon {
		color: $primary-color;
		font-size: 32rpx;
		font-weight: bold;
		text-shadow: 0 2rpx 4rpx rgba(66, 194, 255, 0.3);
	}
	
	.custom-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #FFFBF8 100%);
		padding: 40rpx 30rpx;
		border-top: 2rpx solid $neutral-border;
		box-shadow: 0 -2rpx 8rpx rgba(0, 0, 0, 0.03);
		position: relative;
		z-index: 1;
		margin-top: 20rpx; /* 添加顶部间距，确保与尺寸列表有分隔 */
	}
	
	.input-group {
		margin-bottom: 40rpx;
	}
	
	.input-label {
		display: block;
		font-size: 28rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 20rpx;
		position: relative;
		padding-left: 16rpx;
	}
	
	.input-label::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 6rpx;
		height: 20rpx;
		border-radius: 3rpx;
	}
	
	.ratio-input, .pixel-input {
		display: flex;
		align-items: center;
		gap: 20rpx;
		margin-bottom: 20rpx;
	}
	
	.ratio-input-field, .pixel-input-field {
		flex: 1;
		height: 80rpx;
		border: 2rpx solid $neutral-border;
		border-radius: $border-radius-md;
		padding: 0 24rpx;
		font-size: 28rpx;
		text-align: center;
		background: #FFFFFF;
		transition: all 0.2s ease;
	}
	
	.ratio-input-field:focus, .pixel-input-field:focus {
		border-color: $primary-color;
		box-shadow: 0 0 0 4rpx rgba(66, 194, 255, 0.1);
	}
	
	.ratio-separator, .pixel-separator {
		font-size: 28rpx;
		color: $neutral-text-secondary;
		font-weight: 500;
	}
	
	.confirm-btn {
		background: $primary-gradient;
		color: #FFFFFF;
		border: none;
		border-radius: $border-radius-md;
		padding: 24rpx 48rpx;
		font-size: 26rpx;
		font-weight: 600;
		box-shadow: $button-shadow;
		transition: all 0.2s ease;
	}
	
	.confirm-btn:active {
		transform: scale(0.98);
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}
	
	.action-section {
		background: #FFFFFF;
		padding: 30rpx;
		border-top: 2rpx solid $neutral-border;
		box-shadow: 0 -2rpx 8rpx rgba(0, 0, 0, 0.03);
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 100;
	}
	
	.action-btn {
		width: 100%;
		height: 88rpx;
		background: $primary-gradient;
		color: #FFFFFF;
		border: none;
		border-radius: $border-radius-lg;
		font-size: 32rpx;
		font-weight: 600;
		box-shadow: $button-shadow;
		transition: all 0.2s ease;
		letter-spacing: 1rpx;
	}
	
	.action-btn:active {
		transform: scale(0.98);
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}
	
	.action-btn:disabled {
		background: #E5E7EB;
		color: #A0A0A0;
		box-shadow: none;
		transform: none;
	}
</style>
