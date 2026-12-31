<template>
  <view class="page">
    <view class="profile">
      <image class="avatar" src="/static/avatar-default.png" mode="aspectFill" />
      <view class="info">
        <text class="name">{{ tenant.name || '租户' }}</text>
        <text class="user">账号 {{ tenant.username || '-' }}</text>
      </view>
    </view>

    <view class="wallet-entry" @click="goWallet">
      <view>
        <text class="wallet-label">我的钱包</text>
        <text class="wallet-balance">可提现 ¥{{ yuan(stats.wallet_balance_cents) }}</text>
        <text class="wallet-frozen">冻结 ¥{{ yuan(stats.wallet_frozen_cents) }}</text>
      </view>
      <text class="wallet-go">提现 ›</text>
    </view>

    <view class="card">
      <view class="item">
        <text class="k">订单分成</text>
        <text class="v">{{ stats.share_percent || 0 }}%</text>
      </view>
      <view class="item">
        <text class="k">结算周期</text>
        <text class="v">{{ stats.settle_days || 0 }} 天</text>
      </view>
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
    <AppTabBar current="/pages/mine/mine" />
  </view>
</template>

<script>
import { clearAuth, getToken, request } from '../../utils/request.js'
import AppTabBar from '../../components/AppTabBar.vue'

export default {
  components: { AppTabBar },
  data() {
    return {
      loading: false,
      tenant: {},
      stats: {
        cabinet_count: 0,
        wallet_balance_cents: 0,
        wallet_frozen_cents: 0,
        settle_days: 0,
        share_percent: 0,
      },
    }
  },
  onShow() {
    uni.hideTabBar({ animation: false })
    if (!getToken()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadProfile()
  },
  methods: {
    yuan(cents) {
      return (Number(cents || 0) / 100).toFixed(2)
    },
    goWallet() {
      uni.navigateTo({ url: '/pages/wallet/wallet' })
    },
    async loadProfile() {
      try {
        const data = await request({ url: '/profile', method: 'GET' })
        this.tenant = data.tenant || {}
        this.stats = Object.assign(
          {
            cabinet_count: 0,
            wallet_balance_cents: 0,
            wallet_frozen_cents: 0,
            settle_days: 0,
            share_percent: 0,
          },
          data.stats || {}
        )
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
  padding: 24rpx 24rpx calc(140rpx + env(safe-area-inset-bottom));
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
  border-radius: 50%;
  background: #f3f5f7;
  flex-shrink: 0;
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
.wallet-entry {
  margin-top: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #1f6b4f, #2d8f6a);
  border-radius: 24rpx;
  padding: 32rpx 28rpx;
  color: #fff;
}
.wallet-label {
  display: block;
  font-size: 24rpx;
  opacity: 0.85;
}
.wallet-balance {
  display: block;
  margin-top: 8rpx;
  font-size: 36rpx;
  font-weight: 700;
}
.wallet-frozen {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  opacity: 0.85;
}
.wallet-go {
  font-size: 28rpx;
  font-weight: 600;
  opacity: 0.95;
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
