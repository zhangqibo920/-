<template>
	<view class="container">
		<!-- 图片处理功能区 -->
		<view class="feature-section">
			<text class="section-title">图片处理</text>
			<view class="feature-grid">
				<!-- 图片压缩 -->
				<view class="feature-item" @click="navigateToCompress">
					<view class="feature-icon">
						<text class="icon-text">🗜️</text>
					</view>
					<text class="feature-name">图片压缩</text>
					<text class="feature-desc">减小文件大小</text>
				</view>
			</view>
		</view>

		<!-- 工具集功能区 -->
		<view class="feature-section">
			<!-- <text class="section-title">实用工具</text> -->
			<view class="feature-grid">

				<!-- 图片水印 -->
				<!-- <view class="feature-item" @click="navigateToWatermark">
					<view class="feature-icon">
						<text class="icon-text">✉️</text>
					</view>
					<text class="feature-name">添加水印</text>
					<text class="feature-desc">保护图片版权</text>
				</view> -->
			</view>
		</view>

		<!-- 即将上线 -->
		<view class="coming-soon">
			<text class="coming-title">即将上线</text>
			<text class="coming-desc">更多实用功能，敬请期待...</text>
		</view>

		<!-- 提示信息 -->
		<view class="tip-section">
			<text class="tip-text">💡 提示：点击功能卡片进入对应工具页面</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				// 可以在这里添加需要的状态
			}
		},
		methods: {
			// 跳转到压缩页面
			navigateToCompress() {
				uni.navigateTo({
					url: '/pages/compress/compress'
				});
			},
			// 跳转到水印页面
			navigateToWatermark() {
				uni.navigateTo({
					url: '/pages/watermark/watermark'
				});
			}
		}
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

	/* 功能区域 */
	.feature-section {
		margin-bottom: 60rpx;
		position: relative;
		z-index: 1;
	}

	.section-title {
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 30rpx;
		position: relative;
		padding-left: 20rpx;
		display: block;
	}

	.section-title::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 8rpx;
		height: 24rpx;
		background: $primary-gradient;
		border-radius: 4rpx;
	}

	/* 功能网格 */
	.feature-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 30rpx;
	}

	/* 功能卡片 */
	.feature-item {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 40rpx 30rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		transition: all 0.3s ease;
	}

	.feature-item:active {
		transform: scale(0.98);
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
	}

	/* 功能图标 */
	.feature-icon {
		width: 120rpx;
		height: 120rpx;
		border-radius: 50%;
		background: linear-gradient(135deg, rgba(66, 194, 255, 0.1) 0%, rgba(59, 160, 255, 0.1) 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 20rpx;
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.1);
	}

	.icon-text {
		font-size: 60rpx;
		display: block;
	}

	/* 功能名称 */
	.feature-name {
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 10rpx;
		letter-spacing: 1rpx;
	}

	/* 功能描述 */
	.feature-desc {
		font-size: 24rpx;
		color: #667788;
		font-weight: 400;
		line-height: 1.4;
	}

	/* 即将上线 */
	.coming-soon {
		text-align: center;
		margin-bottom: 40rpx;
		position: relative;
		z-index: 1;
	}

	.coming-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #FF9500;
		margin-bottom: 10rpx;
		display: block;
	}

	.coming-desc {
		font-size: 24rpx;
		color: #8899AA;
		display: block;
	}

	/* 提示信息 */
	.tip-section {
		position: relative;
		z-index: 1;
		text-align: center;
		margin-top: 20rpx;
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
</style>
