<template>
  <view class="page">
    <view class="hero">
      <text class="hero-label">可提现余额</text>
      <text class="hero-amount">¥{{ yuan(summary.wallet_balance_cents) }}</text>
      <text class="hero-sub">冻结中 ¥{{ yuan(summary.wallet_frozen_cents) }} · 分成 {{ summary.share_percent || 0 }}% · 结算 {{ summary.settle_days || 0 }} 天</text>
      <view class="hero-actions">
        <button class="hero-btn" @click="goWallet">去提现</button>
      </view>
    </view>

    <view class="stats">
      <view class="stat">
        <text class="num">¥{{ yuan(summary.today_income_cents) }}</text>
        <text class="label">今日收入</text>
      </view>
      <view class="stat">
        <text class="num">¥{{ yuan(summary.month_income_cents) }}</text>
        <text class="label">本月收入</text>
      </view>
      <view class="stat">
        <text class="num">¥{{ yuan(summary.total_income_cents) }}</text>
        <text class="label">累计收入</text>
      </view>
    </view>

    <view class="orders">
      <text class="orders-item">今日完成 {{ summary.completed_orders_today || 0 }} 单</text>
      <text class="orders-item">本月 {{ summary.completed_orders_month || 0 }} 单</text>
      <text class="orders-item">累计 {{ summary.completed_orders_total || 0 }} 单</text>
    </view>

    <view class="section-head">
      <text class="section-title">最近流水</text>
    </view>

    <view v-if="loading && !list.length" class="empty">加载中…</view>
    <view v-else-if="!list.length" class="empty">暂无分成流水</view>

    <view v-for="item in list" :key="item.id" class="row">
      <view class="row-main">
        <text class="row-title">{{ typeText(item) }}</text>
        <text class="row-meta">{{ item.created_at }}</text>
        <text v-if="item.order_no" class="row-meta">{{ item.order_no }}</text>
        <text v-if="settleHint(item)" class="row-meta settle">{{ settleHint(item) }}</text>
      </view>
      <text class="row-amount" :class="item.direction === 'in' ? 'in' : 'out'">
        {{ item.direction === 'in' ? '+' : '-' }}¥{{ yuan(item.amount_cents) }}
      </text>
    </view>
    <AppTabBar current="/pages/revenue/revenue" />
  </view>
</template>

<script>
import { getToken, request } from '../../utils/request.js'
import AppTabBar from '../../components/AppTabBar.vue'

export default {
  components: { AppTabBar },
  data() {
    return {
      loading: false,
      summary: {
        wallet_balance_cents: 0,
        wallet_frozen_cents: 0,
        settle_days: 0,
        share_percent: 0,
        today_income_cents: 0,
        month_income_cents: 0,
        total_income_cents: 0,
        completed_orders_today: 0,
        completed_orders_month: 0,
        completed_orders_total: 0,
      },
      list: [],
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
  onPullDownRefresh() {
    this.load().finally(() => uni.stopPullDownRefresh())
  },
  methods: {
    yuan(cents) {
      return (Number(cents || 0) / 100).toFixed(2)
    },
    typeText(item) {
      const map = {
        commission: '订单分成',
        commission_refund: '退款扣回',
        withdraw: '提现扣款',
        withdraw_refund: '提现退回',
      }
      return map[item.type] || item.remark || item.type || '流水'
    },
    settleHint(item) {
      if (item.type !== 'commission') return ''
      if (item.settle_status === 'frozen') {
        return item.available_at ? `冻结至 ${item.available_at}` : '冻结中'
      }
      if (item.settle_status === 'reversed') return '已因退款扣回'
      if (item.settle_status === 'available') return '已可提现'
      return ''
    },
    goWallet() {
      uni.navigateTo({ url: '/pages/wallet/wallet' })
    },
    async load() {
      this.loading = true
      try {
        const data = await request({ url: '/revenue', method: 'GET' })
        this.summary = Object.assign({}, this.summary, data.summary || {})
        this.list = data.list || []
      } catch (e) {
        uni.showToast({ title: e.message || '加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.page {
  padding: 24rpx 24rpx calc(140rpx + env(safe-area-inset-bottom));
}
.hero {
  background: linear-gradient(145deg, #1f6b4f 0%, #2d8f6a 55%, #3aa67a 100%);
  border-radius: 28rpx;
  padding: 40rpx 36rpx;
  color: #fff;
}
.hero-label {
  font-size: 26rpx;
  opacity: 0.85;
}
.hero-amount {
  display: block;
  margin-top: 12rpx;
  font-size: 64rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
}
.hero-sub {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  opacity: 0.8;
}
.hero-actions {
  margin-top: 28rpx;
}
.hero-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  padding: 0 36rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  font-size: 26rpx;
  font-weight: 600;
  border: 1px solid rgba(255, 255, 255, 0.35);
}
.hero-btn::after {
  border: 0;
}
.stats {
  margin-top: 24rpx;
  display: flex;
  gap: 16rpx;
}
.stat {
  flex: 1;
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx 16rpx;
  border: 1px solid #eef2f6;
  text-align: center;
}
.num {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #122033;
}
.label {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #8a94a6;
}
.orders {
  margin-top: 20rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}
.orders-item {
  background: #eef8f3;
  color: #1f6b4f;
  font-size: 22rpx;
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
}
.section-head {
  margin: 36rpx 8rpx 16rpx;
}
.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #122033;
}
.empty {
  padding: 64rpx 0;
  text-align: center;
  color: #8a94a6;
  font-size: 28rpx;
}
.row {
  display: flex;
  align-items: center;
  gap: 20rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 16rpx;
  border: 1px solid #eef2f6;
}
.row-main {
  flex: 1;
  min-width: 0;
}
.row-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #122033;
}
.row-meta {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #8a94a6;
}
.row-meta.settle {
  color: #b45309;
}
.row-amount {
  font-size: 30rpx;
  font-weight: 700;
}
.row-amount.in {
  color: #1f6b4f;
}
.row-amount.out {
  color: #b45309;
}
</style>
