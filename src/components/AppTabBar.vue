<template>
  <view class="tabbar-wrap">
    <view class="tabbar">
      <view
        v-for="item in tabs"
        :key="item.path"
        class="tab"
        @click="go(item)"
      >
        <image
          class="icon"
          :src="current === item.path ? item.activeIcon : item.icon"
          mode="aspectFit"
        />
        <text class="label" :class="{ on: current === item.path }">{{ item.text }}</text>
      </view>
    </view>
    <view class="safe" />
  </view>
</template>

<script>
const TABS = [
  {
    path: '/pages/revenue/revenue',
    text: '营业额',
    icon: '/static/tab-revenue.png',
    activeIcon: '/static/tab-revenue-active.png',
  },
  {
    path: '/pages/devices/devices',
    text: '设备',
    icon: '/static/tab-device.png',
    activeIcon: '/static/tab-device-active.png',
  },
  {
    path: '/pages/download/download',
    text: '下载',
    icon: '/static/tab-download.png',
    activeIcon: '/static/tab-download-active.png',
  },
  {
    path: '/pages/mine/mine',
    text: '我的',
    icon: '/static/tab-mine.png',
    activeIcon: '/static/tab-mine-active.png',
  },
]

export default {
  name: 'AppTabBar',
  props: {
    current: {
      type: String,
      required: true,
    },
  },
  data() {
    return { tabs: TABS }
  },
  mounted() {
    try {
      uni.hideTabBar({ animation: false })
    } catch (e) {
      // ignore
    }
  },
  methods: {
    go(item) {
      if (item.path === this.current) return
      uni.switchTab({ url: item.path })
    },
  },
}
</script>

<style scoped>
.tabbar-wrap {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  background: #ffffff;
  border-top: 1px solid #e8edf3;
}
.tabbar {
  height: 108rpx;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 6rpx 8rpx 4rpx;
  box-sizing: border-box;
}
.tab {
  flex: 1;
  height: 100%;
  min-height: 96rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
}
.icon {
  width: 60rpx;
  height: 60rpx;
}
.label {
  font-size: 24rpx;
  line-height: 1.15;
  color: #8a94a6;
  font-weight: 500;
}
.label.on {
  color: #1f6b4f;
  font-weight: 700;
}
.safe {
  height: constant(safe-area-inset-bottom);
  height: env(safe-area-inset-bottom);
  max-height: 16px;
  background: #ffffff;
}
</style>
