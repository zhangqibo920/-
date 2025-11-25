<template>
	<view class="container">
		
		<!-- 顶部标题 -->
		<view class="header">
			<text class="app-name">寸图智裁</text>
			<text class="app-desc">预设标准尺寸 + 自动精准裁剪</text>
		</view>
		
		<!-- 上传图片按钮 -->
		<view class="upload-section">
			<view class="upload-btn" @click="navigateToUpload">
				<image class="upload-icon" src="/static/upload-icon.png"></image>
				<text class="upload-text">上传图片</text>
			</view>
		</view>
		
		<!-- 常用尺寸快捷入口 -->
		<view class="quick-sizes">
			<text class="section-title">常用尺寸</text>
			<view class="size-grid">
				<view class="size-item" @click="quickSelectSize('app-icon-512')">
					<image class="size-icon" src="/static/app-icon.png"></image>
					<text class="size-name">应用图标</text>
					<text class="size-dimension">512×512px</text>
				</view>
				<view class="size-item" @click="quickSelectSize('id-photo-1')">
					<image class="size-icon" src="/static/id-photo.png"></image>
					<text class="size-name">一寸证件照</text>
					<text class="size-dimension">295×413px</text>
				</view>
			</view>
		</view>
		<TnTitle title="图鸟UI" mode="vLine" align="center" />
		
		<!-- 统计数据 -->
		<view class="stats-section">
			<text class="section-title">使用统计</text>
			<view class="stats-grid">
				<view class="stat-item">
					<text class="stat-value">{{stats.totalImages}}</text>
					<text class="stat-label">处理图片</text>
				</view>
				<view class="stat-item">
					<text class="stat-value">{{stats.totalTime}}</text>
					<text class="stat-label">节省时间(小时)</text>
				</view>
				<view class="stat-item">
					<text class="stat-value">{{stats.totalSizes}}</text>
					<text class="stat-label">常用尺寸</text>
				</view>
				<view class="stat-item">
					<text class="stat-value">{{stats.savedSpace}}</text>
					<text class="stat-label">节省空间(MB)</text>
				</view>
			</view>
		</view>

		<!-- 最近处理 -->
		<view class="recent-section" v-if="recentImages.length > 0">
			<text class="section-title">最近处理</text>
			<scroll-view class="recent-scroll" scroll-x="true">
				<view class="recent-item" v-for="(item, index) in recentImages" :key="index" 
					@click="quickReProcess(item)" @longpress="deleteRecent(index)">
					<image class="recent-thumb" :src="item.thumb" mode="aspectFill"></image>
					<text class="recent-size">{{item.size}}</text>
					<text class="recent-time">{{formatTime(item.time)}}</text>
				</view>
			</scroll-view>
		</view>

		<!-- 历史记录 -->
		<view class="history-section" v-if="historySizes.length > 0">
			<text class="section-title">历史常用</text>
			<scroll-view class="history-scroll" scroll-x="true">
				<view class="history-item" v-for="(item, index) in historySizes" :key="index" 
					@click="quickSelectSize(item.type)" @longpress="deleteHistory(index)">
					<text class="history-name">{{item.name}}</text>
					<text class="history-dimension">{{item.dimension}}</text>
				</view>
			</scroll-view>
		</view>
	
	</view>
</template>

<script>
	export default {
		data() {
			return {
				historySizes: [],
				recentImages: [],
				stats: {
					totalImages: 0,
					totalTime: 0,
					totalSizes: 0,
					savedSpace: 0
				}
			}
		},
		components: {
			// 图鸟UI组件会自动引入，无需手动注册
		},
		onLoad() {
			this.loadHistorySizes();
			this.loadRecentImages();
			this.loadStats();
		},
		methods: {
			// 加载历史尺寸记录
			loadHistorySizes() {
				try {
					const history = uni.getStorageSync('sizeHistory') || [];
					this.historySizes = history.slice(0, 10); // 最多显示10条
				} catch (e) {
					console.error('加载历史记录失败:', e);
				}
			},

			// 加载最近处理图片
			loadRecentImages() {
				try {
					const recent = uni.getStorageSync('recentImages') || [];
					this.recentImages = recent.slice(0, 6); // 最多显示6张
				} catch (e) {
					console.error('加载最近处理图片失败:', e);
				}
			},

			// 加载统计数据
			loadStats() {
				try {
					// 使用实际存在的数据源
					const recentHistory = uni.getStorageSync('recentHistory') || [];
					const sizeHistory = uni.getStorageSync('sizeHistory') || [];
					const compressionHistory = uni.getStorageSync('compressionHistory') || [];
					const recentImages = uni.getStorageSync('recentImages') || [];
					
					// 总处理次数 = 裁剪 + 压缩 + 最近的图片数量
					const totalProcessed = recentHistory.length + compressionHistory.length + recentImages.length;
					
					// 计算节省时间（每次处理平均节省0.5分钟）
					const totalTime = Math.floor(totalProcessed * 0.5);
					
					// 计算节省空间（每次处理平均节省2.5MB）
					const savedSpace = Math.floor(totalProcessed * 2.5);
					
					this.stats = {
						totalImages: totalProcessed, // 处理图片总数
						totalTime: totalTime, // 节省时间（小时）
						totalSizes: sizeHistory.length, // 使用的尺寸种类数
						savedSpace: savedSpace // 节省空间（MB）
					};
				} catch (e) {
					console.error('加载统计数据失败:', e);
					// 设置默认为0
					this.stats = {
						totalImages: 0,
						totalTime: 0,
						totalSizes: 0,
						savedSpace: 0
					};
				}
			},

			// 快速重新处理
			quickReProcess(item) {
				uni.navigateTo({
					url: `/pages/upload/upload?reProcess=${item.id}`
				});
			},

			// 删除最近处理记录
			deleteRecent(index) {
				uni.showModal({
					title: '确认删除',
					content: '确定删除这条处理记录吗？',
					success: (res) => {
						if (res.confirm) {
							let recent = [...this.recentImages];
							recent.splice(index, 1);
							uni.setStorageSync('recentImages', recent);
							this.recentImages = recent;
							uni.showToast({ title: '删除成功', icon: 'success' });
						}
					}
				});
			},

			// 格式化时间
			formatTime(timestamp) {
				const now = Date.now();
				const diff = now - timestamp;
				const minutes = Math.floor(diff / 60000);
				const hours = Math.floor(diff / 3600000);
				const days = Math.floor(diff / 86400000);
				
				if (days > 0) return `${days}天前`;
				if (hours > 0) return `${hours}小时前`;
				if (minutes > 0) return `${minutes}分钟前`;
				return '刚刚';
			},
			
			// 跳转到上传页面
			navigateToUpload() {
				uni.navigateTo({
					url: '/pages/upload/upload'
				});
			},
			
			// 快速选择尺寸
			quickSelectSize(type) {
				// 保存到历史记录
				this.saveToHistory(type);
				
				// 跳转到上传页面并传递尺寸类型
				uni.navigateTo({
					url: `/pages/upload/upload?quickSize=${type}`
				});
			},
			
			// 保存到历史记录
			saveToHistory(type) {
				try {
					const sizeMap = {
						'app-icon-512': { name: '应用图标', dimension: '512×512px' },
						'id-photo-1': { name: '一寸证件照', dimension: '295×413px' }
					};
					
					const currentSize = sizeMap[type];
					if (!currentSize) return;
					
					let history = uni.getStorageSync('sizeHistory') || [];
					
					// 移除重复项
					history = history.filter(item => item.type !== type);
					
					// 添加到开头
					history.unshift({
						type: type,
						...currentSize
					});
					
					// 限制最多10条
					history = history.slice(0, 10);
					
					uni.setStorageSync('sizeHistory', history);
					this.loadHistorySizes();
				} catch (e) {
					console.error('保存历史记录失败:', e);
				}
			},
			
			// 删除历史记录
			deleteHistory(index) {
				uni.showModal({
					title: '确认删除',
					content: '确定删除这条历史记录吗？',
					success: (res) => {
						if (res.confirm) {
							let history = [...this.historySizes];
							history.splice(index, 1);
							uni.setStorageSync('sizeHistory', history);
							this.historySizes = history;
							uni.showToast({ title: '删除成功', icon: 'success' });
						}
					}
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
@import '@/uni.scss';
	.container {
		padding: 40rpx;
		min-height: 100vh;
		background: linear-gradient(135deg, #E3F2FD 0%, #FCE4EC 100%);
		position: relative;
		overflow: hidden;
	}
	
	/* 页面进入动画 */
	.container {
		animation: fadeInUp 0.8s ease-out;
	}
	
	@keyframes fadeInUp {
		from {
			opacity: 0;
			transform: translateY(40rpx);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	/* 青春风背景装饰 */
	.container::before {
		content: '';
		position: absolute;
		top: -100rpx;
		right: -100rpx;
		width: 300rpx;
		height: 300rpx;
		background: radial-gradient(circle, rgba(66, 194, 255, 0.1) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 0;
		animation: floatRotate 20s linear infinite;
	}
	
	.container::after {
		content: '';
		position: absolute;
		bottom: 200rpx;
		left: -50rpx;
		width: 200rpx;
		height: 200rpx;
		background: radial-gradient(circle, rgba(255, 126, 182, 0.1) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 0;
		animation: floatMove 15s ease-in-out infinite;
	}
	
	@keyframes floatRotate {
		0% { transform: rotate(0deg); }
		100% { transform: rotate(360deg); }
	}
	
	@keyframes floatMove {
		0%, 100% { transform: translateY(0rpx) translateX(0rpx); }
		25% { transform: translateY(-20rpx) translateX(10rpx); }
		50% { transform: translateY(-10rpx) translateX(-15rpx); }
		75% { transform: translateY(-30rpx) translateX(5rpx); }
	}
	
	
	@keyframes pulseFloat {
		0%, 100% { transform: scale(1) translateY(0rpx); opacity: 0.6; }
		50% { transform: scale(1.1) translateY(-10rpx); opacity: 0.8; }
	}
	
	.header {
		text-align: center;
		margin-bottom: 80rpx;
		position: relative;
		z-index: 1;
		animation: fadeInDown 1s ease-out;
	}
	
	@keyframes fadeInDown {
		from {
			opacity: 0;
			transform: translateY(-30rpx);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	.app-name {
		display: block;
		font-size: 56rpx;
		font-weight: 700;
		color: $primary-color;
		margin-bottom: 16rpx;
		letter-spacing: 2rpx;
		animation: titleGlow 3s ease-in-out infinite alternate;
		text-shadow: 0 0 20rpx rgba(66, 194, 255, 0.3);
		position: relative;
	}
	
	@keyframes titleGlow {
		from { 
			text-shadow: 0 0 20rpx rgba(66, 194, 255, 0.3);
		}
		to { 
			text-shadow: 0 0 30rpx rgba(66, 194, 255, 0.6), 0 0 40rpx rgba(66, 194, 255, 0.3);
		}
	}
	
	.app-name::after {
		content: '';
		position: absolute;
		bottom: -10rpx;
		left: 50%;
		transform: translateX(-50%);
		width: 0;
		height: 4rpx;
		background: linear-gradient(90deg, $primary-color, #42c2ff);
		border-radius: 2rpx;
		animation: underlineExpand 1s ease-out 0.5s both;
	}
	
	@keyframes underlineExpand {
		from { width: 0; }
		to { width: 100rpx; }
	}
	
	.app-desc {
		display: block;
		font-size: 28rpx;
		color: $neutral-text-secondary;
		font-weight: 400;
		animation: fadeInUp 1s ease-out 0.3s both;
	}
	
	/* 美化滚动条 */
	::-webkit-scrollbar {
		width: 8rpx;
	}
	
	::-webkit-scrollbar-track {
		background: rgba(0, 0, 0, 0.05);
		border-radius: 4rpx;
	}
	
	::-webkit-scrollbar-thumb {
		background: linear-gradient(45deg, $primary-color, #42c2ff);
		border-radius: 4rpx;
		border: 2rpx solid rgba(255, 255, 255, 0.8);
	}
	
	::-webkit-scrollbar-thumb:hover {
		background: linear-gradient(45deg, #42c2ff, $primary-color);
	}
	
	.upload-section {
		margin-bottom: 80rpx;
		position: relative;
		z-index: 1;
	}
	
	.upload-btn {
		width: 100%;
		height: 300rpx;
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		transition: all 0.3s ease;
		position: relative;
		overflow: hidden;
		animation: breathe 3s ease-in-out infinite;
	}
	
	@keyframes breathe {
		0%, 100% { transform: scale(1); box-shadow: $card-shadow; }
		50% { transform: scale(1.02); box-shadow: 0 8rpx 32rpx rgba(66, 194, 255, 0.15); }
	}
	
	.upload-btn::before {
		content: '';
		position: absolute;
		top: 0;
		left: -100%;
		width: 100%;
		height: 100%;
		background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
		transition: left 0.5s;
	}
	
	.upload-btn:active::before {
		left: 100%;
	}
	

	
	.upload-btn:active {
		transform: scale(0.98);
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
	}
	
	.upload-icon {
		width: 120rpx;
		height: 100rpx;
		margin-bottom: 24rpx;
		filter: drop-shadow(0 4rpx 8rpx rgba(66, 194, 255, 0.2));
	}
	
	.upload-text {
		font-size: 36rpx;
		font-weight: 600;
		color: $primary-color;
		letter-spacing: 1rpx;
	}
	
	.quick-sizes {
		margin-bottom: 60rpx;
		position: relative;
		z-index: 1;
	}
	
	.section-title {
		display: block;
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 30rpx;
		position: relative;
		padding-left: 20rpx;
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
	
	.size-grid {
		display: flex;
		gap: 30rpx;
	}
	
	.size-item {
		flex: 1;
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
		position: relative;
		overflow: hidden;
		animation: slideInFromBottom 0.8s ease-out both;
	}
	
	.size-item:nth-child(1) { animation-delay: 0.2s; }
	.size-item:nth-child(2) { animation-delay: 0.3s; }
	
	.size-item::before {
		content: '';
		position: absolute;
		top: -50%;
		left: -50%;
		width: 200%;
		height: 200%;
		background: conic-gradient(from 0deg, transparent, rgba(66, 194, 255, 0.1), transparent);
		animation: rotate 4s linear infinite;
		opacity: 0;
		transition: opacity 0.3s;
	}
	
	.size-item:hover::before {
		opacity: 1;
	}
	
	.size-item:hover {
		transform: translateY(-8rpx) scale(1.02);
		box-shadow: 0 12rpx 40rpx rgba(66, 194, 255, 0.2);
		border-color: rgba(66, 194, 255, 0.3);
	}
	
	.size-item:active {
		transform: scale(0.98);
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
	}
	
	.size-icon {
		width: 80rpx;
		height: 80rpx;
		margin-bottom: 20rpx;
		filter: drop-shadow(0 4rpx 8rpx rgba(66, 194, 255, 0.2));
		transition: all 0.3s ease;
		position: relative;
		z-index: 1;
	}
	
	.size-item:hover .size-icon {
		transform: rotate(10deg) scale(1.1);
		filter: drop-shadow(0 6rpx 12rpx rgba(66, 194, 255, 0.3));
	}
	
	.size-name {
		font-size: 28rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 8rpx;
		position: relative;
		z-index: 1;
		transition: all 0.3s ease;
	}
	
	.size-item:hover .size-name {
		color: $primary-color;
		transform: translateY(-2rpx);
	}
	
	.size-dimension {
		font-size: 24rpx;
		color: $neutral-text-secondary;
		font-weight: 400;
		position: relative;
		z-index: 1;
	}
	
	
	// ==================== 统计数据样式 ====================
	.stats-section {
		margin-bottom: 60rpx;
		position: relative;
		z-index: 1;
		animation: slideInFromBottom 1s ease-out 0.3s both;
	}
	
	.stats-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20rpx;
	}
	
	@keyframes slideInFromBottom {
		from {
			opacity: 0;
			transform: translateY(30rpx);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	.stat-item {
		background: linear-gradient(135deg, #FFF8E1 0%, #FFF3C4 100%);
		border-radius: $border-radius-lg;
		padding: 30rpx 20rpx;
		text-align: center;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(255, 193, 7, 0.2);
		transition: all 0.3s ease;
		position: relative;
		overflow: hidden;
		animation: fadeInScale 0.6s ease-out both;
	}
	
	.stat-item:nth-child(1) { animation-delay: 0.4s; }
	.stat-item:nth-child(2) { animation-delay: 0.5s; }
	.stat-item:nth-child(3) { animation-delay: 0.6s; }
	.stat-item:nth-child(4) { animation-delay: 0.7s; }
	
	@keyframes fadeInScale {
		from {
			opacity: 0;
			transform: scale(0.8);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
	
	.stat-item::before {
		content: '';
		position: absolute;
		top: -50%;
		left: -50%;
		width: 200%;
		height: 200%;
		background: conic-gradient(from 0deg, transparent, rgba(255, 193, 7, 0.1), transparent);
		animation: rotate 3s linear infinite;
		opacity: 0;
		transition: opacity 0.3s;
	}
	
	.stat-item:hover::before {
		opacity: 1;
	}
	
	@keyframes rotate {
		to { transform: rotate(360deg); }
	}
	
	.stat-item:active {
		transform: scale(0.98);
		box-shadow: 0 4rpx 20rpx rgba(255, 193, 7, 0.3);
	}
	
	.stat-value {
		display: block;
		font-size: 36rpx;
		font-weight: 700;
		color: #FF8F00;
		margin-bottom: 8rpx;
		letter-spacing: 1rpx;
		animation: countUp 1s ease-out both;
		text-shadow: 0 2rpx 4rpx rgba(255, 143, 0, 0.2);
	}
	
	@keyframes countUp {
		from { opacity: 0; transform: translateY(10rpx); }
		to { opacity: 1; transform: translateY(0); }
	}
	
	.stat-label {
		display: block;
		font-size: 24rpx;
		color: $neutral-text-secondary;
		font-weight: 500;
	}
	
	// ==================== 最近处理样式 ====================
	.recent-section {
		margin-bottom: 40rpx;
		position: relative;
		z-index: 1;
		animation: slideInFromRight 0.8s ease-out 0.5s both;
	}
	
	@keyframes slideInFromRight {
		from {
			opacity: 0;
			transform: translateX(50rpx);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}
	
	.recent-scroll {
		white-space: nowrap;
		padding-bottom: 10rpx;
	}
	
	.recent-item {
		display: inline-block;
		background: linear-gradient(135deg, #F3E5F5 0%, #E1BEE7 100%);
		border-radius: $border-radius-lg;
		padding: 20rpx;
		margin-right: 20rpx;
		width: 180rpx;
		text-align: center;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(156, 39, 176, 0.2);
		transition: all 0.3s ease;
		position: relative;
		animation: slideInLeft 0.6s ease-out both;
	}
	
	.recent-item:nth-child(1) { animation-delay: 0.6s; }
	.recent-item:nth-child(2) { animation-delay: 0.7s; }
	.recent-item:nth-child(3) { animation-delay: 0.8s; }
	.recent-item:nth-child(4) { animation-delay: 0.9s; }
	.recent-item:nth-child(5) { animation-delay: 1.0s; }
	.recent-item:nth-child(6) { animation-delay: 1.1s; }
	
	@keyframes slideInLeft {
		from {
			opacity: 0;
			transform: translateX(30rpx);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}
	
	.recent-item:hover {
		transform: translateY(-5rpx);
		box-shadow: 0 8rpx 25rpx rgba(156, 39, 176, 0.3);
	}
	
	.recent-item:active {
		transform: scale(0.98);
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
	}
	
	.recent-thumb {
		width: 140rpx;
		height: 140rpx;
		border-radius: $border-radius-md;
		margin-bottom: 16rpx;
		border: 2rpx solid rgba(156, 39, 176, 0.2);
		transition: all 0.3s ease;
	}
	
	.recent-item:hover .recent-thumb {
		transform: scale(1.05);
		border-color: rgba(156, 39, 176, 0.4);
	}
	
	.recent-size {
		display: block;
		font-size: 24rpx;
		font-weight: 600;
		color: #9C27B0;
		margin-bottom: 8rpx;
		animation: textGlow 2s ease-in-out infinite alternate;
	}
	
	@keyframes textGlow {
		from { text-shadow: 0 0 0px rgba(156, 39, 176, 0.3); }
		to { text-shadow: 0 0 8px rgba(156, 39, 176, 0.6); }
	}
	
	.recent-time {
		display: block;
		font-size: 20rpx;
		color: $neutral-text-secondary;
	}

	.history-section {
		margin-bottom: 40rpx;
		animation: slideInFromLeft 0.8s ease-out 0.7s both;
	}
	
	@keyframes slideInFromLeft {
		from {
			opacity: 0;
			transform: translateX(-50rpx);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}
	
	.history-scroll {
		white-space: nowrap;
		padding-bottom: 10rpx;
		/* 隐藏滚动条 */
		&::-webkit-scrollbar {
			display: none;
		}
		scrollbar-width: none;
		-ms-overflow-style: none;
	}
	
	.history-item {
		display: inline-block;
		background: linear-gradient(135deg, #FFF6E8 0%, #FFF0D9 100%);
		border-radius: $border-radius-lg;
		padding: 24rpx 32rpx;
		margin-right: 20rpx;
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		min-width: 200rpx;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(255, 209, 102, 0.2);
		transition: all 0.3s ease;
		position: relative;
		animation: bounceIn 0.6s ease-out both;
		overflow: hidden;
	}
	
	.history-item:nth-child(1) { animation-delay: 0.8s; }
	.history-item:nth-child(2) { animation-delay: 0.9s; }
	.history-item:nth-child(3) { animation-delay: 1.0s; }
	.history-item:nth-child(4) { animation-delay: 1.1s; }
	.history-item:nth-child(5) { animation-delay: 1.2s; }
	.history-item:nth-child(6) { animation-delay: 1.3s; }
	
	@keyframes bounceIn {
		0% {
			opacity: 0;
			transform: scale(0.3);
		}
		50% {
			opacity: 1;
			transform: scale(1.05);
		}
		70% {
			transform: scale(0.9);
		}
		100% {
			opacity: 1;
			transform: scale(1);
		}
	}
	
	.history-item::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 0;
		height: 100%;
		background: linear-gradient(90deg, rgba(255, 209, 102, 0.1), rgba(255, 193, 7, 0.2), rgba(255, 209, 102, 0.1));
		transition: width 0.4s ease;
	}
	
	.history-item:hover::before {
		width: 100%;
	}
	

	
	.history-item:active {
		transform: translateY(-2rpx);
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
	}
	
	.history-name {
		font-size: 26rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 8rpx;
	}
	
	.history-dimension {
		font-size: 22rpx;
		color: $neutral-text-secondary;
		font-weight: 400;
	}
</style>
