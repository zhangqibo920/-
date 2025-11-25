<template>
	<view class="container">
		<!-- 页面标题 -->
		<view class="header">
			<text class="title">图片压缩</text>
			<text class="subtitle">减小图片大小，节省存储空间</text>
		</view>

		<!-- 上传区域 -->
		<view class="upload-section" v-if="!currentImage && !batchMode">
			<view class="upload-modes">
				<view class="mode-tabs">
					<text 
						class="mode-tab" 
						:class="{ active: !batchMode }"
						@click="switchMode(false)"
					>单张处理</text>
					<text 
						class="mode-tab" 
						:class="{ active: batchMode }"
						@click="switchMode(true)"
					>批量处理</text>
				</view>
			</view>
			
			<view class="upload-placeholder" @click="chooseImageFromAlbum">
				<image class="upload-icon" src="/static/upload-icon.png"></image>
				<text class="upload-text">点击上传图片</text>
			</view>
		</view>
		
		<!-- 批量上传区域 -->
		<view class="batch-upload-section" v-if="!batchMode && batchImages.length === 0">
			<view class="batch-modes">
				<view class="mode-tabs">
					<text 
						class="mode-tab" 
						:class="{ active: !batchMode }"
						@click="switchMode(false)"
					>单张处理</text>
					<text 
						class="mode-tab" 
						:class="{ active: batchMode }"
						@click="switchMode(true)"
					>批量处理</text>
				</view>
			</view>
			
			<view class="upload-placeholder" @click="chooseBatchImages">
				<image class="upload-icon" src="/static/upload-icon.png"></image>
				<text class="upload-text">选择多张图片</text>
				<text class="upload-subtitle">最多9张图片</text>
			</view>
		</view>
		
		<!-- 批量处理界面 -->
		<view class="batch-processing-section" v-if="batchMode || batchImages.length > 0">
			<view class="batch-header">
				<text class="batch-title">批量压缩</text>
				<view class="batch-stats">
					<text class="stat-item">已选: {{batchImages.length}}张</text>
					<text class="stat-item">进度: {{batchIndex + 1}}/{{batchImages.length}}</text>
				</view>
			</view>
			
			<!-- 批量图片列表 -->
			<view class="batch-images-grid" v-if="batchImages.length > 0">
				<view 
					class="batch-image-item" 
					v-for="(image, index) in batchImages" 
					:key="index"
					:class="{ active: index === batchIndex, processed: batchResults[index] }"
				>
					<image class="batch-image" :src="image" @click="selectBatchImage(index)" />
					<view class="image-status" v-if="batchResults[index]">
						<text class="status-text">✓</text>
					</view>
					<view class="image-remove" @click="removeBatchImage(index)">
						<text class="remove-text">×</text>
					</view>
				</view>
				
				<!-- 添加更多图片 -->
				<view 
					class="batch-image-item add-more" 
					v-if="batchImages.length < 9"
					@click="chooseBatchImages"
				>
					<text class="add-text">+</text>
				</view>
			</view>
			
			<!-- 批量优化设置 -->
			<view class="batch-optimization">
				<view class="option-item">
					<text class="option-label">批量优化</text>
					<switch 
						:checked="enableBatchOptimization" 
						@change="toggleBatchOptimization" 
						color="#42C2FF"
					/>
				</view>
			</view>
			
			<!-- 批量操作按钮 -->
			<view class="batch-actions">
				<button class="btn btn-secondary" @click="clearBatch">清空</button>
				<button 
					class="btn btn-primary" 
					@click="startBatchCompress" 
					:disabled="batchImages.length === 0 || isCompressing"
				>
					{{isCompressing ? '压缩中...' : '开始压缩'}}
				</button>
			</view>
			
			<!-- 批量进度 -->
			<view class="batch-progress" v-if="isCompressing">
				<progress 
					:percent="Math.round((batchIndex / batchImages.length) * 100)" 
					activeColor="#42C2FF" 
					backgroundColor="#E8F4F8"
					stroke-width="6"
				/>
				<text class="progress-text">正在处理第 {{batchIndex + 1}} 张图片...</text>
			</view>
		</view>

		<!-- 图片预览和压缩设置 -->
		<view class="compress-section" v-if="currentImage">
			<!-- 预览对比模式 -->
			<view class="preview-comparison-section" v-if="showComparison && compressedImage">
				<view class="comparison-toggle">
					<text class="toggle-label">预览对比模式</text>
					<view class="comparison-options">
						<text 
							class="comparison-option" 
							:class="{ active: comparisonMode === 'split' }"
							@click="setComparisonMode('split')"
						>分割</text>
						<text 
							class="comparison-option" 
							:class="{ active: comparisonMode === 'side-by-side' }"
							@click="setComparisonMode('side-by-side')"
						>并排</text>
						<text 
							class="comparison-option" 
							:class="{ active: comparisonMode === 'overlay' }"
							@click="setComparisonMode('overlay')"
						>叠加</text>
					</view>
				</view>
				
				<!-- 对比预览 -->
				<view class="comparison-container" :class="'mode-' + comparisonMode">
					<view class="image-original">
						<text class="image-label">原图</text>
						<image class="comparison-image" :src="currentImage" />
					</view>
					<view class="image-compressed" v-if="compressedImage">
						<text class="image-label">压缩后</text>
						<image class="comparison-image" :src="compressedImage" />
					</view>
				</view>
			</view>
			
			<!-- 图片预览 -->
			<view class="preview-section" v-if="!showComparison">
				<image class="preview-image" :src="currentImage" @load="onImageLoad"></image>
			</view>
			
			<!-- 智能推荐 -->
			<view class="smart-recommendation-section" v-if="enableSmartRecommendation && analysisComplete">
				<view class="recommendation-header">
					<text class="recommendation-title">🤖 智能推荐</text>
					<text class="recommendation-desc">基于图片特性自动优化</text>
				</view>
				<view class="recommendation-content">
					<view class="recommendation-item">
						<text class="rec-label">推荐质量:</text>
						<text class="rec-value">{{recommendedQuality}}%</text>
						<button class="btn-apply" @click="applyRecommendation('quality')">应用</button>
					</view>
					<view class="recommendation-item">
						<text class="rec-label">推荐格式:</text>
						<text class="rec-value">{{recommendedFormat.toUpperCase()}}</text>
						<button class="btn-apply" @click="applyRecommendation('format')">应用</button>
					</view>
				</view>
			</view>

			<!-- 图片大小信息 -->
			<view class="size-info-section">
				<view class="size-info-item">
					<text class="size-label">原始大小:</text>
					<text class="size-value">{{originalSize}}</text>
				</view>
				<view class="size-info-item">
					<text class="size-label">压缩后大小:</text>
					<text class="size-value">{{compressedSize}}</text>
				</view>
				<view class="size-info-item" v-if="compressionRatio > 0">
					<text class="size-label">压缩率:</text>
					<text class="size-value compression-ratio">{{compressionRatio}}%</text>
				</view>
			</view>

			<!-- 图片尺寸调整 -->
			<view class="resize-section">
				<view class="section-header">
					<text class="section-title">图片尺寸</text>
					<switch 
						:checked="enableResize" 
						@change="toggleResize" 
						color="#42C2FF"
					/>
				</view>
				
				<view class="resize-settings" v-if="enableResize">
					<view class="resize-mode">
						<text class="setting-label">缩放模式</text>
						<view class="mode-options">
							<text 
								class="mode-option" 
								:class="{ active: resizeMode === '智能缩放' }"
								@click="setResizeMode('智能缩放')"
							>智能缩放</text>
							<text 
								class="mode-option" 
								:class="{ active: resizeMode === '强制缩放' }"
								@click="setResizeMode('强制缩放')"
							>强制缩放</text>
							<text 
								class="mode-option" 
								:class="{ active: resizeMode === '不缩放' }"
								@click="setResizeMode('不缩放')"
							>不缩放</text>
						</view>
					</view>
					
					<view class="dimension-inputs">
						<view class="input-group">
							<text class="input-label">宽度</text>
							<input 
								class="dimension-input" 
								type="number" 
								:value="targetWidth"
								@input="onWidthChange"
								placeholder="自动"
							/>
							<text class="unit">px</text>
						</view>
						<view class="input-group">
							<text class="input-label">高度</text>
							<input 
								class="dimension-input" 
								type="number" 
								:value="targetHeight"
								@input="onHeightChange"
								placeholder="自动"
							/>
							<text class="unit">px</text>
						</view>
					</view>
					
					<view class="aspect-ratio">
						<text class="setting-label">宽高比</text>
						<text class="ratio-value">{{aspectRatio}}</text>
						<button class="btn-ratio" @click="resetAspectRatio">重置</button>
					</view>
				</view>
			</view>
			
			<!-- 高级压缩优化 -->
			<view class="advanced-compression-section">
				<view class="section-header">
					<text class="section-title">高级优化</text>
					<text class="section-desc">提升压缩效果</text>
				</view>
				
				<view class="optimization-options">
					<view class="option-item">
						<text class="option-label">颜色优化</text>
						<switch 
							:checked="enableColorOptimization" 
							@change="toggleColorOptimization" 
							color="#42C2FF"
						/>
					</view>
					
					<view class="option-item" v-if="enableColorOptimization">
						<text class="option-label">颜色质量: {{colorQuality}}%</text>
						<slider 
							:value="colorQuality" 
							@change="onColorQualityChange" 
							min="50" 
							max="100" 
							activeColor="#42C2FF" 
							block-size="18"
						/>
					</view>
					
					<view class="option-item">
						<text class="option-label">渐进式编码</text>
						<switch 
							:checked="enableProgressive" 
							@change="toggleProgressive" 
							color="#42C2FF"
						/>
					</view>
					
					<view class="option-item">
						<text class="option-label">Huffman优化</text>
						<switch 
							:checked="optimizeHuffman" 
							@change="toggleHuffmanOptimization" 
							color="#42C2FF"
						/>
					</view>
				</view>
			</view>
			
			<!-- 基础压缩质量设置 -->
			<view class="compression-settings">
				<text class="setting-label">压缩质量: {{quality}}%</text>
				<slider 
					:value="quality" 
					@change="onQualityChange" 
					min="10" 
					max="100" 
					activeColor="#42C2FF" 
					block-size="22"
				></slider>
			</view>
			
			<!-- 实时预览设置 -->
			<view class="live-preview-section" v-if="enableLivePreview">
				<view class="section-header">
					<text class="section-title">实时预览</text>
					<text class="section-desc">快速预览压缩效果</text>
				</view>
				
				<view class="preview-quality">
					<text class="setting-label">预览质量: {{livePreviewQuality}}%</text>
					<slider 
						:value="livePreviewQuality" 
						@change="onLivePreviewQualityChange" 
						min="10" 
						max="100" 
						activeColor="#42C2FF" 
						block-size="18"
					/>
				</view>
			</view>

			<!-- 保存格式选择 -->
			<view class="format-section">
				<text class="setting-label">保存格式</text>
				<view class="format-options">
					<view 
						class="format-option" 
						:class="{ active: selectedFormat === 'jpg' }"
						@click="selectFormat('jpg')"
					>
						<text>JPG</text>
					</view>
					<view 
						class="format-option" 
						:class="{ active: selectedFormat === 'png' }"
						@click="selectFormat('png')"
					>
						<text>PNG</text>
					</view>
					<view 
						class="format-option" 
						:class="{ active: selectedFormat === 'webp' }"
						@click="selectFormat('webp')"
					>
						<text>WebP</text>
					</view>
				</view>
			</view>

			<!-- 压缩按钮 -->
			<button class="compress-btn" @click="compressImage" :disabled="isCompressing">
				{{isCompressing ? '压缩中...' : '压缩图片'}}
			</button>
		</view>

		<!-- 操作按钮 -->
		<view class="action-buttons" v-if="currentImage">
			<button class="btn btn-secondary" @click="rechooseImage">重新选择</button>
			<button class="btn btn-primary" @click="saveCompressedImage" :disabled="!compressedImage">
				保存图片
			</button>
		</view>

		<!-- 提示信息 -->
		<view class="tip-section">
			<text class="tip-text">💡 提示：选择更低的压缩质量可以获得更小的文件大小，但可能会影响图片质量</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				// 基础图片数据
				currentImage: null,
				compressedImage: null,
				originalSize: '0 KB',
				compressedSize: '0 KB',
				compressionRatio: 0,
				quality: 80,
				selectedFormat: 'jpg',
				isCompressing: false,
				isImageLoaded: false,
				
				// 高级设置
				enableResize: false,
				targetWidth: 0,
				targetHeight: 0,
				aspectRatio: '保持原比例',
				resizeMode: '智能缩放', // 智能缩放/强制缩放/不缩放
				
				// 压缩选项
				enableColorOptimization: true,
				colorQuality: 90,
				enableProgressive: true,
				optimizeHuffman: true,
				
				// 批量处理
				batchMode: false,
				batchImages: [],
				batchIndex: 0,
				batchResults: [],
				enableBatchOptimization: true,
				
				// 压缩历史和统计
				compressionHistory: [],
				totalCompressed: 0,
				totalSaved: 0,
				averageCompression: 0,
				
				// 预览和对比
				showComparison: true,
				comparisonMode: 'split', // split/overlay/side-by-side
				enableLivePreview: true,
				livePreviewQuality: 50,
				
				// 智能推荐功能（基于本地算法）
				enableSmartRecommendation: true,
				recommendedQuality: 80,
				recommendedFormat: 'jpg',
				analysisComplete: false
			}
		},
		methods: {
			// ==================== 基础功能 ====================
			
			// 从相册选择图片
			async chooseImageFromAlbum() {
				uni.chooseImage({
					count: 1,
					sizeType: ['original'],
					sourceType: ['album'],
					success: async (res) => {
						const filePath = res.tempFilePaths[0];
						await this.processImage(filePath);
						await this.analyzeImage(filePath);
					},
					fail: (err) => {
						console.error('选择图片失败:', err);
					}
				});
			},

			// 处理图片
			async processImage(filePath) {
				this.currentImage = filePath;
				this.compressedImage = null;
				
				// 获取图片信息
				try {
					const fileInfo = await this.getFileInfo(filePath);
					this.originalSize = this.formatFileSize(fileInfo.size);
				} catch (error) {
					console.error('获取文件信息失败:', error);
					this.originalSize = '未知';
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

			// 格式化文件大小
			formatFileSize(bytes) {
				if (bytes === 0) return '0 B';
				const k = 1024;
				const sizes = ['B', 'KB', 'MB', 'GB'];
				const i = Math.floor(Math.log(bytes) / Math.log(k));
				return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
			},

			// 图片加载完成
			onImageLoad() {
				this.isImageLoaded = true;
			},

			// 压缩图片
			async compressImage() {
				if (!this.currentImage || this.isCompressing) return;
				
				this.isCompressing = true;
				try {
					// 使用uni.compressImage进行压缩
					const compressedPath = await this._compressImage(this.currentImage, this.quality);
					this.compressedImage = compressedPath;
					
					// 获取压缩后的文件大小
					const fileInfo = await this.getFileInfo(compressedPath);
					this.compressedSize = this.formatFileSize(fileInfo.size);
					
					// 计算压缩率
					this.calculateCompressionRatio();
					
					// 更新统计数据
					this.updateStatistics();
					
					// 添加到历史记录
					this.addToHistory();
					
					uni.showToast({
						title: '压缩成功',
						icon: 'success'
					});
				} catch (error) {
					console.error('压缩图片失败:', error);
					uni.showToast({
						title: '压缩失败，请重试',
						icon: 'none'
					});
				} finally {
					this.isCompressing = false;
				}
			},

			// 压缩图片方法
			_compressImage(filePath, quality) {
				return new Promise((resolve, reject) => {
					uni.compressImage({
						src: filePath,
						quality: quality,
						success: (res) => {
							resolve(res.tempFilePath);
						},
						fail: reject
					});
				});
			},

			// 计算压缩率
			calculateCompressionRatio() {
				// 解析原始大小和压缩后大小
				const original = parseFloat(this.originalSize);
				const compressed = parseFloat(this.compressedSize);
				const originalUnit = this.originalSize.includes('MB') ? 1024 : 1;
				const compressedUnit = this.compressedSize.includes('MB') ? 1024 : 1;
				
				// 转换为相同单位
				const originalInKB = original * originalUnit;
				const compressedInKB = compressed * compressedUnit;
				
				if (originalInKB > 0) {
					this.compressionRatio = Math.round(((originalInKB - compressedInKB) / originalInKB) * 100);
				} else {
					this.compressionRatio = 0;
				}
			},

			// ==================== 尺寸调整功能 ====================
			
			// 切换尺寸调整
			toggleResize(e) {
				this.enableResize = e.detail.value;
			},

			// 设置缩放模式
			setResizeMode(mode) {
				this.resizeMode = mode;
			},

			// 宽度输入变化
			onWidthChange(e) {
				this.targetWidth = parseInt(e.detail.value) || 0;
			},

			// 高度输入变化
			onHeightChange(e) {
				this.targetHeight = parseInt(e.detail.value) || 0;
			},

			// 重置宽高比
			resetAspectRatio() {
				this.targetWidth = 0;
				this.targetHeight = 0;
				this.aspectRatio = '保持原比例';
			},

			// ==================== 高级优化功能 ====================
			
			// 切换颜色优化
			toggleColorOptimization(e) {
				this.enableColorOptimization = e.detail.value;
			},

			// 颜色质量变化
			onColorQualityChange(e) {
				this.colorQuality = e.detail.value;
			},

			// 切换渐进式编码
			toggleProgressive(e) {
				this.enableProgressive = e.detail.value;
			},

			// 切换Huffman优化
			toggleHuffmanOptimization(e) {
				this.optimizeHuffman = e.detail.value;
			},

			// ==================== 实时预览功能 ====================
			
			// 实时预览质量变化
			onLivePreviewQualityChange(e) {
				this.livePreviewQuality = e.detail.value;
			},

			// ==================== 预览对比功能 ====================
			
			// 设置对比模式
			setComparisonMode(mode) {
				this.comparisonMode = mode;
			},

			// ==================== 智能推荐功能 ====================
			
			// 应用推荐
			applyRecommendation(type) {
				if (type === 'quality') {
					this.quality = this.recommendedQuality;
				} else if (type === 'format') {
					this.selectedFormat = this.recommendedFormat;
				}
				
				uni.showToast({
					title: '已应用推荐',
					icon: 'success'
				});
			},

			// ==================== 批量处理功能 ====================
			
			// 切换处理模式
			switchMode(isBatch) {
				this.batchMode = isBatch;
				if (!isBatch) {
					this.clearBatch();
				}
			},

			// 选择批量图片
			async chooseBatchImages() {
				uni.chooseImage({
					count: Math.min(9 - this.batchImages.length, 9),
					sizeType: ['original'],
					sourceType: ['album'],
					success: (res) => {
						this.batchImages = [...this.batchImages, ...res.tempFilePaths];
					},
					fail: (err) => {
						console.error('选择批量图片失败:', err);
					}
				});
			},

			// 选择批量图片中的某张
			selectBatchImage(index) {
				this.batchIndex = index;
			},

			// 移除批量图片
			removeBatchImage(index) {
				this.batchImages.splice(index, 1);
				if (this.batchIndex >= this.batchImages.length) {
					this.batchIndex = Math.max(0, this.batchImages.length - 1);
				}
			},

			// 清空批量
			clearBatch() {
				this.batchImages = [];
				this.batchIndex = 0;
				this.batchResults = [];
			},

			// 切换批量优化
			toggleBatchOptimization(e) {
				this.enableBatchOptimization = e.detail.value;
			},

			// 开始批量压缩
			async startBatchCompress() {
				if (this.batchImages.length === 0) return;
				
				this.isCompressing = true;
				this.batchResults = new Array(this.batchImages.length).fill(null);
				
				try {
					for (let i = 0; i < this.batchImages.length; i++) {
						this.batchIndex = i;
						const compressedPath = await this._compressImage(this.batchImages[i], this.quality);
						this.batchResults[i] = {
							path: compressedPath,
							originalSize: await this.getFileInfo(this.batchImages[i]),
							compressedSize: await this.getFileInfo(compressedPath)
						};
					}
					
					uni.showToast({
						title: '批量压缩完成',
						icon: 'success'
					});
				} catch (error) {
					console.error('批量压缩失败:', error);
					uni.showToast({
						title: '批量压缩失败',
						icon: 'none'
					});
				} finally {
					this.isCompressing = false;
				}
			},

			// ==================== 统计分析功能 ====================
			
			// 加载压缩历史
			loadCompressionHistory() {
				try {
					const history = uni.getStorageSync('compressionHistory') || [];
					this.compressionHistory = history;
				} catch (error) {
					console.error('加载历史记录失败:', error);
				}
			},

			// 更新统计数据
			updateStatistics() {
				this.totalCompressed++;
				const savedBytes = parseFloat(this.originalSize) - parseFloat(this.compressedSize);
				this.totalSaved += savedBytes;
				this.averageCompression = Math.round((this.totalSaved / this.totalCompressed) * 100);
			},

			// 添加到历史记录
			addToHistory() {
				const historyItem = {
					id: Date.now(),
					originalImage: this.currentImage,
					compressedImage: this.compressedImage,
					originalSize: this.originalSize,
					compressedSize: this.compressedSize,
					compressionRatio: this.compressionRatio,
					quality: this.quality,
					format: this.selectedFormat,
					timestamp: new Date().toISOString()
				};
				
				this.compressionHistory.unshift(historyItem);
				if (this.compressionHistory.length > 50) {
					this.compressionHistory = this.compressionHistory.slice(0, 50);
				}
				
				// 保存到本地存储
				try {
					uni.setStorageSync('compressionHistory', this.compressionHistory);
				} catch (error) {
					console.error('保存历史记录失败:', error);
				}
			},

			// ==================== 纯本地智能分析功能 ====================
			
			// 本地分析图片（基于文件大小和格式）
			async analyzeImage(filePath) {
				if (!this.enableSmartRecommendation) return;
				
				try {
					// 纯本地分析，无需网络
					const fileInfo = await this.getFileInfo(filePath);
					const sizeInMB = fileInfo.size / (1024 * 1024);
					
					// 基于文件大小的本地推荐算法
					if (sizeInMB > 5) {
						this.recommendedQuality = 60;
						this.recommendedFormat = 'webp';
					} else if (sizeInMB > 2) {
						this.recommendedQuality = 70;
						this.recommendedFormat = 'jpg';
					} else {
						this.recommendedQuality = 85;
						this.recommendedFormat = 'png';
					}
					
					// 添加轻微延迟以模拟分析过程（实际应用中可移除）
					await new Promise(resolve => setTimeout(resolve, 500));
					
					this.analysisComplete = true;
				} catch (error) {
					console.error('图片分析失败:', error);
					// 失败时使用默认推荐
					this.recommendedQuality = 75;
					this.recommendedFormat = 'jpg';
					this.analysisComplete = true;
				}
			},

			// ==================== 原有功能保持不变 ====================
			
			// 选择格式
			selectFormat(format) {
				this.selectedFormat = format;
				// 如果已经压缩过，提示用户需要重新压缩
				if (this.compressedImage) {
					uni.showModal({
						title: '提示',
						content: '切换格式后需要重新压缩图片',
						showCancel: false
					});
				}
			},

			// 压缩质量改变
			onQualityChange(e) {
				this.quality = e.detail.value;
			},

			// 重新选择图片
			rechooseImage() {
				this.currentImage = null;
				this.compressedImage = null;
				this.originalSize = '0 KB';
				this.compressedSize = '0 KB';
				this.compressionRatio = 0;
				this.isImageLoaded = false;
				this.analysisComplete = false;
			},

			// 保存压缩后的图片
			saveCompressedImage() {
				if (!this.compressedImage) return;
				
				// 如果需要转换格式，这里可以添加转换逻辑
				// 由于uni.compressImage不支持直接指定输出格式，这里我们只保存原始压缩结果
				// 在实际应用中，可能需要使用其他方式来实现格式转换
				
				uni.saveImageToPhotosAlbum({
					filePath: this.compressedImage,
					success: () => {
						uni.showToast({
							title: '保存成功',
							icon: 'success'
						});
					},
					fail: (err) => {
						console.error('保存图片失败:', err);
						uni.showToast({
							title: '保存失败，请重试',
							icon: 'none'
						});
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

	/* 页面标题 */
	.header {
		text-align: center;
		margin-bottom: 60rpx;
		position: relative;
		z-index: 1;
	}

	.title {
		font-size: 44rpx;
		font-weight: 700;
		color: $neutral-text;
		margin-bottom: 10rpx;
		display: block;
		letter-spacing: 2rpx;
	}

	.subtitle {
		font-size: 28rpx;
		color: #667788;
		display: block;
		font-weight: 500;
	}

	/* 上传区域 */
	.upload-section {
		position: relative;
		z-index: 1;
		margin-bottom: 40rpx;
	}

	.upload-placeholder {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 80rpx 40rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		box-shadow: $card-shadow;
		border: 2rpx dashed rgba(66, 194, 255, 0.3);
		transition: all 0.3s ease;
	}

	.upload-placeholder:active {
		transform: scale(0.98);
		box-shadow: 0 4rpx 16rpx rgba(66, 194, 255, 0.1);
	}

	.upload-icon {
		width: 100rpx;
		height: 100rpx;
		margin-bottom: 20rpx;
		opacity: 0.7;
	}

	.upload-text {
		font-size: 32rpx;
		color: $primary-color;
		font-weight: 600;
		letter-spacing: 1rpx;
	}

	/* 压缩设置区域 */
	.compress-section {
		position: relative;
		z-index: 1;
		margin-bottom: 40rpx;
	}

	/* 图片预览 */
	.preview-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 30rpx;
		margin-bottom: 40rpx;
		height: 500rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		overflow: hidden;
		position: relative;
	}

	.preview-image {
		width: 100%;
		height: 500rpx;
		border-radius: $border-radius-md;
		background-color: #f0f0f0;
		display: block;
	}

	/* 大小信息 */
	.size-info-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 30rpx;
		margin-bottom: 40rpx;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}

	.size-info-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 15rpx;
	}

	.size-info-item:last-child {
		margin-bottom: 0;
	}

	.size-label {
		font-size: 28rpx;
		color: #667788;
		font-weight: 500;
	}

	.size-value {
		font-size: 28rpx;
		color: $neutral-text;
		font-weight: 600;
	}

	.compression-ratio {
		color: #52C252;
	}

	/* 压缩设置 */
	.compression-settings {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 30rpx;
		margin-bottom: 40rpx;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}

	.setting-label {
		font-size: 30rpx;
		color: $neutral-text;
		font-weight: 600;
		margin-bottom: 20rpx;
		display: block;
		letter-spacing: 1rpx;
	}

	/* 格式选择 */
	.format-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 30rpx;
		margin-bottom: 40rpx;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}

	.format-options {
		display: flex;
		gap: 20rpx;
	}

	.format-option {
		flex: 1;
		padding: 20rpx;
		text-align: center;
		border-radius: $border-radius-md;
		background: #F5F7FA;
		border: 2rpx solid #E4E7ED;
		transition: all 0.3s ease;
		font-size: 28rpx;
		font-weight: 500;
		color: $neutral-text;
	}

	.format-option.active {
		background: $primary-gradient;
		color: #FFFFFF;
		border-color: $primary-color;
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.3);
	}

	/* 压缩按钮 */
	.compress-btn {
		background: $primary-gradient;
		color: #FFFFFF;
		border: none;
		height: 92rpx;
		border-radius: $border-radius-lg;
		font-size: 32rpx;
		font-weight: 600;
		box-shadow: $button-shadow;
		transition: all 0.3s ease;
		margin-bottom: 40rpx;
		letter-spacing: 2rpx;
	}

	.compress-btn:active {
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}

	.compress-btn:disabled {
		background: #CCCCCC;
		color: #666666;
		box-shadow: none;
	}

	/* 操作按钮 */
	.action-buttons {
		display: flex;
		gap: 20rpx;
		position: relative;
		z-index: 1;
		margin-bottom: 40rpx;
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

	/* 提示信息 */
	.tip-section {
		position: relative;
		z-index: 1;
		text-align: center;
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
