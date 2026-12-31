<template>
  <view class="page">
    <view class="stats">
      <view class="stat">
        <text class="num">{{ stats.total }}</text>
        <text class="label">设备</text>
      </view>
      <view class="stat">
        <text class="num online">{{ stats.online }}</text>
        <text class="label">在线</text>
      </view>
      <view class="stat">
        <text class="num">{{ stats.free }}</text>
        <text class="label">空闲格</text>
      </view>
      <view class="stat">
        <text class="num">{{ stats.occupied }}</text>
        <text class="label">占用格</text>
      </view>
    </view>

    <view v-if="loading && !list.length" class="empty">加载中…</view>
    <view v-else-if="!list.length" class="empty">暂无绑定设备</view>

    <view v-for="item in list" :key="item.id" class="card">
      <view class="row">
        <text class="name">{{ item.name || item.cabinet_id }}</text>
        <text class="badge" :class="item.online ? 'on' : 'off'">
          {{ item.online ? '在线' : '离线' }}
        </text>
      </view>
      <text class="meta">编号 {{ item.cabinet_id }}</text>
      <text v-if="item.location" class="meta">位置 {{ item.location }}</text>
      <view class="tags">
        <text class="tag">{{ item.vendor_label || item.vendor || '未知厂商' }}</text>
      </view>
      <view class="nums">
        <view>
          <text class="b">{{ item.box_total }}</text>
          <text class="s">总格口</text>
        </view>
        <view>
          <text class="b">{{ item.free_count }}</text>
          <text class="s">空闲</text>
        </view>
        <view>
          <text class="b">{{ item.occupied_count }}</text>
          <text class="s">占用</text>
        </view>
      </view>
    </view>
    <AppTabBar current="/pages/devices/devices" />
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
      list: [],
      stats: { total: 0, online: 0, free: 0, occupied: 0 },
    }
  },
  onShow() {
    uni.hideTabBar({ animation: false })
    if (!getToken()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.fetchList()
  },
  onPullDownRefresh() {
    this.fetchList().finally(() => uni.stopPullDownRefresh())
  },
  methods: {
    async fetchList() {
      this.loading = true
      try {
        const data = await request({ url: '/cabinets', method: 'GET' })
        this.list = data.list || []
        this.stats = Object.assign(
          { total: 0, online: 0, free: 0, occupied: 0 },
          data.stats || {}
        )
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
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
  margin-bottom: 24rpx;
}
.stat {
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx 8rpx;
  text-align: center;
  border: 1px solid #eef2f6;
}
.num {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #122033;
}
.num.online {
  color: #1f6b4f;
}
.label {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #8a94a6;
}
.card {
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  border: 1px solid #eef2f6;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}
.name {
  flex: 1;
  font-size: 32rpx;
  font-weight: 700;
}
.badge {
  font-size: 22rpx;
  font-weight: 600;
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
}
.badge.on {
  background: #ecfdf5;
  color: #047857;
}
.badge.off {
  background: #fff7ed;
  color: #c2410c;
}
.meta {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #8a94a6;
}
.tags {
  margin-top: 16rpx;
}
.tag {
  display: inline-block;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 22rpx;
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
}
.nums {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin-top: 20rpx;
  background: #f8fafc;
  border-radius: 18rpx;
  padding: 18rpx 8rpx;
  text-align: center;
}
.b {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
}
.s {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #8a94a6;
}
.empty {
  margin-top: 80rpx;
  text-align: center;
  color: #8a94a6;
  font-size: 28rpx;
}
</style>
