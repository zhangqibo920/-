<template>
	<view class="container">
		<view class="content">
			<view class="header">
				<text class="title">用户协议</text>
				<text class="update-time">更新时间：2025年1月</text>
			</view>
			
			<view class="section">
				<text class="section-title">一、协议接受</text>
				<text class="section-content">
					欢迎使用寸图智裁应用！在您使用本应用前，请务必仔细阅读并充分理解本协议。您通过点击同意、访问或使用本应用，即表示您已阅读、理解并同意受本协议的约束。
					\n\n如果您不同意本协议的任何内容，请立即停止使用本应用。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">二、服务内容</text>
				<text class="section-content">
					寸图智裁提供以下服务：
					\n\n1. 图片尺寸裁剪：将图片裁剪为各种标准尺寸，包括证件照、应用图标等。
					\n\n2. 格式转换：支持 JPG、PNG、WEBP 等常见图片格式的相互转换。
					\n\n3. 批量处理：支持一次性生成多个尺寸的图片。
					\n\n4. 尺寸模板：提供常用尺寸模板，方便快速选择。
					\n\n5. 技术支持：提供使用帮助和技术支持服务。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">三、用户责任</text>
				<text class="section-content">
					您在使用本应用时，应遵守以下规定：
					\n\n1. 合法使用：不得利用本应用从事任何违法、违规或侵犯他人权益的活动。
					\n\n2. 内容合规：上传的图片内容必须合法合规，不得包含违法、暴力、色情等内容。
					\n\n3. 版权尊重：确保您有权处理上传的图片，不得侵犯他人版权或知识产权。
					\n\n4. 安全使用：妥善保管您的账号信息，不得将账号转让或分享给他人。
					\n\n5. 诚信使用：不得通过技术手段干扰应用正常运行或损害其他用户利益。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">四、知识产权</text>
				<text class="section-content">
					本应用及相关内容的知识产权归属：
					\n\n1. 应用所有权：寸图智裁应用及其所有相关内容的知识产权归开发者所有。
					\n\n2. 用户内容：您上传的图片内容仍归您所有，但我们有权为提供服务而处理这些图片。
					\n\n3. 限制使用：未经书面许可，您不得复制、修改、传播或商业使用本应用的任何部分。
					\n\n4. 品牌保护：寸图智裁及相关标识是我们的商标，未经许可不得使用。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">五、免责声明</text>
				<text class="section-content">
					在适用法律允许范围内，我们对以下情况不承担责任：
					\n\n1. 服务中断：因网络故障、设备维护等原因导致的服务中断或延迟。
					\n\n2. 数据丢失：因不可抗力或用户自身原因导致的数据丢失或损坏。
					\n\n3. 处理结果：图片处理效果可能因原图质量等因素存在差异。
					\n\n4. 第三方服务：使用第三方服务产生的任何问题。
					\n\n5. 间接损失：因使用本应用而产生的任何间接、附带或后果性损失。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">六、协议变更</text>
				<text class="section-content">
					我们保留随时修改本协议的权利：
					\n\n1. 变更通知：协议变更将在应用中公布，重要变更会通过适当方式通知。
					\n\n2. 继续使用：协议变更后，您继续使用本应用即表示接受变更后的协议。
					\n\n3. 定期查看：建议您定期查看协议内容，了解最新的使用条款。
				</text>
			</view>
			
			<view class="section">
				<text class="section-title">七、协议终止</text>
				<text class="section-content">
					协议终止的条件和后果：
					\n\n1. 主动终止：您可随时停止使用本应用来终止协议。
					\n\n2. 违约终止：如您违反协议条款，我们有权暂停或终止您的使用权限。
					\n\n3. 终止后果：协议终止后，您应停止使用本应用并删除相关副本。
				</text>
			</view>
			
			<view class="contact-info">
				<text class="contact-title">联系我们</text>
				<text class="contact-content">如您对本协议有任何疑问或建议，请通过设置页面的联系方式与我们联系。</text>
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
