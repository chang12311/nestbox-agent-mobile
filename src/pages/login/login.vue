<template>
  <view class="page">
    <view class="decor decor-a"></view>
    <view class="decor decor-b"></view>
    <view class="decor decor-c"></view>

    <view class="brand">
      <view class="logo">
        <text class="logo-mark">柜</text>
      </view>
      <text class="brand-text">管柜机，用租户端</text>
    </view>

    <view class="hero-art">
      <view class="crystal">
        <view class="crystal-inner">
          <text class="crystal-mark">柜</text>
        </view>
      </view>
    </view>

    <view class="form">
      <view class="field">
        <input
          v-model="form.username"
          class="input"
          placeholder="请输入账号"
          placeholder-class="ph"
        />
      </view>
      <view class="field">
        <input
          v-model="form.password"
          class="input"
          password
          placeholder="请输入密码"
          placeholder-class="ph"
        />
      </view>
      <view class="field captcha-field">
        <input
          v-model="form.captcha"
          class="input captcha-input"
          maxlength="6"
          placeholder="安全验证码"
          placeholder-class="ph"
        />
        <view class="captcha-side" @click="loadCaptcha">
          <image class="captcha-img" :src="captchaImage" mode="aspectFit" />
        </view>
      </view>

      <button class="btn" :loading="loading" :disabled="loading" @click="onLogin">
        账号密码登录
      </button>
      <text v-if="error" class="error">{{ error }}</text>
      <text class="tip">与网页后台 /agent 使用同一租户账号</text>
    </view>
  </view>
</template>

<script>
import { request, setAuth, getToken } from '../../utils/request.js'

export default {
  data() {
    return {
      form: {
        username: '',
        password: '',
        captcha: '',
        captcha_id: '',
      },
      captchaImage: '',
      loading: false,
      error: '',
    }
  },
  onShow() {
    if (getToken()) {
      uni.switchTab({ url: '/pages/devices/devices' })
      return
    }
    this.loadCaptcha()
  },
  methods: {
    async loadCaptcha() {
      try {
        const data = await request({ url: '/captcha', method: 'GET' })
        this.form.captcha_id = data.captcha_id || ''
        this.captchaImage = data.image || ''
        this.form.captcha = ''
      } catch (e) {
        this.error = e.message || '验证码加载失败'
      }
    },
    async onLogin() {
      this.error = ''
      if (!this.form.username.trim() || !this.form.password) {
        this.error = '请输入账号和密码'
        return
      }
      if (!this.form.captcha.trim()) {
        this.error = '请输入验证码'
        return
      }
      this.loading = true
      try {
        const data = await request({
          url: '/login',
          method: 'POST',
          data: {
            username: this.form.username.trim(),
            password: this.form.password,
            captcha: this.form.captcha.trim(),
            captcha_id: this.form.captcha_id,
          },
        })
        setAuth(data.token, data.tenant)
        uni.showToast({ title: '登录成功', icon: 'success' })
        setTimeout(() => {
          uni.switchTab({ url: '/pages/devices/devices' })
        }, 300)
      } catch (e) {
        this.error = e.message || '登录失败'
        this.loadCaptcha()
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 72rpx 48rpx 48rpx;
  background: #ffffff;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}
.decor {
  position: absolute;
  border-radius: 24rpx;
  background: linear-gradient(145deg, rgba(64, 158, 255, 0.16), rgba(64, 158, 255, 0.04));
  pointer-events: none;
}
.decor-a {
  width: 220rpx;
  height: 220rpx;
  right: -40rpx;
  top: 120rpx;
  transform: rotate(28deg);
}
.decor-b {
  width: 160rpx;
  height: 160rpx;
  left: -50rpx;
  top: 360rpx;
  transform: rotate(-18deg);
  background: linear-gradient(145deg, rgba(64, 158, 255, 0.12), rgba(64, 158, 255, 0.02));
}
.decor-c {
  width: 280rpx;
  height: 120rpx;
  right: 40rpx;
  bottom: 220rpx;
  transform: rotate(12deg);
  opacity: 0.7;
}
.brand {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.logo {
  width: 56rpx;
  height: 56rpx;
  border-radius: 14rpx;
  background: #2f80ff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 24rpx rgba(47, 128, 255, 0.28);
}
.logo-mark {
  color: #fff;
  font-size: 28rpx;
  font-weight: 700;
}
.brand-text {
  font-size: 28rpx;
  color: #334155;
  font-weight: 600;
}
.hero-art {
  position: relative;
  z-index: 1;
  height: 360rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 40rpx 0 20rpx;
}
.crystal {
  width: 260rpx;
  height: 260rpx;
  border-radius: 40rpx;
  background: linear-gradient(160deg, #eaf3ff 0%, #d7e9ff 45%, #c5dcff 100%);
  transform: rotate(12deg);
  box-shadow:
    20rpx 28rpx 60rpx rgba(47, 128, 255, 0.18),
    inset 0 0 0 2rpx rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}
.crystal-inner {
  width: 140rpx;
  height: 140rpx;
  border-radius: 28rpx;
  background: #2f80ff;
  transform: rotate(-12deg);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 16rpx 30rpx rgba(47, 128, 255, 0.35);
}
.crystal-mark {
  color: #fff;
  font-size: 64rpx;
  font-weight: 800;
}
.form {
  position: relative;
  z-index: 1;
  margin-top: 12rpx;
}
.field {
  margin-bottom: 24rpx;
}
.input {
  height: 96rpx;
  padding: 0 32rpx;
  border-radius: 999rpx;
  background: #f5f7fb;
  font-size: 30rpx;
  color: #122033;
}
.ph {
  color: #9aa3b2;
}
.captcha-field {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.captcha-input {
  flex: 1;
  min-width: 0;
}
.captcha-side {
  width: 200rpx;
  height: 96rpx;
  flex-shrink: 0;
  border-radius: 999rpx;
  background: #f5f7fb;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.captcha-img {
  width: 160rpx;
  height: 56rpx;
}
.btn {
  margin-top: 12rpx;
  height: 96rpx;
  line-height: 96rpx;
  border-radius: 999rpx;
  background: #2f80ff;
  color: #fff;
  font-size: 32rpx;
  font-weight: 700;
  box-shadow: 0 16rpx 36rpx rgba(47, 128, 255, 0.28);
}
.btn::after {
  border: 0;
}
.error {
  display: block;
  margin-top: 20rpx;
  text-align: center;
  color: #dc2626;
  font-size: 26rpx;
}
.tip {
  display: block;
  margin-top: 28rpx;
  text-align: center;
  font-size: 22rpx;
  color: #9aa3b2;
}
</style>
