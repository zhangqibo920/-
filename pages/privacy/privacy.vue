<template>
	<view class="container">
		<view class="content">
			<view class="header">
				<text class="title">隐私政策</text>
				<text class="update-time">更新时间：2025年1月</text>
			</view>
			
			<view class="section">
				<text class="section-title">一、信息收集</text>
				<text class="section-content">
					我们重视您的隐私保护，在为您提供服务过程中，可能会收集以下信息：
					\n\n1. 设备信息：包括设备型号、操作系统版本、设备标识符等，用于优化应用性能和兼容性。
					\n\n2. 图片信息：您上传的图片仅用于尺寸裁剪处理，我们不会保存或分享您的图片内容。
					\n\n3. 使用记录：包括功能使用频率、错误日志等，用于改进产品质量和用户体验。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">二、信息使用</text>
				<text class="section-content">
					我们收集的信息仅用于以下目的：
					\n\n1. 提供核心功能：图片尺寸裁剪和格式转换服务。
					\n\n2. 改善用户体验：分析使用数据以优化应用性能和功能设计。
					\n\n3. 技术支持：在您遇到问题时提供及时有效的帮助。
					\n\n4. 安全保障：防止恶意使用和确保服务稳定性。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">三、信息保护</text>
				<text class="section-content">
					我们采取严格的安全措施保护您的信息：
					\n\n1. 数据加密：所有数据传输采用加密技术，确保信息安全。
					\n\n2. 本地处理：图片处理主要在本地设备完成，减少数据上传风险。
					\n\n3. 访问控制：严格限制员工访问用户信息的权限。
					\n\n4. 定期审计：定期进行安全审计，及时发现和修复潜在风险。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">四、信息共享</text>
				<text class="section-content">
					我们承诺：
					\n\n1. 不会将您的个人信息出售、出租或分享给第三方。
					\n\n2. 仅在法律要求或获得您明确同意的情况下，才会披露相关信息。
					\n\n3. 如业务需要与第三方合作，我们会要求第三方严格遵守隐私保护协议。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">五、您的权利</text>
				<text class="section-content">
					您拥有以下权利：
					\n\n1. 知情权：了解我们如何收集和使用您的信息。
					\n\n2. 选择权：选择是否提供某些信息，但可能影响部分功能使用。
					\n\n3. 删除权：要求删除您的个人信息。
					\n\n4. 投诉权：如对我们的隐私保护有异议，可向相关部门投诉。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">六、政策更新</text>
				<text class="section-content">
					我们可能会不定期更新本隐私政策，更新后的政策将在应用中公布。建议定期查看以了解最新的隐私保护措施。
				</text>
			</view>
			
			<view class="contact-info">
				<text class="contact-title">联系我们</text>
				<text class="contact-content">如果您对本隐私政策有任何疑问或建议，请通过设置页面的联系方式与我们联系。</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				
			}
		},
		methods: {
			
		}
	}
</script>

<style scoped lang="scss">
	@import '@/uni.scss';
	
	.container {
		min-height: 100vh;
		background: linear-gradient(135deg, $neutral-bg 0%, #F0F7FF 100%);
		padding: 40rpx;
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
	
	.content {
		position: relative;
		z-index: 1;
		background: linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 100%);
		border-radius: $border-radius-lg;
		padding: 60rpx 40rpx;
		box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.08);
		border: 2rpx solid rgba(66, 194, 255, 0.1);
	}
	
	.header {
		text-align: center;
		margin-bottom: 60rpx;
		padding-bottom: 40rpx;
		border-bottom: 2rpx solid $neutral-border;
	}
	
	.title {
		font-size: 48rpx;
		font-weight: 700;
		color: $neutral-text;
		display: block;
		margin-bottom: 16rpx;
	}
	
	.update-time {
		font-size: 26rpx;
		color: $neutral-text-secondary;
		font-weight: 500;
	}
	
	.section {
		margin-bottom: 50rpx;
	}
	
	.section-title {
		font-size: 32rpx;
		font-weight: 600;
		color: $neutral-text;
		display: block;
		margin-bottom: 20rpx;
		padding-left: 20rpx;
		border-left: 4rpx solid $primary-color;
	}
	
	.section-content {
		font-size: 28rpx;
		color: $neutral-text-secondary;
		line-height: 1.8;
		display: block;
		text-align: justify;
	}
	
	.contact-info {
		background: rgba(66, 194, 255, 0.05);
		border-radius: $border-radius-md;
		padding: 40rpx;
		margin-top: 40rpx;
		border-left: 4rpx solid $primary-color;
	}
	
	.contact-title {
		font-size: 32rpx;
		font-weight: 600;
		color: $primary-color;
		display: block;
		margin-bottom: 20rpx;
	}
	
	.contact-content {
		font-size: 28rpx;
		color: $neutral-text-secondary;
		line-height: 1.6;
		display: block;
	}
</style>
