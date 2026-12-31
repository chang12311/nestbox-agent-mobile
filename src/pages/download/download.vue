<template>
  <view class="page">
    <view class="hero">
      <text class="hero-title">{{ info.title || '租户柜机' }}</text>
      <text class="hero-sub">{{ info.remark || '下载官方安卓 / 苹果安装包' }}</text>
    </view>

    <view class="card">
      <view class="row">
        <view>
          <text class="name">安卓 Android</text>
          <text class="meta" v-if="info.android && info.android.ready">
            版本 {{ info.android.version || '-' }} · {{ sizeText(info.android.size) }}
          </text>
          <text class="meta" v-else>安装包尚未上传</text>
        </view>
      </view>
      <button
        class="btn android"
        :disabled="!(info.android && info.android.ready)"
        @click="openDownload(info.android)"
      >
        {{ info.android && info.android.ready ? '下载安卓安装包' : '暂未开放' }}
      </button>
    </view>

    <view class="card">
      <view class="row">
        <view>
          <text class="name">苹果 iOS</text>
          <text class="meta" v-if="info.ios && info.ios.ready">
            版本 {{ info.ios.version || '-' }} · {{ sizeText(info.ios.size) }}
          </text>
          <text class="meta" v-else>安装包尚未上传</text>
        </view>
      </view>
      <button
        class="btn ios"
        :disabled="!(info.ios && info.ios.ready)"
        @click="openDownload(info.ios)"
      >
        {{ info.ios && info.ios.ready ? '下载苹果安装包' : '暂未开放' }}
      </button>
    </view>

    <view v-if="info.site_url" class="site" @click="openSite">
      <text class="site-label">官网下载页</text>
      <text class="site-url">{{ info.site_url }}</text>
    </view>

    <text class="tip">建议用系统浏览器打开下载链接。安卓需允许未知来源；苹果按签名方式安装。</text>
    <AppTabBar current="/pages/download/download" />
  </view>
</template>

<script>
import { getToken, request } from '../../utils/request.js'
import AppTabBar from '../../components/AppTabBar.vue'

export default {
  components: { AppTabBar },
  data() {
    return {
      info: {
        title: '租户柜机',
        remark: '',
        site_url: '',
        android: { ready: false },
        ios: { ready: false },
      },
    }
  },
  onShow() {
    uni.hideTabBar({ animation: false })
    if (!getToken()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.load()
  },
  methods: {
    sizeText(bytes) {
      const n = Number(bytes || 0)
      if (n < 1) return '-'
      return (n / 1048576).toFixed(2) + ' MB'
    },
    async load() {
      try {
        const data = await request({ url: '/downloads', method: 'GET' })
        this.info = Object.assign({}, this.info, data.data || {})
      } catch (e) {
        uni.showToast({ title: e.message || '加载失败', icon: 'none' })
      }
    },
    openDownload(pkg) {
      const url = pkg && pkg.download_url
      if (!url) {
        uni.showToast({ title: '安装包尚未上传', icon: 'none' })
        return
      }
      // #ifdef APP-PLUS
      plus.runtime.openURL(url)
      // #endif
      // #ifndef APP-PLUS
      uni.setClipboardData({
        data: url,
        success: () => uni.showToast({ title: '下载链接已复制', icon: 'none' }),
      })
      // #endif
    },
    openSite() {
      const url = this.info.site_url
      if (!url) return
      // #ifdef APP-PLUS
      plus.runtime.openURL(url)
      // #endif
      // #ifndef APP-PLUS
      uni.setClipboardData({
        data: url,
        success: () => uni.showToast({ title: '官网链接已复制', icon: 'none' }),
      })
      // #endif
    },
  },
}
</script>

<style scoped>
.page {
  padding: 24rpx 24rpx calc(140rpx + env(safe-area-inset-bottom));
}
.hero {
  background: linear-gradient(145deg, #1f6b4f 0%, #2d8f6a 100%);
  border-radius: 28rpx;
  padding: 36rpx 32rpx;
  color: #fff;
  margin-bottom: 24rpx;
}
.hero-title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
}
.hero-sub {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  opacity: 0.88;
  line-height: 1.5;
}
.card {
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  border: 1px solid #eef2f6;
}
.name {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #122033;
}
.meta {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #8a94a6;
}
.btn {
  margin-top: 24rpx;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 999rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: #fff;
}
.btn::after {
  border: 0;
}
.btn.android {
  background: #1f6b4f;
}
.btn.ios {
  background: #122033;
}
.btn[disabled] {
  background: #e2e8f0 !important;
  color: #94a3b8 !important;
}
.site {
  margin-top: 8rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 24rpx 28rpx;
  border: 1px solid #eef2f6;
}
.site-label {
  display: block;
  font-size: 24rpx;
  color: #8a94a6;
}
.site-url {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: #1f6b4f;
  word-break: break-all;
}
.tip {
  display: block;
  margin-top: 24rpx;
  padding: 0 8rpx;
  font-size: 22rpx;
  color: #94a3b8;
  line-height: 1.6;
}
</style>
