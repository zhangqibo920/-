<template>
	<view class="container">
		<!-- 成功提示 -->
		<view class="success-section">
			<image class="success-icon" src="/static/success-icon.png"></image>
			<text class="success-title">导出成功！</text>
			<text class="success-desc">图片已保存至相册</text>
		</view>
		
		<!-- 预览图片 -->
		<view class="preview-section">
			<view class="preview-header">
				<text class="preview-title">处理结果</text>
				<view class="preview-actions">
					<text class="action-text" @click="toggleComparison">对比</text>
					<text class="action-text" @click="showImageAnalysis">分析</text>
					<text class="action-text" @click="showBatchResults" v-if="batchMode">批量</text>
				</view>
			</view>
			
			<image class="result-image" :src="resultImage" mode="aspectFit"></image>
			<text class="image-info">{{imageInfo}}</text>
		</view>
		
		<!-- 图片分析报告 -->
		<view class="analysis-section">
			<text class="section-title">📊 图片分析报告</text>
			<view class="analysis-grid">
				<view class="analysis-item">
					<text class="analysis-label">文件大小</text>
					<text class="analysis-value">{{imageAnalysis.compressedSize}}</text>
					<text class="analysis-change" :class="{ positive: imageAnalysis.compressionRatio > 0 }">
						{{imageAnalysis.compressionRatio > 0 ? '-' + imageAnalysis.compressionRatio + '%' : '+' + (100 - imageAnalysis.compressionRatio) + '%'}}
					</text>
				</view>
				<view class="analysis-item">
					<text class="analysis-label">图片质量</text>
					<text class="analysis-value">{{qualityAssessment.overall}}/100</text>
					<view class="quality-bar">
						<view class="quality-fill" :style="{ width: qualityAssessment.overall + '%' }"></view>
					</view>
				</view>
				<view class="analysis-item">
					<text class="analysis-label">清晰度</text>
					<text class="analysis-value">{{qualityAssessment.clarity}}/100</text>
					<text class="analysis-desc">高</text>
				</view>
				<view class="analysis-item">
					<text class="analysis-label">色彩准确性</text>
					<text class="analysis-value">{{qualityAssessment.colorAccuracy}}/100</text>
					<text class="analysis-desc">优秀</text>
				</view>
			</view>
		</view>
		
		<!-- 批量处理结果 -->
		<view class="batch-results-section" v-if="batchMode && batchResults.length > 0">
			<text class="section-title">📋 批量处理结果</text>
			<view class="batch-stats">
				<view class="stat-item">
					<text class="stat-value">{{batchStats.totalProcessed}}</text>
					<text class="stat-label">已处理</text>
				</view>
				<view class="stat-item">
					<text class="stat-value">{{batchStats.averageCompression}}%</text>
					<text class="stat-label">平均压缩率</text>
				</view>
				<view class="stat-item">
					<text class="stat-value">{{batchStats.totalSaved}}</text>
					<text class="stat-label">节省空间</text>
				</view>
			</view>
			
			<scroll-view class="batch-images-scroll" scroll-x>
				<view class="batch-images-list">
					<view 
						class="batch-image-item" 
						v-for="(result, index) in batchResults" 
						:key="index"
					>
						<image class="batch-image" :src="result.path" />
						<text class="batch-image-name">图片 {{index + 1}}</text>
						<text class="batch-image-size">{{result.compressedSize}}</text>
					</view>
				</view>
			</scroll-view>
		</view>
		
		<!-- 图片对比 -->
		<view class="comparison-section" v-if="showComparison && originalImage">
			<text class="section-title">🔍 图片对比</text>
			<view class="comparison-toggle">
				<text 
					class="toggle-option" 
					:class="{ active: comparisonMode === 'side-by-side' }"
					@click="setComparisonMode('side-by-side')"
				>并排对比</text>
				<text 
					class="toggle-option" 
					:class="{ active: comparisonMode === 'overlay' }"
					@click="setComparisonMode('overlay')"
				>叠加对比</text>
				<text 
					class="toggle-option" 
					:class="{ active: comparisonMode === 'split' }"
					@click="setComparisonMode('split')"
				>分割对比</text>
			</view>
			
			<view class="comparison-container" :class="'mode-' + comparisonMode">
				<view class="image-original">
					<text class="image-label">原图</text>
					<image class="comparison-image" :src="originalImage" />
				</view>
				<view class="image-processed">
					<text class="image-label">处理后</text>
					<image class="comparison-image" :src="resultImage" />
				</view>
			</view>
		</view>
		

		
		<!-- 分享选项 -->
		<view class="share-section">
			<text class="section-title">分享图片</text>
			<view class="share-options">
				<!-- <button class="share-btn wechat" open-type="share">
					<image class="share-icon" src="/static/wechat-icon.png"></image>
					<text>微信好友</text>
				</button>
				<button class="share-btn moments" @click="shareToMoments">
					<image class="share-icon" src="/static/moments-icon.png"></image>
					<text>朋友圈</text>
				</button> -->
				<button class="share-btn save" @click="saveAgain">
					<image class="share-icon" src="/static/save-icon.png"></image>
					<text>再次保存</text>
				</button>
			</view>
		</view>
		
		<!-- 操作按钮 -->
		<view class="action-section">
			<button class="action-btn secondary" @click="backToHome">返回首页</button>
			<button class="action-btn primary" @click="continueCrop">继续裁剪</button>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				// 基础结果数据
				resultImage: '',
				imageInfo: '',
				
				// 分享设置
				shareOptions: {
					enableWechat: true,
					enableMoments: true,
					enableQQ: true,
					enableSave: true,
					enablePrint: false,
					enableEmail: false
				},
				selectedShareMethod: 'save',
				
				// 图片分析数据
				imageAnalysis: {
					originalSize: '',
					compressedSize: '',
					compressionRatio: 0,
					quality: 85,
					format: 'jpg',
					dimensions: { width: 0, height: 0 },
					colorDepth: 24,
					dpi: 72
				},
				
				// 质量评估
				qualityAssessment: {
					overall: 85,
					clarity: 90,
					colorAccuracy: 88,
					detailRetention: 92,
					artifacts: 'low'
				},
				
				// 批量处理相关
				batchMode: false,
				batchResults: [],
				batchStats: {
					totalProcessed: 0,
					averageCompression: 0,
					totalSaved: '0 KB'
				},
				
				// 历史记录
				recentHistory: [],
				enableHistory: true,
				
				// 对比模式
				showComparison: false,
				comparisonMode: 'side-by-side', // side-by-side/overlay/split
				originalImage: null,
				

				
				// 统计信息
				processingStats: {
					totalTime: 0,
					memoryUsed: 0,
					optimizationLevel: 'high'
				},
				
				preferredQuality: 85
			}
		},
		onLoad() {
			// 获取导出的图片信息
			const app = getApp();
			this.resultImage = app.globalData.currentImage;
			
			// 设置图片信息
			const size = app.globalData.selectedSize;
			const sizeMap = {
				'app-icon-512': '应用图标 512×512px',
				'huawei-192': '华为图标 192×192px',
				'xiaomi-multi': '小米多尺寸 90/136/168px',
				'oppo-200': 'OPPO图标 200×200px',
				'id-1': '一寸证件照 295×413px',
				'id-2': '二寸证件照 413×579px',
				'id-small2': '小二寸证件照 413×531px',
				'id-driver': '电子驾照 520×756px',
				'id-social': '电子社保卡 358×441px'
			};
			
			this.imageInfo = sizeMap[size] || '自定义尺寸';
		},
		methods: {
			// ==================== 基础功能 ====================
			
			// 分享到朋友圈
			shareToMoments() {
				if (!this.shareOptions.enableMoments) {
					uni.showToast({ title: '朋友圈分享功能未启用', icon: 'none' });
					return;
				}
				
				uni.showModal({
					title: '分享到朋友圈',
					content: '请在微信中选择保存图片后手动分享到朋友圈',
					showCancel: false
				});
			},
			
			// 分享到微信
			shareToWechat() {
				if (!this.shareOptions.enableWechat) {
					uni.showToast({ title: '微信分享功能未启用', icon: 'none' });
					return;
				}
				
				// 模拟微信分享
				uni.showToast({ title: '微信分享功能', icon: 'none' });
			},
			
			// 分享到QQ
			shareToQQ() {
				if (!this.shareOptions.enableQQ) {
					uni.showToast({ title: 'QQ分享功能未启用', icon: 'none' });
					return;
				}
				
				uni.showToast({ title: 'QQ分享功能', icon: 'none' });
			},
			
			// 再次保存
			saveAgain() {
				uni.saveImageToPhotosAlbum({
					filePath: this.resultImage,
					success: () => {
						uni.showToast({ title: '保存成功', icon: 'success' });
						this.addToHistory();
					},
					fail: () => {
						uni.showToast({ title: '保存失败', icon: 'none' });
					}
				});
			},
			
			// 打印图片
			printImage() {
				if (!this.shareOptions.enablePrint) {
					uni.showToast({ title: '打印功能未启用', icon: 'none' });
					return;
				}
				
				uni.showModal({
					title: '打印图片',
					content: '即将跳转到打印设置，请选择打印机',
					success: () => {
						// 模拟打印功能
						uni.showToast({ title: '打印功能', icon: 'none' });
					}
				});
			},
			
			// 邮件分享
			emailShare() {
				if (!this.shareOptions.enableEmail) {
					uni.showToast({ title: '邮件分享功能未启用', icon: 'none' });
					return;
				}
				
				// 模拟邮件分享
				uni.showToast({ title: '邮件分享功能', icon: 'none' });
			},
			
			// 返回首页
			backToHome() {
				// 保存当前处理结果到历史
				if (this.enableHistory) {
					this.addToHistory();
				}
				
				uni.switchTab({
					url: '/pages/index/index'
				});
			},
			
			// 继续裁剪
			continueCrop() {
				uni.navigateBack({
					delta: 2
				});
			},
			
			// 分享功能
			onShareAppMessage() {
				return {
					title: '用【寸图智裁】裁剪的图片',
					path: '/pages/index/index',
					imageUrl: this.resultImage
				};
			},
			
			// ==================== 高级功能 ====================
			
			// 切换对比模式
			toggleComparison() {
				this.showComparison = !this.showComparison;
			},
			
			// 设置对比模式
			setComparisonMode(mode) {
				this.comparisonMode = mode;
			},
			
			// 显示图片分析
			showImageAnalysis() {
				this.performImageAnalysis();
			},
			
			// 执行图片分析
			async performImageAnalysis() {
				// 模拟图片分析过程
				const analysis = {
					originalSize: '2.5 MB',
					compressedSize: '856 KB',
					compressionRatio: 65,
					quality: 87,
					format: 'JPG',
					dimensions: { width: 1920, height: 1080 },
					colorDepth: 24,
					dpi: 72
				};
				
				this.imageAnalysis = analysis;
				
				// 计算质量评估
				this.calculateQualityAssessment();
			},
			
			// 计算质量评估
			calculateQualityAssessment() {
				// 基于压缩率和图片信息计算质量评分
				const compressionRatio = this.imageAnalysis.compressionRatio;
				const quality = Math.max(60, 100 - (compressionRatio * 0.5));
				
				this.qualityAssessment = {
					overall: Math.round(quality),
					clarity: Math.round(quality * 0.95),
					colorAccuracy: Math.round(quality * 0.9),
					detailRetention: Math.round(quality * 0.85),
					artifacts: compressionRatio > 70 ? 'medium' : compressionRatio > 40 ? 'low' : 'minimal'
				};
			},
			
			// 显示批量结果
			showBatchResults() {
				// 模拟批量结果数据
				this.batchResults = [
					{ path: this.resultImage, compressedSize: '856 KB' },
					{ path: this.resultImage, compressedSize: '892 KB' },
					{ path: this.resultImage, compressedSize: '834 KB' }
				];
				
				this.batchStats = {
					totalProcessed: this.batchResults.length,
					averageCompression: 62,
					totalSaved: '3.2 MB'
				};
			},
			

			
			// ==================== 历史记录功能 ====================
			
			// 添加到历史记录
			addToHistory() {
				const historyItem = {
					id: Date.now(),
					imagePath: this.resultImage,
					imageInfo: this.imageInfo,
					imageAnalysis: this.imageAnalysis,
					qualityAssessment: this.qualityAssessment,
					timestamp: new Date().toISOString()
				};
				
				this.recentHistory.unshift(historyItem);
				if (this.recentHistory.length > 20) {
					this.recentHistory = this.recentHistory.slice(0, 20);
				}
				
				// 保存到本地存储
				try {
					uni.setStorageSync('recentHistory', this.recentHistory);
				} catch (error) {
					console.error('保存历史记录失败:', error);
				}
			},
			
			// 加载历史记录
			loadHistory() {
				try {
					this.recentHistory = uni.getStorageSync('recentHistory') || [];
				} catch (error) {
					console.error('加载历史记录失败:', error);
				}
			},
			
			// 清空历史
			clearHistory() {
				uni.showModal({
					title: '确认清空',
					content: '确定要清空所有历史记录吗？此操作不可恢复。',
					success: (res) => {
						if (res.confirm) {
							this.recentHistory = [];
							uni.removeStorageSync('recentHistory');
							uni.showToast({ title: '已清空', icon: 'success' });
						}
					}
				});
			},
			
			

			
			// 切换历史记录
			toggleHistory(e) {
				this.enableHistory = e.detail.value;
				if (!this.enableHistory) {
					this.clearHistory();
				}
			},
			
			// ==================== 统计功能 ====================
			
			// 更新处理统计
			updateProcessingStats() {
				this.processingStats = {
					totalTime: Math.random() * 2000 + 500, // 模拟处理时间
					memoryUsed: Math.random() * 50 + 10, // 模拟内存使用
					optimizationLevel: this.imageAnalysis.compressionRatio > 50 ? 'high' : 'medium'
				};
			},
			
			// ==================== 初始化功能 ====================
			
			// 页面加载时初始化
			initializePage() {
				// 加载历史记录
				if (this.enableHistory) {
					this.loadHistory();
				}
				
				// 获取原始图片
				const app = getApp();
				this.originalImage = app.globalData.originalImage;
				
				// 初始化图片分析
				if (this.resultImage) {
					this.performImageAnalysis();
					this.updateProcessingStats();
				}
			}
		},
		
		onLoad() {
			// 获取导出的图片信息
			const app = getApp();
			this.resultImage = app.globalData.currentImage;
			
			// 设置图片信息
			const size = app.globalData.selectedSize;
			const sizeMap = {
				'app-icon-512': '应用图标 512×512px',
				'huawei-192': '华为图标 192×192px',
				'xiaomi-multi': '小米多尺寸 90/136/168px',
				'oppo-200': 'OPPO图标 200×200px',
				'id-1': '一寸证件照 295×413px',
				'id-2': '二寸证件照 413×579px',
				'id-small2': '小二寸证件照 413×531px',
				'id-driver': '电子驾照 520×756px',
				'id-social': '电子社保卡 358×441px'
			};
			
			this.imageInfo = sizeMap[size] || '自定义尺寸';
			
			// 初始化页面
			this.initializePage();
		},
		
		onShow() {
			// 页面显示时更新统计
			this.updateProcessingStats();
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/uni.scss';
	.container {
		padding: 40rpx;
		min-height: 100vh;
		background: linear-gradient(135deg, $neutral-bg 0%, #F0F7FF 100%);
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
	
	.success-section {
		text-align: center;
		margin-bottom: 60rpx;
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 60rpx 40rpx;
		box-shadow: $card-shadow;
		position: relative;
		z-index: 1;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		overflow: hidden;
	}
	

	
	.success-icon {
		width: 120rpx;
		height: 120rpx;
		margin-bottom: 30rpx;
		filter: drop-shadow(0 4rpx 8rpx rgba(76, 175, 80, 0.3));
	}
	
	.success-title {
		display: block;
		font-size: 40rpx;
		font-weight: 700;
		color: $success-color;
		margin-bottom: 16rpx;
		letter-spacing: 1rpx;
	}
	
	.success-desc {
		display: block;
		font-size: 28rpx;
		color: $neutral-text-secondary;
		font-weight: 500;
	}
	
	.preview-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 40rpx;
		margin-bottom: 40rpx;
		text-align: center;
		box-shadow: $card-shadow;
		position: relative;
		z-index: 1;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}
	
	.result-image {
		width: 300rpx;
		height: 300rpx;
		border-radius: $border-radius-md;
		margin-bottom: 20rpx;
		border: 2rpx solid $neutral-border;
		box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
		object-fit: cover;
	}
	
	.image-info {
		display: block;
		font-size: 26rpx;
		color: $neutral-text-secondary;
		font-weight: 500;
		background: rgba(66, 194, 255, 0.1);
		padding: 8rpx 16rpx;
		border-radius: 20rpx;
		width: fit-content;
		margin: 0 auto;
	}
	
	.share-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 40rpx;
		margin-bottom: 40rpx;
		box-shadow: $card-shadow;
		position: relative;
		z-index: 1;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}
	
	.section-title {
		display: block;
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 30rpx;
		text-align: center;
		position: relative;
		padding-left: 16rpx;
	}
	

	
	.share-options {
		display: flex;
		justify-content: space-around;
		gap: 20rpx;
	}
	
	.share-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		background: linear-gradient(135deg, #F8F9FA 0%, #F0F2F5 100%);
		border: none;
		padding: 30rpx 20rpx;
		border-radius: $border-radius-md;
		transition: all 0.3s ease;
		flex: 1;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}
	
	.share-btn:active {
		background: rgba(66, 194, 255, 0.1);
		transform: scale(0.95);
		box-shadow: 0 2rpx 8rpx rgba(66, 194, 255, 0.1);
	}
	
	.share-icon {
		width: 80rpx;
		height: 80rpx;
		margin-bottom: 15rpx;
		filter: drop-shadow(0 2rpx 4rpx rgba(0, 0, 0, 0.1));
	}
	
	.share-btn text {
		font-size: 24rpx;
		color: $neutral-text;
		font-weight: 500;
	}
	
	.action-section {
		display: flex;
		gap: 20rpx;
		position: relative;
		z-index: 1;
	}
	
	.action-btn {
		flex: 1;
		height: 88rpx;
		border: none;
		border-radius: $border-radius-lg;
		font-size: 32rpx;
		font-weight: 600;
		transition: all 0.2s ease;
		letter-spacing: 1rpx;
	}
	
	.action-btn.primary {
		background: $primary-gradient;
		color: #FFFFFF;
		box-shadow: $button-shadow;
	}
	
	.action-btn.primary:active {
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}
	
	.action-btn.secondary {
		background: #FFFFFF;
		color: $primary-color;
		border: 2rpx solid rgba(66, 194, 255, 0.2);
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
	}
	
	.action-btn.secondary:active {
		background: rgba(66, 194, 255, 0.05);
	}
	
	// ==================== 图片分析报告样式 ====================
	.analysis-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 40rpx;
		margin-bottom: 40rpx;
		box-shadow: $card-shadow;
		position: relative;
		z-index: 1;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}
	
	.analysis-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 30rpx;
	}
	
	.analysis-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 30rpx 20rpx;
		background: rgba(66, 194, 255, 0.05);
		border-radius: $border-radius-md;
		border: 1rpx solid rgba(66, 194, 255, 0.1);
		transition: all 0.3s ease;
	}
	
	.analysis-item:active {
		background: rgba(66, 194, 255, 0.1);
		transform: scale(0.98);
	}
	
	.analysis-label {
		font-size: 26rpx;
		color: $neutral-text-secondary;
		margin-bottom: 12rpx;
		font-weight: 500;
	}
	
	.analysis-value {
		font-size: 32rpx;
		font-weight: 700;
		color: $primary-color;
		margin-bottom: 8rpx;
	}
	
	.analysis-change {
		font-size: 24rpx;
		font-weight: 600;
		padding: 4rpx 12rpx;
		border-radius: 12rpx;
		background: rgba(76, 175, 80, 0.1);
		color: $success-color;
	}
	
	.analysis-change.positive {
		background: rgba(76, 175, 80, 0.1);
		color: $success-color;
	}
	
	.analysis-change:not(.positive) {
		background: rgba(255, 87, 34, 0.1);
		color: #FF5722;
	}
	
	.analysis-desc {
		font-size: 22rpx;
		color: $success-color;
		font-weight: 600;
		background: rgba(76, 175, 80, 0.1);
		padding: 4rpx 8rpx;
		border-radius: 8rpx;
	}
	
	// 质量条样式
	.quality-bar {
		width: 100%;
		height: 8rpx;
		background: rgba(66, 194, 255, 0.2);
		border-radius: 4rpx;
		overflow: hidden;
		margin-top: 12rpx;
	}
	
	.quality-fill {
		height: 100%;
		background: linear-gradient(90deg, $success-color 0%, $primary-color 100%);
		border-radius: 4rpx;
		transition: width 0.3s ease;
	}
	
	// 响应式适配
	@media (max-width: 750rpx) {
		.analysis-section {
			padding: 30rpx;
		}
		
		.analysis-grid {
			grid-template-columns: 1fr;
			gap: 20rpx;
		}
		
		.analysis-item {
			padding: 25rpx 15rpx;
		}
	}
	

</style>
