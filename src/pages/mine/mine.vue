<template>
  <view class="page">
    <view class="profile">
      <view class="avatar">{{ avatarText }}</view>
      <view class="info">
        <text class="name">{{ tenant.name || '租户' }}</text>
        <text class="user">账号 {{ tenant.username || '-' }}</text>
      </view>
    </view>

    <view class="card">
      <view class="item">
        <text class="k">联系人</text>
        <text class="v">{{ tenant.contact || '未填写' }}</text>
      </view>
      <view class="item">
        <text class="k">绑定设备</text>
        <text class="v">{{ stats.cabinet_count }} 台</text>
      </view>
      <view class="item">
        <text class="k">最近登录</text>
        <text class="v">{{ tenant.last_login_at || '-' }}</text>
      </view>
      <view class="item last">
        <text class="k">备注</text>
        <text class="v">{{ tenant.remark || '无' }}</text>
      </view>
    </view>

    <button class="logout" :loading="loading" @click="onLogout">退出登录</button>
  </view>
</template>

<script>
import { clearAuth, getToken, request } from '../../utils/request.js'

export default {
  data() {
    return {
      loading: false,
      tenant: {},
      stats: { cabinet_count: 0 },
    }
  },
  computed: {
    avatarText() {
      const name = this.tenant.name || this.tenant.username || '租'
      return String(name).slice(0, 1)
    },
  },
  onShow() {
    if (!getToken()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadProfile()
  },
  methods: {
    async loadProfile() {
      try {
        const data = await request({ url: '/profile', method: 'GET' })
        this.tenant = data.tenant || {}
        this.stats = data.stats || { cabinet_count: 0 }
      } catch (e) {
        uni.showToast({ title: e.message || '加载失败', icon: 'none' })
      }
    },
    onLogout() {
      uni.showModal({
        title: '退出登录',
        content: '确定退出当前租户账号？',
        success: async (res) => {
          if (!res.confirm) return
          this.loading = true
          try {
            await request({ url: '/logout', method: 'POST' })
          } catch (e) {
            // 本地也清掉
          } finally {
            clearAuth()
            this.loading = false
            uni.reLaunch({ url: '/pages/login/login' })
          }
        },
      })
    },
  },
}
</script>

<style scoped>
.page {
  padding: 24rpx;
}
.profile {
  display: flex;
  align-items: center;
  gap: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 36rpx 28rpx;
  border: 1px solid #eef2f6;
}
.avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 28rpx;
  background: #1f6b4f;
  color: #fff;
  font-size: 40rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.info {
  flex: 1;
}
.name {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
}
.user {
  display: block;
  margin-top: 8rpx;
  font-size: 26rpx;
  color: #8a94a6;
}
.card {
  margin-top: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 8rpx 28rpx;
  border: 1px solid #eef2f6;
}
.item {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  padding: 28rpx 0;
  border-bottom: 1px solid #f1f5f9;
}
.item.last {
  border-bottom: 0;
}
.k {
  font-size: 28rpx;
  color: #8a94a6;
}
.v {
  flex: 1;
  text-align: right;
  font-size: 28rpx;
  color: #122033;
}
.logout {
  margin-top: 48rpx;
  height: 92rpx;
  line-height: 92rpx;
  border-radius: 20rpx;
  background: #fff;
  color: #b91c1c;
  font-size: 30rpx;
  font-weight: 600;
  border: 1px solid #fecaca;
}
.logout::after {
  border: 0;
}
</style>
