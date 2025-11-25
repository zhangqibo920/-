<template>
	<view class="container">
		<!-- 裁剪区域 -->
		<view class="crop-section">
			<view class="preview-container">
				<!-- 小程序平台使用cover-view方案 -->
				<template v-if="isMiniProgram">
					<!-- 方案：使用cover-view完全覆盖canvas区域 -->
					<cover-view class="crop-overlay-wrapper" v-if="showOverlay">
						<!-- 背景遮罩层 -->
						<cover-view class="crop-background-mask"></cover-view>
						<!-- 裁剪框区域 -->
						<cover-view class="crop-frame" :style="cropFrameStyle" @touchstart="onTouchStart"
							@touchmove="onTouchMove" @touchend="onTouchEnd">
							<!-- 九宫格参考线 -->
							<cover-view class="grid">
								<cover-view class="grid-line v" style="left: 33.3333%"></cover-view>
								<cover-view class="grid-line v" style="left: 66.6667%"></cover-view>
								<cover-view class="grid-line h" style="top: 33.3333%"></cover-view>
								<cover-view class="grid-line h" style="top: 66.6667%"></cover-view>
							</cover-view>
							<!-- 四角拖拽缩放 -->
							<cover-view class="resize-handle lt" @touchstart.stop="onResizeStart('lt', $event)"
								@touchmove.stop="onResizeMove" @touchend.stop="onResizeEnd"></cover-view>
							<cover-view class="resize-handle rt" @touchstart.stop="onResizeStart('rt', $event)"
								@touchmove.stop="onResizeMove" @touchend.stop="onResizeEnd"></cover-view>
							<cover-view class="resize-handle lb" @touchstart.stop="onResizeStart('lb', $event)"
								@touchmove.stop="onResizeMove" @touchend.stop="onResizeEnd"></cover-view>
							<cover-view class="resize-handle rb" @touchstart.stop="onResizeStart('rb', $event)"
								@touchmove.stop="onResizeMove" @touchend.stop="onResizeEnd"></cover-view>
						</cover-view>
					</cover-view>
				</template>
				<!-- 非小程序平台使用传统方案 -->
				<template v-else>
					<!-- 遮罩层和裁剪框放在canvas前面，避免被canvas覆盖 -->
					<view class="crop-overlay" v-if="showOverlay">
						<view class="crop-frame" :style="cropFrameStyle" @touchstart="onTouchStart"
							@touchmove="onTouchMove" @touchend="onTouchEnd">
							<!-- 九宫格参考线 -->
							<view class="grid">
								<view class="grid-line v" style="left: 33.3333%"></view>
								<view class="grid-line v" style="left: 66.6667%"></view>
								<view class="grid-line h" style="top: 33.3333%"></view>
								<view class="grid-line h" style="top: 66.6667%"></view>
							</view>
							<!-- 四角拖拽缩放 -->
							<view class="resize-handle lt" @touchstart.stop="onResizeStart('lt', $event)"
								@touchmove.stop="onResizeMove" @touchend.stop="onResizeEnd"></view>
							<view class="resize-handle rt" @touchstart.stop="onResizeStart('rt', $event)"
								@touchmove.stop="onResizeMove" @touchend.stop="onResizeEnd"></view>
							<view class="resize-handle lb" @touchstart.stop="onResizeStart('lb', $event)"
								@touchmove.stop="onResizeMove" @touchend.stop="onResizeEnd"></view>
							<view class="resize-handle rb" @touchstart.stop="onResizeStart('rb', $event)"
								@touchmove.stop="onResizeMove" @touchend.stop="onResizeEnd"></view>
						</view>
					</view>
				</template>
				<!-- canvas放在最后，确保被cover-view覆盖 -->
				<canvas canvas-id="cropCanvas" class="crop-canvas" :style="canvasStyle" :width="canvasWidth"
					:height="canvasHeight"></canvas>
			</view>

			<!-- 操作按钮 -->
			<view class="crop-controls">
				<button class="control-btn" @click="resetCrop">重置</button>
				<view class="zoom-controls">
					<button class="zoom-btn" @click="zoomOut">-</button>
					<text class="zoom-text">{{ Math.round(scale * 100) }}%</text>
					<button class="zoom-btn" @click="zoomIn">+</button>
				</view>
				<button class="control-btn" @click="rotateImage">旋转</button>
				<button class="control-btn" @click="flipImage">翻转</button>
			</view>
		</view>

		<!-- 预览区域 -->
		<view class="preview-section">
			<text class="preview-title">预览效果</text>
			<view class="preview-container">
				<image class="preview-image" :src="previewImage" mode="aspectFit" v-if="previewImage"
					:style="imageFilterStyle"></image>
				<view class="preview-placeholder" v-else>
					<text>调整裁剪框查看预览</text>
				</view>
			</view>
			<text class="preview-dimension">{{ currentSize.dimension }}</text>
		</view>

		<!-- 图片编辑工具栏 -->
		<TnPopup v-model="showEditTools" open-direction="bottom">
			<view class="edit-modal-content">
				<view class="edit-modal-header">
					<text class="edit-modal-title">图片编辑</text>
					<view class="edit-modal-close" @click="applyEditEffects">
						<text class="close-icon">✕</text>
					</view>
				</view>

				<scroll-view scroll-y class="edit-modal-body">
					<!-- 亮度调节 -->
					<view class="slider-group">
						<text class="slider-label">亮度: {{ brightness }}%</text>
						<slider :value="brightness" @change="onBrightnessChange" min="0" max="200" activeColor="#42C2FF"
							block-size="18"></slider>
					</view>

					<!-- 对比度调节 -->
					<view class="slider-group">
						<text class="slider-label">对比度: {{ contrast }}%</text>
						<slider :value="contrast" @change="onContrastChange" min="0" max="200" activeColor="#42C2FF"
							block-size="18"></slider>
					</view>

					<!-- 饱和度调节 -->
					<view class="slider-group">
						<text class="slider-label">饱和度: {{ saturation }}%</text>
						<slider :value="saturation" @change="onSaturationChange" min="0" max="200" activeColor="#42C2FF"
							block-size="18"></slider>
					</view>

					<!-- 模糊度调节 -->
					<view class="slider-group">
						<text class="slider-label">模糊度: {{ blur }}px</text>
						<slider :value="blur" @change="onBlurChange" min="0" max="20" activeColor="#42C2FF"
							block-size="18"></slider>
					</view>
				</scroll-view>

				<!-- 编辑操作按钮 -->
				<view class="edit-modal-actions">
					<button class="reset-effects-btn" @click="toggleEditTools">重置效果</button>
					<button class="apply-effects-btn" @click="applyEditEffects">应用效果</button>
				</view>
			</view>
		</TnPopup>

		<!-- 操作按钮 -->
		<view class="action-section">
			<button class="action-btn secondary" @click="toggleEditTools">图片编辑</button>
			<button class="action-btn secondary" @click="rotateImage">旋转</button>
			<button class="action-btn secondary" @click="flipImage">翻转</button>
			<button class="action-btn primary" @click="exportImage">导出</button>
		</view>


		<!-- 导出设置弹窗 -->
		<TnPopup v-model="showPopup" open-direction="bottom">
			<view class="modal-content">
				<text class="modal-title">导出设置</text>

				<view class="setting-group">
					<text class="setting-label">图片质量</text>
					<view class="quality-options">
						<view class="quality-option" v-for="option in qualityOptions" :key="option.value"
							:class="{ active: exportQuality === option.value }" @click="exportQuality = option.value">
							<text>{{ option.label }}</text>
						</view>
					</view>
				</view>

				<view class="setting-group">
					<text class="setting-label">图片格式</text>
					<view class="format-options">
						<view class="format-option" v-for="option in formatOptions" :key="option.value"
							:class="{ active: exportFormat === option.value }" @click="exportFormat = option.value">
							<text>{{ option.label }}</text>
						</view>
					</view>
				</view>

				<view class="modal-actions">
					<button class="modal-btn cancel" @click="showPopup = false">取消</button>
					<button class="modal-btn confirm" @click="confirmExport">确认导出</button>
				</view>
			</view>
		</TnPopup>
		<!-- 导出进度 -->
		<view class="export-progress" v-if="isExporting">
			<view class="progress-content">
				<text class="progress-text">正在导出... {{ exportProgress }}%</text>
				<view class="progress-bar">
					<view class="progress-fill" :style="{ width: exportProgress + '%' }"></view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import TnPopup from '@/uni_modules/tuniaoui-vue3/components/popup/src/popup.vue'
	import {
		ref
	} from 'vue'
	export default {
		components: {
			TnPopup
		},
		data() {
			return {
				currentImage: null,
				currentSize: {},
				canvasWidth: 0,
				canvasHeight: 0,
				imageWidth: 0,
				imageHeight: 0,
				scale: 1,
				offsetX: 0,
				offsetY: 0,
				cropX: 0,
				cropY: 0,
				cropWidth: 0,
				cropHeight: 0,
				isDragging: false,
				lastTouchX: 0,
				lastTouchY: 0,
				previewImage: null,
				showExportModal: false,
				exportQuality: 'standard',
				exportFormat: 'jpg',
				isExporting: false,
				exportProgress: 0,
				hasDrawn: false,
				showOverlay: false, // 控制遮罩层显示
				isMiniProgram: false, // 是否为小程序平台
				// 新增：缩放与缩放手柄状态
				isResizing: false,
				resizeType: '',
				startTouchX: 0,
				startTouchY: 0,
				startCropX: 0,
				startCropY: 0,
				startCropWidth: 0,
				startCropHeight: 0,
				aspectRatio: 1,
				isPinching: false,
				showPopup: false,
				pinchStartDist: 0,
				// 图片编辑状态
				rotation: 0,
				isFlipped: false,
				brightness: 100,
				contrast: 100,
				saturation: 100,
				blur: 0,
				showEditTools: false,
				qualityOptions: [{
						value: 'ultra',
						label: '超高清'
					},
					{
						value: 'high',
						label: '高清'
					},
					{
						value: 'standard',
						label: '标准'
					},
					{
						value: 'low',
						label: '低清'
					}
				],
				formatOptions: [{
						value: 'jpg',
						label: 'JPG'
					},
					{
						value: 'png',
						label: 'PNG'
					},
					{
						value: 'webp',
						label: 'WebP'
					},
					{
						value: 'bmp',
						label: 'BMP'
					}
				],
				sizeMap: {
					'app-icon-512': {
						width: 512,
						height: 512,
						dimension: '512×512px'
					},
					'huawei-192': {
						width: 192,
						height: 192,
						dimension: '192×192px'
					},
					'xiaomi-multi': {
						width: 168,
						height: 168,
						dimension: '168×168px'
					},
					'oppo-200': {
						width: 200,
						height: 200,
						dimension: '200×200px'
					},
					'id-1': {
						width: 295,
						height: 413,
						dimension: '295×413px'
					},
					'id-2': {
						width: 413,
						height: 579,
						dimension: '413×579px'
					},
					'id-small2': {
						width: 413,
						height: 531,
						dimension: '413×531px'
					},
					'id-driver': {
						width: 520,
						height: 756,
						dimension: '520×756px'
					},
					'id-social': {
						width: 358,
						height: 441,
						dimension: '358×441px'
					}
				}
			}
		},
		computed: {
			// 移除cropOverlayStyle，不再需要动态设置
			cropFrameStyle() {
				return {
					left: this.cropX + 'px',
					top: this.cropY + 'px',
					width: this.cropWidth + 'px',
					height: this.cropHeight + 'px'
				};
			},
			canvasStyle() {
				return {
					width: this.canvasWidth + 'px',
					height: this.canvasHeight + 'px'
				};
			},
			// 图片滤镜样式
			imageFilterStyle() {
				const filters = [];
				if (this.brightness !== 100) filters.push(`brightness(${this.brightness / 100})`);
				if (this.contrast !== 100) filters.push(`contrast(${this.contrast / 100})`);
				if (this.saturation !== 100) filters.push(`saturate(${this.saturation / 100})`);
				if (this.blur !== 0) filters.push(`blur(${this.blur}px)`);

				return {
					filter: filters.join(' ') || 'none',
					transform: `rotate(${this.rotation}deg) scaleX(${this.isFlipped ? -1 : 1})`
				};
			},
			// 分片遮罩样式
			overlayTopStyle() {
				return {
					left: '0px',
					top: '0px',
					width: this.canvasWidth + 'px',
					height: this.cropY + 'px'
				};
			},
			overlayBottomStyle() {
				const top = this.cropY + this.cropHeight;
				return {
					left: '0px',
					top: top + 'px',
					width: this.canvasWidth + 'px',
					height: (this.canvasHeight - top) + 'px'
				};
			},
			overlayLeftStyle() {
				return {
					left: '0px',
					top: this.cropY + 'px',
					width: this.cropX + 'px',
					height: this.cropHeight + 'px'
				};
			},
			overlayRightStyle() {
				const left = this.cropX + this.cropWidth;
				return {
					left: left + 'px',
					top: this.cropY + 'px',
					width: (this.canvasWidth - left) + 'px',
					height: this.cropHeight + 'px'
				};
			}
		},

		onLoad() {
			// 检测平台类型
			const systemInfo = uni.getSystemInfoSync();
			this.isMiniProgram = systemInfo.uniPlatform === 'mp-weixin' || systemInfo.uniPlatform === 'mp-alipay' ||
				systemInfo.uniPlatform === 'mp-baidu' || systemInfo.uniPlatform === 'mp-toutiao' ||
				systemInfo.platform === 'mp';

			const app = getApp();
			const newImage = app.globalData.currentImage;
			const newSize = this.sizeMap[app.globalData.selectedSize] || {
				width: 300,
				height: 300,
				dimension: '300×300px'
			};

			// 检查是否有新的图片数据
			if (newImage) {
				// 有新图片，清除旧状态
				this.clearState();
				this.currentImage = newImage;
				this.currentSize = newSize;
			} else {
				// 没有新图片，尝试恢复状态
				if (this.restoreStateFromStorage()) {
					this.$nextTick(() => {
						this.initCanvas();
					});
					return;
				}
				// 没有新图片也没有状态，返回上传页面
				console.error('没有图片数据，返回上传页面');
				uni.showModal({
					title: '提示',
					content: '未找到选择的图片，请重新选择图片',
					showCancel: false,
					confirmText: '返回',
					success: () => {
						uni.redirectTo({
							url: '/pages/upload/upload'
						});
					}
				});
				return;
			}

			// 检查图片路径是否存在
			if (!this.currentImage) {
				console.error('图片路径为空，返回上传页面');
				uni.showModal({
					title: '提示',
					content: '未找到选择的图片，请重新选择图片',
					showCancel: false,
					confirmText: '返回',
					success: () => {
						uni.redirectTo({
							url: '/pages/upload/upload'
						});
					}
				});
				return;
			}

			this.$nextTick(() => {
				this.initCanvas();
			});
		},
		onUnload() {
			// 页面卸载时保存状态（仅在用户主动返回或关闭时保存）
			// 如果是因为导出成功跳转，状态已经被清除，不需要再保存
			if (this.currentImage) {
				this.saveStateToStorage();
			}
		},
		methods: {
			// 初始化画布
			async initCanvas() {
				// 再次检查图片路径
				if (!this.currentImage) {
					console.error('初始化画布时图片路径为空');
					return;
				}

				const systemInfo = uni.getSystemInfoSync();
				this.canvasWidth = systemInfo.windowWidth - 80;
				this.canvasHeight = systemInfo.windowHeight * 0.5;

				try {
					// 获取图片信息
					const imageInfo = await this.getImageInfo(this.currentImage);
					this.imageWidth = imageInfo.width;
					this.imageHeight = imageInfo.height;
				} catch (error) {
					console.error('获取图片信息失败:', error);
					uni.showToast({
						title: '图片加载失败，请重新选择',
						icon: 'none'
					});
					setTimeout(() => {
						uni.redirectTo({
							url: '/pages/upload/upload'
						});
					}, 1500);
					return;
				}

				// 计算初始缩放比例
				const scaleX = this.canvasWidth / this.imageWidth;
				const scaleY = this.canvasHeight / this.imageHeight;
				this.scale = Math.min(scaleX, scaleY, 1);

				// 计算初始偏移
				this.offsetX = (this.canvasWidth - this.imageWidth * this.scale) / 2;
				this.offsetY = (this.canvasHeight - this.imageHeight * this.scale) / 2;

				// 比例
				this.aspectRatio = this.currentSize.width / this.currentSize.height;

				// 初始化裁剪框
				this.initCropFrame();

				// 绘制图片并在完成后更新预览
				this.drawImage(() => {
					this.updatePreview();
				});
			},

			// 获取图片信息
			getImageInfo(filePath) {
				return new Promise((resolve, reject) => {
					uni.getImageInfo({
						src: filePath,
						success: resolve,
						fail: reject
					});
				});
			},

			// 初始化裁剪框
			initCropFrame() {
				const targetRatio = this.currentSize.width / this.currentSize.height;
				const canvasRatio = this.canvasWidth / this.canvasHeight;

				if (targetRatio > canvasRatio) {
					this.cropWidth = this.canvasWidth * 0.8;
					this.cropHeight = this.cropWidth / targetRatio;
				} else {
					this.cropHeight = this.canvasHeight * 0.8;
					this.cropWidth = this.cropHeight * targetRatio;
				}

				this.cropX = (this.canvasWidth - this.cropWidth) / 2;
				this.cropY = (this.canvasHeight - this.cropHeight) / 2;

				this.updatePreview();
			},

			// 绘制图片（增加回调与绘制完成标记）
			drawImage(callback) {
				const ctx = uni.createCanvasContext('cropCanvas', this);
				ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
				// 应用图片效果（旋转、翻转、滤镜）
				this.applyImageEffects(ctx, this.canvasWidth, this.canvasHeight);

				ctx.drawImage(
					this.currentImage,
					this.offsetX,
					this.offsetY,
					this.imageWidth * this.scale,
					this.imageHeight * this.scale
				);

				// 在图片绘制后应用滤镜效果（用于预览）
				if (this.brightness !== 100 || this.contrast !== 100 || this.saturation !== 100 || this.blur !== 0) {
					this.applyCanvasFilters(ctx, this.canvasWidth, this.canvasHeight);
				}

				ctx.draw(false, () => {
					this.hasDrawn = true;
					// 图片绘制完成后显示遮罩层
					this.showOverlay = true;
					if (typeof callback === 'function') callback();
				});
			},

			// 获取统一触点坐标（兼容 H5/APP/小程序）
			getTouchPoint(e) {
				const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
				const x = (t.clientX !== undefined ? t.clientX : (t.pageX !== undefined ? t.pageX : t.x || 0));
				const y = (t.clientY !== undefined ? t.clientY : (t.pageY !== undefined ? t.pageY : t.y || 0));
				return {
					x,
					y
				};
			},

			// 触摸开始（支持双指捏合）
			onTouchStart(e) {
				if (e.touches && e.touches.length === 2) {
					this.isPinching = true;
					const dx = e.touches[0].clientX - e.touches[1].clientX;
					const dy = e.touches[0].clientY - e.touches[1].clientY;
					this.pinchStartDist = Math.sqrt(dx * dx + dy * dy);
					return;
				}
				const {
					x,
					y
				} = this.getTouchPoint(e);
				this.isDragging = true;
				this.lastTouchX = x;
				this.lastTouchY = y;
			},

			// 触摸移动（拖动/捏合）
			onTouchMove(e) {
				// 捏合缩放
				if (this.isPinching && e.touches && e.touches.length === 2) {
					const dx = e.touches[0].clientX - e.touches[1].clientX;
					const dy = e.touches[0].clientY - e.touches[1].clientY;
					const dist = Math.sqrt(dx * dx + dy * dy);
					const factor = dist / (this.pinchStartDist || dist);
					const newScale = Math.max(0.5, Math.min(3, this.scale * factor));
					if (Math.abs(newScale - this.scale) > 0.001) {
						this.scale = newScale;
						this.recenterImage();
						this.drawImage(() => {
							this.updatePreview();
						});
						this.pinchStartDist = dist;
					}
					return;
				}
				if (!this.isDragging || this.isResizing) return;
				const {
					x,
					y
				} = this.getTouchPoint(e);
				const deltaX = x - this.lastTouchX;
				const deltaY = y - this.lastTouchY;

				let newX = this.cropX + deltaX;
				let newY = this.cropY + deltaY;

				// 允许裁剪框在画布范围内自由移动
				const minX = 0;
				const minY = 0;
				const maxX = this.canvasWidth - this.cropWidth;
				const maxY = this.canvasHeight - this.cropHeight;

				this.cropX = Math.max(minX, Math.min(maxX, newX));
				this.cropY = Math.max(minY, Math.min(maxY, newY));

				this.lastTouchX = x;
				this.lastTouchY = y;

				this.updatePreview();

				// 实时保存状态
				this.saveStateToStorage();
			},

			// 触摸结束
			onTouchEnd() {
				this.isDragging = false;
				this.isPinching = false;
			},

			// 四角缩放开始
			onResizeStart(type, e) {
				const {
					x,
					y
				} = this.getTouchPoint(e);
				this.isResizing = true;
				this.resizeType = type;
				this.startTouchX = x;
				this.startTouchY = y;
				this.startCropX = this.cropX;
				this.startCropY = this.cropY;
				this.startCropWidth = this.cropWidth;
				this.startCropHeight = this.cropHeight;
			},

			// 四角缩放移动（锁定目标比例）
			onResizeMove(e) {
				if (!this.isResizing) return;
				const {
					x,
					y
				} = this.getTouchPoint(e);
				const dx = x - this.startTouchX;
				const dy = y - this.startTouchY;

				const minSize = 50;
				let ax, ay; // 锚点（固定角）
				if (this.resizeType === 'lt') {
					ax = this.startCropX + this.startCropWidth;
					ay = this.startCropY + this.startCropHeight;
				}
				if (this.resizeType === 'rt') {
					ax = this.startCropX;
					ay = this.startCropY + this.startCropHeight;
				}
				if (this.resizeType === 'lb') {
					ax = this.startCropX + this.startCropWidth;
					ay = this.startCropY;
				}
				if (this.resizeType === 'rb') {
					ax = this.startCropX;
					ay = this.startCropY;
				}

				let nx, ny, nw, nh;
				// 根据拖拽方向计算另一角坐标
				if (this.resizeType === 'lt') {
					nx = this.startCropX + dx;
					ny = this.startCropY + dy;
				}
				if (this.resizeType === 'rt') {
					nx = this.startCropX + this.startCropWidth + dx;
					ny = this.startCropY + dy;
				}
				if (this.resizeType === 'lb') {
					nx = this.startCropX + dx;
					ny = this.startCropY + this.startCropHeight + dy;
				}
				if (this.resizeType === 'rb') {
					nx = this.startCropX + this.startCropWidth + dx;
					ny = this.startCropY + this.startCropHeight + dy;
				}

				// 按比例换算宽高（以水平变化为主）
				nw = Math.max(minSize, Math.abs(ax - nx));
				nh = Math.max(minSize, nw / this.aspectRatio);

				// 回推另一角位置
				if (this.resizeType === 'lt') {
					this.cropX = ax - nw;
					this.cropY = ay - nh;
				}
				if (this.resizeType === 'rt') {
					this.cropX = ax;
					this.cropY = ay - nh;
				}
				if (this.resizeType === 'lb') {
					this.cropX = ax - nw;
					this.cropY = ay;
				}
				if (this.resizeType === 'rb') {
					this.cropX = ax;
					this.cropY = ay;
				}

				this.cropWidth = nw;
				this.cropHeight = nh;

				// 限制在图片有效区域内
				this.limitCropInImage();
				this.updatePreview();
			},

			onResizeEnd() {
				this.isResizing = false;
			},

			// 限制裁剪框在画布区域内（不再强制限制在图片区域内）
			limitCropInImage() {
				// 只限制裁剪框不超过画布边界
				const maxWidth = this.canvasWidth;
				const maxHeight = this.canvasHeight;
				const minSize = 50;

				// 确保裁剪框不小于最小尺寸
				if (this.cropWidth < minSize) {
					this.cropWidth = minSize;
					this.cropHeight = Math.max(1, this.cropWidth / this.aspectRatio);
				}
				if (this.cropHeight < minSize) {
					this.cropHeight = minSize;
					this.cropWidth = Math.max(1, this.cropHeight * this.aspectRatio);
				}

				// 确保裁剪框不超过画布尺寸
				if (this.cropWidth > maxWidth) {
					this.cropWidth = maxWidth;
					this.cropHeight = Math.max(1, this.cropWidth / this.aspectRatio);
				}
				if (this.cropHeight > maxHeight) {
					this.cropHeight = maxHeight;
					this.cropWidth = Math.max(1, this.cropHeight * this.aspectRatio);
				}

				// 限制位置在画布范围内
				this.cropX = Math.max(0, Math.min(maxWidth - this.cropWidth, this.cropX));
				this.cropY = Math.max(0, Math.min(maxHeight - this.cropHeight, this.cropY));
			},

			// 放大（居中并刷新预览）
			zoomIn() {
				this.scale = Math.min(this.scale * 1.2, 3);
				this.recenterImage();
				this.drawImage(() => {
					this.updatePreview();
				});
				// 保存状态
				this.saveStateToStorage();
			},

			// 缩小（居中并刷新预览）
			zoomOut() {
				this.scale = Math.max(this.scale / 1.2, 0.5);
				this.recenterImage();
				this.drawImage(() => {
					this.updatePreview();
				});
				// 保存状态
				this.saveStateToStorage();
			},

			// 根据当前缩放重新居中图像
			recenterImage() {
				this.offsetX = (this.canvasWidth - this.imageWidth * this.scale) / 2;
				this.offsetY = (this.canvasHeight - this.imageHeight * this.scale) / 2;
				// 缩放后，裁剪框也保证在有效区域内
				this.limitCropInImage();
			},

			// 重置裁剪
			resetCrop() {
				this.initCropFrame();
				this.rotation = 0;
				this.isFlipped = false;
				this.brightness = 100;
				this.contrast = 100;
				this.saturation = 100;
				// 保存重置后的状态
				this.saveStateToStorage();
			},

			// 更新预览：按裁剪框坐标从画布导出缩略图
			updatePreview() {
				if (!this.hasDrawn) return;

				// 先重新绘制带效果的图片
				this.drawImage(() => {
					uni.canvasToTempFilePath({
						canvasId: 'cropCanvas',
						x: this.cropX,
						y: this.cropY,
						width: this.cropWidth,
						height: this.cropHeight,
						destWidth: this.currentSize.width,
						destHeight: this.currentSize.height,
						quality: this.getQualityValue(),
						fileType: this.exportFormat,
						success: (res) => {
							this.previewImage = res.tempFilePath;
						},
						fail: (err) => {
							console.error('预览生成失败:', err);
						}
					}, this);
				});
			},

			// 返回重新选择
			navigateBack() {
				// 清除状态缓存
				this.clearState();
				uni.redirectTo({
					url: '/pages/upload/upload'
				});
			},

			// 清除状态（完成导出后调用）
			clearState() {
				uni.removeStorageSync('crop_state');
				uni.removeStorageSync('upload_state');
				uni.removeStorageSync('size_state');
			},

			// 保存状态到本地存储
			saveStateToStorage() {
				const state = {
					currentImage: this.currentImage,
					currentSize: this.currentSize,
					scale: this.scale,
					offsetX: this.offsetX,
					offsetY: this.offsetY,
					cropX: this.cropX,
					cropY: this.cropY,
					cropWidth: this.cropWidth,
					cropHeight: this.cropHeight,
					timestamp: Date.now()
				};
				uni.setStorageSync('crop_state', state);
			},

			// 从本地存储恢复状态
			restoreStateFromStorage() {
				try {
					const state = uni.getStorageSync('crop_state');
					if (state && state.currentImage && state.currentSize) {
						// 检查状态是否过期（2小时，缩短缓存时间）
						const isExpired = Date.now() - state.timestamp > 2 * 60 * 60 * 1000;
						if (!isExpired) {
							this.currentImage = state.currentImage;
							this.currentSize = state.currentSize;
							this.scale = state.scale;
							this.offsetX = state.offsetX;
							this.offsetY = state.offsetY;
							this.cropX = state.cropX;
							this.cropY = state.cropY;
							this.cropWidth = state.cropWidth;
							this.cropHeight = state.cropHeight;
							// 同步到全局状态
							const app = getApp();
							app.globalData.currentImage = state.currentImage;
							app.globalData.selectedSize = Object.keys(this.sizeMap).find(
								key => this.sizeMap[key].dimension === state.currentSize.dimension
							);
							return true;
						}
					}
				} catch (error) {
					console.warn('恢复裁剪状态失败:', error);
				}
				return false;
			},

			// 导出图片
			exportImage() {
				this.showPopup = true;
			},
			ceshi() {
				console.log("测试");
				this.showPopup = true;
			},

			// 确认导出
			async confirmExport() {
				this.showPopup = false;
				this.isExporting = true;

				try {
					// 模拟导出进度
					for (let i = 0; i <= 100; i += 10) {
						this.exportProgress = i;
						await this.delay(100);
					}

					// 检查相册授权
					const authStatus = await this.checkAlbumPermission();
					if (!authStatus) {
						throw new Error('没有相册权限，无法保存图片');
					}

					// 执行实际裁剪
					const croppedImagePath = await this.cropImage();

					// 保存裁剪后的图片到相册
					await this.saveToAlbum(croppedImagePath);

					this.isExporting = false;

					// 根据平台显示不同的成功提示
					const systemInfo = uni.getSystemInfoSync();
					if (systemInfo.uniPlatform === 'web' || systemInfo.platform === 'h5') {
						uni.showToast({
							title: '图片已下载到浏览器',
							icon: 'success'
						});
					} else {
						uni.showToast({
							title: '图片已保存到相册',
							icon: 'success'
						});
					}

					// 清除状态（导出成功后）
					this.clearState();

					// 跳转到结果页面
					uni.navigateTo({
						url: '/pages/result/result'
					});

				} catch (error) {
					console.error('导出失败:', error);
					this.isExporting = false;

					// 根据平台和错误类型显示不同的错误提示
					const systemInfo = uni.getSystemInfoSync();
					let errorMessage = error.message || '导出失败，请重试';

					if (systemInfo.uniPlatform === 'web' || systemInfo.platform === 'h5') {
						if (errorMessage.includes('not supported')) {
							errorMessage = 'H5平台暂不支持直接保存到相册，已为您下载图片';
						}
					} else if (errorMessage.includes('没有相册权限')) {
						// 权限相关错误，显示更友好的提示
						errorMessage = '请先授权保存图片到相册，否则无法保存裁剪后的图片';
					}

					uni.showToast({
						title: errorMessage,
						icon: 'none',
						duration: 3000
					});
				}
			},

			// 检查相册权限
			checkAlbumPermission() {
				return new Promise((resolve, reject) => {
					// 检测平台类型
					const platform = uni.getSystemInfoSync().platform;
					const systemInfo = uni.getSystemInfoSync();

					console.log('当前平台信息:', {
						platform: platform,
						system: systemInfo.system,
						uniPlatform: systemInfo.uniPlatform,
						appPlatform: systemInfo.appPlatform
					});

					// H5平台不需要授权检查
					if (platform === 'h5' || platform === 'web' || systemInfo.uniPlatform === 'web') {
						console.log('H5平台，跳过权限检查');
						resolve(true);
						return;
					}

					// Windows小程序平台特殊处理
					if (platform === 'windows' || systemInfo.appPlatform === 'windows' ||
						systemInfo.system?.includes('Windows')) {
						console.log('Windows平台，检查授权状态');
						// Windows平台先检查当前授权状态
						uni.getSetting({
							success: (res) => {
								if (res.authSetting && res.authSetting['scope.writePhotosAlbum']) {
									console.log('Windows平台已有相册权限');
									resolve(true);
								} else {
									console.log('Windows平台需要申请权限');
									// Windows平台使用authorize申请权限
									if (typeof uni.authorize === 'function') {
										uni.authorize({
											scope: 'scope.writePhotosAlbum',
											success: () => {
												console.log('Windows平台授权成功');
												resolve(true);
											},
											fail: (err) => {
												console.log('Windows平台授权失败:', err);
												// Windows平台授权失败，给用户提示
												uni.showModal({
													title: '提示',
													content: '需要授权保存图片到相册，请在设置中开启权限',
													confirmText: '确定',
													showCancel: false,
													success: () => {
														resolve(false);
													}
												});
											}
										});
									} else {
										console.warn('Windows平台不支持uni.authorize');
										resolve(true); // 降级处理，允许继续
									}
								}
							},
							fail: () => {
								console.log('Windows平台获取设置失败，降级处理');
								resolve(true); // 降级处理，允许继续
							}
						});
						return;
					}

					// 鸿蒙App平台处理
					if (systemInfo.uniPlatform === 'harmony' || systemInfo.system?.includes('HarmonyOS')) {
						console.log('鸿蒙平台，使用鸿蒙权限检查');
						// 鸿蒙平台使用原生权限检查
						this.checkHarmonyPermission().then(resolve).catch(reject);
						return;
					}

					// 小程序平台需要检查授权
					if (typeof uni.authorize === 'function') {
						// 先检查当前授权状态
						uni.getSetting({
							success: (res) => {
								if (res.authSetting && res.authSetting['scope.writePhotosAlbum']) {
									console.log('小程序已有相册权限');
									resolve(true);
								} else {
									console.log('小程序需要申请相册权限');
									// 没有权限，申请授权
									uni.authorize({
										scope: 'scope.writePhotosAlbum',
										success: () => {
											console.log('小程序授权成功');
											resolve(true);
										},
										fail: (err) => {
											console.log('小程序授权失败:', err);
											// 如果用户拒绝过授权，打开设置页面
											uni.showModal({
												title: '提示',
												content: '需要您授权保存图片到相册，否则无法保存裁剪后的图片',
												confirmText: '去授权',
												cancelText: '取消',
												success: (res) => {
													if (res.confirm) {
														uni.openSetting({
															success: (
																settingRes
															) => {
																const
																	hasAuth =
																	settingRes
																	.authSetting[
																		'scope.writePhotosAlbum'
																	];
																if (
																	hasAuth
																) {
																	console
																		.log(
																			'用户在设置中授权成功'
																		);
																} else {
																	console
																		.log(
																			'用户仍未授权'
																		);
																}
																resolve
																	(
																		hasAuth
																	);
															}
														});
													} else {
														console.log('用户取消授权');
														resolve(false);
													}
												}
											});
										}
									});
								}


							},
							fail: () => {
								console.log('获取设置失败，尝试直接授权');
								// 获取设置失败，直接尝试授权
								uni.authorize({
									scope: 'scope.writePhotosAlbum',
									success: () => {
										resolve(true);
									},
									fail: () => {
										resolve(false);
									}
								});
							}
						});
					} else {
						console.warn('当前平台不支持uni.authorize，跳过权限检查');
						resolve(true);
					}
				});
			},

			// 鸿蒙平台权限检查
			checkHarmonyPermission() {
				return new Promise((resolve, reject) => {
					// 鸿蒙平台使用原生插件或JSBridge进行权限检查
					if (typeof plus !== 'undefined' && plus.android) {
						// 通过原生插件检查权限
						plus.android.requestPermissions(
							['ohos.permission.WRITE_MEDIA', 'ohos.permission.READ_MEDIA'],
							function(result) {
								if (result.granted.length > 0) {
									resolve(true);
								} else {
									uni.showModal({
										title: '提示',
										content: '需要您授权保存图片到相册',
										confirmText: '去授权',
										cancelText: '取消',
										success: (res) => {
											if (res.confirm) {
												// 打开系统设置
												plus.runtime.openSetting();
												resolve(false);
											} else {
												resolve(false);
											}
										}
									});
								}
							},
							function(error) {
								console.error('鸿蒙权限申请失败:', error);
								resolve(false);
							}
						);
					} else {
						// 非鸿蒙环境，跳过权限检查
						console.log('非鸿蒙环境，跳过权限检查');
						resolve(true);
					}
				});
			},

			// 执行图片裁剪
			cropImage() {
				return new Promise((resolve, reject) => {
					try {
						// 检测平台类型
						const systemInfo = uni.getSystemInfoSync();
						const platform = systemInfo.platform;
						const uniPlatform = systemInfo.uniPlatform;

						console.log('裁剪平台信息:', {
							platform,
							uniPlatform
						});

						// 鸿蒙平台使用原生裁剪
						if (uniPlatform === 'harmony' || systemInfo.system?.includes('HarmonyOS')) {
							console.log('使用鸿蒙原生裁剪');
							this.cropImageHarmony().then(resolve).catch(reject);
							return;
						}

						// 小程序和H5平台使用canvas裁剪
						console.log('使用canvas裁剪');
						this.cropImageCanvas().then(resolve).catch(reject);

					} catch (error) {
						console.error('裁剪失败:', error);
						reject(new Error('裁剪失败: ' + error.message));
					}
				});
			},

			// Canvas裁剪（适用于小程序和H5）
			cropImageCanvas() {
				return new Promise((resolve, reject) => {
					// 创建临时canvas用于裁剪
					const ctx = uni.createCanvasContext('cropCanvas', this);

					// 清空画布
					ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

					// 保存当前状态
					ctx.save();

					// 应用图片效果（旋转、翻转）
					this.applyImageEffects(ctx, this.canvasWidth, this.canvasHeight);

					// 绘制图片（应用了旋转和翻转之后）
					ctx.drawImage(
						this.currentImage,
						this.offsetX,
						this.offsetY,
						this.imageWidth * this.scale,
						this.imageHeight * this.scale
					);

					// 在图片绘制后应用滤镜效果
					if (this.brightness !== 100 || this.contrast !== 100 || this.saturation !== 100 || this
						.blur !== 0) {
						this.applyCanvasFilters(ctx, this.canvasWidth, this.canvasHeight);
					}

					// 恢复状态
					ctx.restore();

					// 绘制完成后导出图片
					ctx.draw(false, () => {
						// 将canvas内容导出为图片
						uni.canvasToTempFilePath({
							canvasId: 'cropCanvas',
							x: this.cropX,
							y: this.cropY,
							width: this.cropWidth,
							height: this.cropHeight,
							destWidth: this.currentSize.width,
							destHeight: this.currentSize.height,
							quality: this.getQualityValue(),
							fileType: this.exportFormat,
							success: (res) => {
								resolve(res.tempFilePath);
							},
							fail: (err) => {
								console.error('canvasToTempFilePath失败:', err);
								reject(new Error('裁剪失败'));
							}
						}, this);
					});
				});
			},

			// 鸿蒙平台裁剪（使用原生API）
			cropImageHarmony() {
				return new Promise((resolve, reject) => {
					if (typeof plus !== 'undefined' && plus.android) {
						try {
							// 使用鸿蒙原生图片处理API
							const main = plus.android.runtimeMainActivity();
							const BitmapFactory = plus.android.importClass('android.graphics.BitmapFactory');
							const Bitmap = plus.android.importClass('android.graphics.Bitmap');
							const Canvas = plus.android.importClass('android.graphics.Canvas');
							const Rect = plus.android.importClass('android.graphics.Rect');

							// 读取原始图片
							const bitmap = BitmapFactory.decodeFile(this.currentImage);
							if (!bitmap) {
								reject(new Error('无法读取图片文件'));
								return;
							}

							// 创建裁剪后的位图
							const croppedBitmap = Bitmap.createBitmap(
								this.currentSize.width,
								this.currentSize.height,
								Bitmap.Config.ARGB_8888
							);

							const canvas = new Canvas(croppedBitmap);
							const srcRect = new Rect(
								this.cropX,
								this.cropY,
								this.cropX + this.cropWidth,
								this.cropY + this.cropHeight
							);
							const destRect = new Rect(0, 0, this.currentSize.width, this.currentSize.height);

							canvas.drawBitmap(bitmap, srcRect, destRect, null);

							// 保存裁剪后的图片
							const FileOutputStream = plus.android.importClass('java.io.FileOutputStream');
							const tempPath = '_doc/cropped_' + Date.now() + '.jpg';
							const fileOutputStream = new FileOutputStream(tempPath);

							croppedBitmap.compress(Bitmap.CompressFormat.JPEG, this.getQualityValue() * 100,
								fileOutputStream);
							fileOutputStream.flush();
							fileOutputStream.close();

							// 释放资源
							bitmap.recycle();
							croppedBitmap.recycle();

							resolve(tempPath);

						} catch (error) {
							console.error('鸿蒙裁剪失败:', error);
							reject(new Error('鸿蒙裁剪失败: ' + error.message));
						}
					} else {
						// 降级到canvas裁剪
						console.log('鸿蒙环境检测失败，降级到canvas裁剪');
						this.cropImageCanvas().then(resolve).catch(reject);
					}
				});
			},

			// 获取质量值
			getQualityValue() {
				switch (this.exportQuality) {
					case 'high':
						return 1;
					case 'standard':
						return 0.8;
					case 'low':
						return 0.6;
					default:
						return 0.8;
				}
			},

			// 保存到相册
			saveToAlbum(filePath) {
				return new Promise((resolve, reject) => {
					// 检测平台类型
					const systemInfo = uni.getSystemInfoSync();
					const platform = systemInfo.platform;
					const uniPlatform = systemInfo.uniPlatform;

					console.log('保存平台信息:', {
						platform,
						uniPlatform,
						system: systemInfo.system
					});

					// H5平台使用下载方式 - 更严格的检测
					if (uniPlatform === 'web' || platform === 'h5' || platform === 'browser' ||
						systemInfo.system?.includes('Windows') || systemInfo.system?.includes('Mac') ||
						systemInfo.system?.includes('Linux')) {
						console.log('H5/Web平台，使用下载方式');
						this.saveToAlbumH5(filePath).then(resolve).catch(reject);
						return;
					}

					// 鸿蒙平台使用原生保存
					if (uniPlatform === 'harmony' || systemInfo.system?.includes('HarmonyOS')) {
						console.log('使用鸿蒙原生保存');
						this.saveToAlbumHarmony(filePath).then(resolve).catch(reject);
						return;
					}

					// 检查是否支持saveImageToPhotosAlbum API
					if (typeof uni.saveImageToPhotosAlbum === 'function') {
						// 小程序平台使用标准API
						console.log('使用标准保存API');

						// 生成文件名：尺寸 + 时间
						const fileName = this.generateFileName();

						// 由于小程序API不支持直接设置文件名，这里记录日志
						console.log('小程序保存图片，建议文件名:', fileName);

						uni.saveImageToPhotosAlbum({
							filePath: filePath,
							success: resolve,
							fail: (err) => {
								console.error('标准保存API失败，尝试降级方案:', err);
								// 标准API失败，尝试降级到H5下载方式
								if (this.isBase64Image(filePath) || filePath.startsWith('http') ||
									filePath.startsWith('blob') || filePath.startsWith('file://') ||
									filePath.startsWith('_doc/') || filePath.startsWith('_tmp/')) {
									console.log('降级到H5下载方式（将使用尺寸+时间格式文件名）');
									this.saveToAlbumH5(filePath).then(resolve).catch(reject);
								} else {
									console.log('无法降级，返回错误');
									reject(new Error('保存到相册失败'));
								}
							}
						});
					} else {
						// API不支持，降级到H5下载方式
						console.log('API不支持，降级到H5下载方式');
						// 降级到H5方式时，使用尺寸+时间格式文件名
						this.saveToAlbumH5(filePath).then(resolve).catch(reject);
					}
				});
			},

			// H5平台保存图片（使用下载方式）
			saveToAlbumH5(filePath) {
				return new Promise(async (resolve, reject) => {
					try {
						let localPath = filePath;

						// 处理不同类型的路径
						if (filePath.startsWith('http') || filePath.startsWith('blob')) {
							// 网络路径或blob路径，需要下载
							console.log('下载网络图片:', filePath);
							localPath = await this.downloadFile(filePath);
						} else if (this.isBase64Image(filePath)) {
							// base64路径，直接使用
							console.log('使用base64图片');
							localPath = filePath;
						} else if (filePath.startsWith('file://')) {
							// 本地文件路径，转换为可访问路径
							console.log('使用本地文件:', filePath);
							localPath = filePath;
						} else if (filePath.startsWith('_doc/') || filePath.startsWith('_tmp/')) {
							// uni-app临时文件路径，需要转换为绝对路径
							console.log('使用uni-app临时文件:', filePath);
							localPath = filePath;
						}

						// 生成文件名：尺寸 + 时间
						const fileName = this.generateFileName();

						// 创建下载链接
						const link = document.createElement('a');
						link.download = fileName;
						link.href = localPath;
						link.style.display = 'none';

						// 添加到页面并触发点击
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);

						console.log('H5图片下载成功，文件名:', fileName, '路径:', localPath);
						resolve();

					} catch (error) {
						console.error('H5下载失败:', error);
						reject(new Error('H5下载失败: ' + error.message));
					}
				});
			},

			// 鸿蒙平台保存图片
			saveToAlbumHarmony(filePath) {
				return new Promise((resolve, reject) => {
					if (typeof plus !== 'undefined' && plus.android) {
						try {
							// 使用鸿蒙原生API保存图片
							const Intent = plus.android.importClass('android.content.Intent');
							const Uri = plus.android.importClass('android.net.Uri');
							const File = plus.android.importClass('java.io.File');
							const MediaStore = plus.android.importClass('android.provider.MediaStore');
							const ContentValues = plus.android.importClass('android.content.ContentValues');
							const BitmapFactory = plus.android.importClass('android.graphics.BitmapFactory');
							const FileInputStream = plus.android.importClass('java.io.FileInputStream');

							const main = plus.android.runtimeMainActivity();

							// 读取图片文件
							const file = new File(filePath);
							if (!file.exists()) {
								throw new Error('图片文件不存在');
							}

							// 使用鸿蒙的MediaStore保存图片
							const bitmap = BitmapFactory.decodeFile(filePath);
							if (!bitmap) {
								throw new Error('无法读取图片');
							}

							// 生成文件名：尺寸 + 时间
							const fileName = this.generateFileName();

							// 由于小程序API不支持直接设置文件名，这里记录日志
							console.log('小程序保存图片，建议文件名:', fileName);
							contentValues.put(MediaStore.Images.Media.MIME_TYPE, 'image/jpeg');
							contentValues.put(MediaStore.Images.Media.RELATIVE_PATH, 'Pictures/寸图智裁');

							// 插入到媒体库
							const uri = main.getContentResolver().insert(MediaStore.Images.Media
								.EXTERNAL_CONTENT_URI, contentValues);

							if (uri) {
								// 写入图片数据
								const outputStream = main.getContentResolver().openOutputStream(uri);
								bitmap.compress(Bitmap.CompressFormat.JPEG, 90, outputStream);
								outputStream.close();

								// 释放资源
								bitmap.recycle();

								console.log('鸿蒙图片保存成功');
								resolve();
							} else {
								throw new Error('无法创建媒体库条目');
							}

						} catch (error) {
							console.error('鸿蒙保存失败:', error);
							reject(new Error('鸿蒙保存失败: ' + error.message));
						}
					} else {
						// 降级到标准API
						console.log('鸿蒙环境检测失败，降级到标准保存（将使用小程序默认文件名）');
						uni.saveImageToPhotosAlbum({
							filePath: filePath,
							success: resolve,
							fail: reject
						});
					}
				});
			},

			// 延迟函数
			delay(ms) {
				return new Promise(resolve => setTimeout(resolve, ms));
			},

			// 下载文件到本地（H5平台使用）
			downloadFile(filePath) {
				return new Promise((resolve, reject) => {
					uni.downloadFile({
						url: filePath,
						success: (res) => {
							if (res.statusCode === 200) {
								resolve(res.tempFilePath);
							} else {
								reject(new Error('下载失败'));
							}
						},
						fail: reject
					});
				});
			},

			// 检查是否是base64图片
			isBase64Image(filePath) {
				return filePath.startsWith('data:image/') && filePath.includes('base64,');
			},

			// 生成文件名：尺寸 + 时间
			generateFileName() {
				const sizeName = this.currentSize.dimension || '未知尺寸';
				const timestamp = new Date().toLocaleString('zh-CN', {
					year: 'numeric',
					month: '2-digit',
					day: '2-digit',
					hour: '2-digit',
					minute: '2-digit',
					second: '2-digit',
					hour12: false
				}).replace(/[/:]/g, '-').replace(' ', '_');
				return `${sizeName}_${timestamp}.jpg`;
			},

			// 图片编辑功能
			toggleEditTools() {
				this.showEditTools = !this.showEditTools;
			},

			// 确认应用编辑效果
			applyEditEffects() {
				this.showEditTools = false;
				uni.showToast({
					title: '效果已应用',
					icon: 'success',
					duration: 1000
				});
			},

			// 旋转图片
			rotateImage() {
				this.rotation = (this.rotation + 90) % 360;
				this.updatePreview();
				this.saveStateToStorage();
			},

			// 翻转图片
			flipImage() {
				this.isFlipped = !this.isFlipped;
				this.updatePreview();
				this.saveStateToStorage();
			},

			// 亮度调节
			onBrightnessChange(e) {
				this.brightness = e.detail.value;
				this.updatePreview();
			},

			// 对比度调节
			onContrastChange(e) {
				this.contrast = e.detail.value;
				this.updatePreview();
			},

			// 饱和度调节
			onSaturationChange(e) {
				this.saturation = e.detail.value;
				this.updatePreview();
			},

			// 模糊度调节
			onBlurChange(e) {
				this.blur = e.detail.value;
				this.updatePreview();
			},

			// 重置图片效果
			resetImageEffects() {
				this.brightness = 100;
				this.contrast = 100;
				this.saturation = 100;
				this.blur = 0;
				this.rotation = 0;
				this.isFlipped = false;
				this.updatePreview();
				uni.showToast({
					title: '已重置所有效果',
					icon: 'success',
					duration: 1500
				});
			},

			// 应用图片效果
			applyImageEffects(ctx, width, height) {
				// 保存当前状态
				ctx.save();

				// 应用旋转 - 围绕中心点旋转
				if (this.rotation !== 0) {
					ctx.translate(width / 2, height / 2);
					ctx.rotate(this.rotation * Math.PI / 180);
					ctx.translate(-width / 2, -height / 2);
				}

				// 应用翻转
				if (this.isFlipped) {
					ctx.scale(-1, 1);
					ctx.translate(-width, 0);
				}
			},

			// 应用Canvas滤镜效果（在图片绘制后调用）
			applyCanvasFilters(ctx, canvasWidth, canvasHeight) {
				try {
					// 应用滤镜效果（亮度、对比度、饱和度、模糊）
					const brightness = this.brightness / 100;
					const contrast = this.contrast / 100;
					const saturation = this.saturation / 100;
					const blur = this.blur;

					// 应用滤镜效果 - 手动实现滤镜算法
					if (brightness !== 1 || contrast !== 1 || saturation !== 1 || blur !== 0) {
						// 获取canvas的像素数据
						const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
						const data = imageData.data;

						// 应用滤镜
						for (let i = 0; i < data.length; i += 4) {
							let r = data[i];
							let g = data[i + 1];
							let b = data[i + 2];

							// 亮度调节
							if (this.brightness !== 100) {
								const brightnessFactor = this.brightness / 100;
								r = Math.min(255, Math.max(0, r * brightnessFactor));
								g = Math.min(255, Math.max(0, g * brightnessFactor));
								b = Math.min(255, Math.max(0, b * brightnessFactor));
							}

							// 对比度调节
							if (this.contrast !== 100) {
								const contrastFactor = this.contrast / 100;
								r = Math.min(255, Math.max(0, ((r - 128) * contrastFactor) + 128));
								g = Math.min(255, Math.max(0, ((g - 128) * contrastFactor) + 128));
								b = Math.min(255, Math.max(0, ((b - 128) * contrastFactor) + 128));
							}

							// 饱和度调节
							if (this.saturation !== 100) {
								const saturationFactor = this.saturation / 100;
								const gray = 0.299 * r + 0.587 * g + 0.114 * b;
								r = Math.min(255, Math.max(0, gray + (r - gray) * saturationFactor));
								g = Math.min(255, Math.max(0, gray + (g - gray) * saturationFactor));
								b = Math.min(255, Math.max(0, gray + (b - gray) * saturationFactor));
							}

							data[i] = r;
							data[i + 1] = g;
							data[i + 2] = b;
						}

						// 将修改后的像素数据放回canvas
						ctx.putImageData(imageData, 0, 0);
					}

				} catch (error) {
					console.warn('Canvas滤镜应用失败:', error);
					// 降级处理：不应用滤镜，继续导出
				}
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
		width: 300rpx;
		height: 300rpx;
		background: radial-gradient(circle, rgba(66, 194, 255, 0.08) 0%, transparent 70%);
		border-radius: 50%;
		z-index: 0;
	}

	.crop-section {
		flex: 1;
		padding: 30rpx;
		display: flex;
		flex-direction: column;
		position: relative;
		z-index: 1;
	}

	.preview-container {
		position: relative;
		flex: 1;
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		/* 移除overflow: hidden以允许遮罩完全显示 */
		margin-bottom: 20rpx;
		box-shadow: $card-shadow;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}

	/* 新增canvas包装器 */
	.canvas-wrapper {
		position: relative;
		width: 100%;
		height: 100%;
	}

	/* 新的遮罩层包装器 */
	.crop-overlay-wrapper {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 1000;
		/* 确保在canvas上方 */
	}

	.crop-canvas {
		/* 使用统一的内联尺寸，避免 100% 与数据尺寸不一致导致边界错位 */
		display: block;
		border-radius: $border-radius-sm;
		/* 确保canvas在底层 */
		position: relative;
		z-index: 1;
	}

	/* 背景遮罩层 */
	.crop-background-mask {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
	}

	.crop-frame {
		position: absolute;
		border: 2rpx solid $primary-color;
		border-radius: $border-radius-sm;
		background: transparent;
		pointer-events: auto;
		cursor: move;
		/* 确保在遮罩层上方 */
		z-index: 2;
	}

	.crop-frame {
		position: absolute;
		border: 2rpx solid $primary-color;
		border-radius: $border-radius-sm;
		background: transparent;
		pointer-events: auto;
		cursor: move;

		/* 使用伪元素创建透明区域 */
		&::before {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			background: transparent;
			/* 创建反向阴影效果，使裁剪框内部透明 */
			box-shadow: inset 0 0 0 9999px rgba(255, 255, 255, 0);
			z-index: 1;
		}
	}

	/* 九宫格参考线 */
	.grid {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		pointer-events: none;
	}

	.grid-line {
		position: absolute;
		background-color: rgba(255, 255, 255, 0.8);
	}

	.grid-line.v {
		width: 2rpx;
		height: 100%;
	}

	.grid-line.h {
		width: 100%;
		height: 2rpx;
	}

	/* cover-view 特殊样式调整 */
	cover-view.crop-overlay {
		background-color: rgba(0, 0, 0, 0.5);
	}

	cover-view.crop-frame {
		border: 2rpx solid #42C2FF;
		background: transparent;
	}

	cover-view.grid-line {
		background-color: rgba(255, 255, 255, 0.8);
	}

	cover-view.resize-handle {
		background-color: #FFFFFF;
		border: 2rpx solid #42C2FF;
	}

	/* 四角拖拽手柄 */
	.resize-handle {
		position: absolute;
		width: 24rpx;
		height: 24rpx;
		background-color: #FFFFFF;
		border: 2rpx solid $primary-color;
		border-radius: 50%;
		z-index: 2;
	}

	.resize-handle.lt {
		top: -12rpx;
		left: -12rpx;
		cursor: nw-resize;
	}

	.resize-handle.rt {
		top: -12rpx;
		right: -12rpx;
		cursor: ne-resize;
	}

	.resize-handle.lb {
		bottom: -12rpx;
		left: -12rpx;
		cursor: sw-resize;
	}

	.resize-handle.rb {
		bottom: -12rpx;
		right: -12rpx;
		cursor: se-resize;
	}

	.crop-controls {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 20rpx 0;
	}

	.control-btn {
		width: 200rpx;
		background: rgba(255, 255, 255, 0.95);
		color: $primary-color;
		border: 2rpx solid rgba(66, 194, 255, 0.2);
		border-radius: $border-radius-md;
		padding: 10rpx 20rpx;
		font-size: 26rpx;
		font-weight: 600;
		transition: all 0.2s ease;
		box-shadow: 0 4rpx 16rpx rgba(66, 194, 255, 0.15);
	}

	.control-btn:active {
		background: rgba(66, 194, 255, 0.1);
		transform: scale(0.95);
		box-shadow: 0 2rpx 8rpx rgba(66, 194, 255, 0.1);
	}

	.zoom-controls {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}

	.zoom-btn {
		width: 80rpx;
		height: 80rpx;
		background: $primary-gradient;
		color: #FFFFFF;
		border: none;
		border-radius: 50%;
		font-size: 32rpx;
		font-weight: 600;
		box-shadow: 0 6rpx 20rpx rgba(66, 194, 255, 0.3);
		transition: all 0.2s ease;
		cursor: pointer;
	}

	.zoom-btn:active {
		transform: scale(0.9);
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}

	.zoom-text {
		font-size: 28rpx;
		color: $neutral-text;
		min-width: 100rpx;
		text-align: center;
		font-weight: 600;
		background: rgba(66, 194, 255, 0.1);
		padding: 8rpx 16rpx;
		border-radius: 20rpx;
	}

	.preview-section {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		padding: 30rpx;
		border-top: 2rpx solid $neutral-border;
		box-shadow: 0 -2rpx 8rpx rgba(0, 0, 0, 0.03);
		position: relative;
		z-index: 1;
	}

	.preview-title {
		display: block;
		font-size: 28rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 20rpx;
		position: relative;
		padding-left: 16rpx;
	}

	.preview-title::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 6rpx;
		height: 20rpx;
		background: $primary-gradient;
		border-radius: 3rpx;
	}

	.preview-container {
		height: 200rpx;
		background: linear-gradient(135deg, #F8F9FA 0%, #F0F2F5 100%);
		border-radius: $border-radius-md;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 15rpx;
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		overflow: hidden;
	}

	.preview-image {
		max-width: 100%;
		max-height: 100%;
		border-radius: $border-radius-sm;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
	}

	.preview-placeholder {
		color: $neutral-text-secondary;
		font-size: 24rpx;
		font-weight: 400;
		opacity: 0.7;
	}

	.preview-dimension {
		display: block;
		text-align: center;
		font-size: 22rpx;
		color: $neutral-text-secondary;
		font-weight: 500;
		background: rgba(66, 194, 255, 0.1);
		padding: 8rpx 16rpx;
		border-radius: 20rpx;
		margin: 0 auto;
		width: fit-content;
	}

	.action-section {
		display: flex;
		gap: 20rpx;
		padding: 30rpx;
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-top: 2rpx solid $neutral-border;
		box-shadow: 0 -2rpx 8rpx rgba(0, 0, 0, 0.03);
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
	}

	.action-btn.secondary:active {
		background: rgba(66, 194, 255, 0.05);
	}

	/* 编辑工具栏样式 */
	.edit-toolbar {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		padding: 30rpx;
		border-top: 2rpx solid $neutral-border;
		box-shadow: 0 -2rpx 8rpx rgba(0, 0, 0, 0.03);
	}

	.toolbar-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 30rpx;
	}

	.toolbar-title {
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		position: relative;
		padding-left: 16rpx;
	}

	.toolbar-title::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 6rpx;
		height: 20rpx;
		background: $primary-gradient;
		border-radius: 3rpx;
	}

	.slider-group {
		margin-bottom: 30rpx;
	}

	.slider-label {
		display: block;
		font-size: 28rpx;
		font-weight: 500;
		color: $neutral-text;
		margin-bottom: 15rpx;
	}

	/* 滑块样式优化 */
	slider {
		margin: 10rpx 0;
	}

	/* 编辑模态框中的滑块样式 */
	.edit-modal-body .slider-group {
		background: rgba(66, 194, 255, 0.03);
		padding: 25rpx;
		border-radius: 16rpx;
		margin-bottom: 20rpx;
	}

	.edit-modal-body .slider-label {
		font-size: 30rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 20rpx;
	}

	.edit-actions {
		display: flex;
		gap: 20rpx;
		margin-top: 30rpx;
	}

	.reset-effects-btn,
	.close-edit-btn {
		flex: 1;
		height: 80rpx;
		border: none;
		border-radius: $border-radius-lg;
		font-size: 28rpx;
		font-weight: 600;
		transition: all 0.2s ease;
		letter-spacing: 1rpx;
	}

	.reset-effects-btn {
		background: #FFFFFF;
		color: $neutral-text;
		border: 2rpx solid rgba(66, 194, 255, 0.2);
	}

	.reset-effects-btn:active {
		background: rgba(66, 194, 255, 0.05);
	}

	.close-edit-btn {
		background: $primary-gradient;
		color: #FFFFFF;
		box-shadow: $button-shadow;
	}

	.close-edit-btn:active {
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}

	/* 编辑模态框样式 */
	.edit-modal-content {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: 32rpx 32rpx 0 0;
		padding: 40rpx 30rpx;
		max-height: 80vh;
		position: relative;
	}

	.edit-modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 40rpx;
		padding-bottom: 20rpx;
		border-bottom: 2rpx solid rgba(66, 194, 255, 0.1);
	}

	.edit-modal-title {
		font-size: 36rpx;
		font-weight: 700;
		color: $neutral-text;
		position: relative;
	}

	.edit-modal-title::after {
		content: '';
		position: absolute;
		bottom: -10rpx;
		left: 0;
		width: 60rpx;
		height: 4rpx;
		background: $primary-gradient;
		border-radius: 2rpx;
	}

	.edit-modal-close {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(66, 194, 255, 0.1);
		border-radius: 50%;
		transition: all 0.2s ease;
	}

	.edit-modal-close:active {
		background: rgba(66, 194, 255, 0.2);
		transform: scale(0.95);
	}

	.close-icon {
		font-size: 32rpx;
		color: $primary-color;
		font-weight: 300;
	}

	.edit-modal-body {
		max-height: 50vh;
		padding-bottom: 20rpx;
	}

	.edit-modal-actions {
		display: flex;
		gap: 20rpx;
		padding-top: 30rpx;
		border-top: 2rpx solid rgba(66, 194, 255, 0.1);
	}

	.reset-effects-btn,
	.apply-effects-btn {
		flex: 1;
		height: 88rpx;
		border: none;
		border-radius: $border-radius-lg;
		font-size: 30rpx;
		font-weight: 600;
		transition: all 0.2s ease;
		letter-spacing: 1rpx;
	}

	.reset-effects-btn {
		background: #FFFFFF;
		color: $neutral-text;
		border: 2rpx solid rgba(66, 194, 255, 0.3);
	}

	.reset-effects-btn:active {
		background: rgba(66, 194, 255, 0.05);
	}

	.apply-effects-btn {
		background: $primary-gradient;
		color: #FFFFFF;
		box-shadow: 0 8rpx 24rpx rgba(66, 194, 255, 0.3);
	}

	.apply-effects-btn:active {
		box-shadow: 0 4rpx 16rpx rgba(66, 194, 255, 0.2);
		transform: translateY(2rpx);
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
		padding: 40rpx;
		width: 100%;
		overflow: hidden;
		position: relative;
	}



	.modal-title {
		display: block;
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 30rpx;
		text-align: center;
		position: relative;
	}

	.setting-group {
		margin-bottom: 40rpx;
	}

	.setting-label {
		display: block;
		font-size: 28rpx;
		font-weight: 600;
		color: $neutral-text;
		margin-bottom: 20rpx;
		position: relative;
		padding-left: 16rpx;
	}

	.setting-label::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 6rpx;
		height: 20rpx;
		border-radius: 3rpx;
	}

	.quality-options,
	.format-options {
		display: flex;
		gap: 20rpx;
	}

	.quality-option,
	.format-option {
		flex: 1;
		background: #F8F9FA;
		border: 2rpx solid $neutral-border;
		border-radius: $border-radius-md;
		padding: 24rpx 20rpx;
		text-align: center;
		font-size: 26rpx;
		transition: all 0.3s ease;
		font-weight: 500;
	}

	.quality-option.active,
	.format-option.active {
		background: $primary-color;
		color: #FFFFFF;
		border-color: $primary-color;
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}

	.modal-actions {
		display: flex;
		gap: 20rpx;
		margin-top: 40rpx;
	}

	.modal-btn {
		flex: 1;
		height: 80rpx;
		border: none;
		border-radius: $border-radius-md;
		font-size: 28rpx;
		font-weight: 600;
		transition: all 0.2s ease;
		letter-spacing: 1rpx;
	}

	.modal-btn.cancel {
		background: #FFFFFF;
		color: $neutral-text-secondary;
		border: 2rpx solid $neutral-border;
	}

	.modal-btn.cancel:active {
		background: rgba(66, 194, 255, 0.05);
	}

	.modal-btn.confirm {
		background: $primary-gradient;
		color: #FFFFFF;
		box-shadow: 0 4rpx 12rpx rgba(66, 194, 255, 0.2);
	}

	.modal-btn.confirm:active {
		box-shadow: 0 2rpx 8rpx rgba(66, 194, 255, 0.15);
	}

	.export-progress {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		backdrop-filter: blur(4rpx);
	}

	.progress-content {
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 40rpx;
		width: 80%;
		max-width: 500rpx;
		box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.15);
		border: 2rpx solid rgba(66, 194, 255, 0.1);
		position: relative;
		overflow: hidden;
	}



	.progress-text {
		display: block;
		font-size: 28rpx;
		color: $neutral-text;
		margin-bottom: 20rpx;
		text-align: center;
		font-weight: 500;
	}

	.progress-bar {
		height: 8rpx;
		background: #E5E7EB;
		border-radius: 4rpx;
		overflow: hidden;
		position: relative;
	}

	.progress-fill {
		height: 100%;
		background: $primary-gradient;
		transition: width 0.3s ease;
		border-radius: 4rpx;
		position: relative;
	}

	.progress-fill::after {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
		animation: shimmer 1.5s infinite;
	}

	@keyframes shimmer {
		0% {
			transform: translateX(-100%);
		}

		100% {
			transform: translateX(100%);
		}
	}
</style>