<template>
  <view class="page">
    <view class="balance-card">
      <text class="label">可提现余额</text>
      <text class="amount">¥{{ yuan(wallet.wallet_balance_cents) }}</text>
      <text class="sub">冻结中 ¥{{ yuan(wallet.wallet_frozen_cents) }}（结算 {{ wallet.settle_days || 0 }} 天后可提）</text>
      <text class="sub">待审核提现 ¥{{ yuan(wallet.pending_withdraw_cents) }}</text>
    </view>

    <view class="form card">
      <text class="form-title">申请提现</text>
      <view class="field">
        <text class="field-label">提现金额（元）</text>
        <input
          v-model="form.amount"
          class="input"
          type="digit"
          placeholder="最低 1 元"
          placeholder-class="ph"
        />
      </view>
      <view class="field">
        <text class="field-label">收款账户</text>
        <textarea
          v-model="form.account_info"
          class="textarea"
          maxlength="255"
          placeholder="微信/支付宝/银行卡号 + 姓名"
          placeholder-class="ph"
        />
      </view>
      <view class="field">
        <text class="field-label">备注（选填）</text>
        <input
          v-model="form.remark"
          class="input"
          maxlength="100"
          placeholder="可选"
          placeholder-class="ph"
        />
      </view>
      <button class="submit" :loading="submitting" :disabled="submitting" @click="onSubmit">
        提交提现申请
      </button>
      <text class="tip">只能提可提现余额；冻结中资金需过结算周期。提交后平台审核打款，驳回自动退回。</text>
    </view>

    <view class="section-head">
      <text class="section-title">提现记录</text>
    </view>
    <view v-if="loading && !list.length" class="empty">加载中…</view>
    <view v-else-if="!list.length" class="empty">暂无提现记录</view>
    <view v-for="item in list" :key="item.id" class="row">
      <view class="row-main">
        <text class="row-title">¥{{ yuan(item.amount_cents) }}</text>
        <text class="row-meta">{{ item.created_at }}</text>
        <text class="row-meta">{{ item.account_info }}</text>
        <text v-if="item.admin_remark" class="row-meta">审核：{{ item.admin_remark }}</text>
      </view>
      <text class="status" :class="item.status">{{ statusText(item.status) }}</text>
    </view>
  </view>
</template>

<script>
import { getToken, request } from '../../utils/request.js'

export default {
  data() {
    return {
      loading: false,
      submitting: false,
      wallet: {
        wallet_balance_cents: 0,
        wallet_frozen_cents: 0,
        settle_days: 0,
        pending_withdraw_cents: 0,
        withdraw_account: '',
      },
      list: [],
      form: {
        amount: '',
        account_info: '',
        remark: '',
      },
    }
  },
  onShow() {
    if (!getToken()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.load()
  },
  methods: {
    yuan(cents) {
      return (Number(cents || 0) / 100).toFixed(2)
    },
    statusText(status) {
      return { pending: '审核中', paid: '已打款', rejected: '已驳回' }[status] || status
    },
    async load() {
      this.loading = true
      try {
        const data = await request({ url: '/wallet', method: 'GET' })
        this.wallet = Object.assign({}, this.wallet, data.wallet || {})
        this.list = data.withdrawals || []
        if (!this.form.account_info && this.wallet.withdraw_account) {
          this.form.account_info = this.wallet.withdraw_account
        }
      } catch (e) {
        uni.showToast({ title: e.message || '加载失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    async onSubmit() {
      const amount = Number(this.form.amount)
      if (!(amount >= 1)) {
        uni.showToast({ title: '最低提现 1 元', icon: 'none' })
        return
      }
      if (!String(this.form.account_info || '').trim()) {
        uni.showToast({ title: '请填写收款账户', icon: 'none' })
        return
      }
      this.submitting = true
      try {
        await request({
          url: '/wallet/withdraw',
          method: 'POST',
          data: {
            amount,
            account_info: String(this.form.account_info).trim(),
            remark: String(this.form.remark || '').trim(),
          },
        })
        uni.showToast({ title: '已提交', icon: 'success' })
        this.form.amount = ''
        this.form.remark = ''
        this.load()
      } catch (e) {
        uni.showToast({ title: e.message || '提交失败', icon: 'none' })
      } finally {
        this.submitting = false
      }
    },
  },
}
</script>

<style scoped>
.page {
  padding: 24rpx 24rpx 48rpx;
}
.balance-card {
  background: linear-gradient(145deg, #122033 0%, #1f6b4f 100%);
  border-radius: 28rpx;
  padding: 40rpx 36rpx;
  color: #fff;
}
.label {
  font-size: 26rpx;
  opacity: 0.85;
}
.amount {
  display: block;
  margin-top: 12rpx;
  font-size: 60rpx;
  font-weight: 700;
}
.sub {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  opacity: 0.8;
}
.card {
  margin-top: 24rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx;
  border: 1px solid #eef2f6;
}
.form-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  margin-bottom: 20rpx;
}
.field {
  margin-bottom: 22rpx;
}
.field-label {
  display: block;
  font-size: 24rpx;
  color: #8a94a6;
  margin-bottom: 10rpx;
}
.input,
.textarea {
  width: 100%;
  box-sizing: border-box;
  background: #f7f9fb;
  border-radius: 16rpx;
  padding: 22rpx 24rpx;
  font-size: 28rpx;
  color: #122033;
}
.textarea {
  min-height: 140rpx;
}
.ph {
  color: #b0b8c4;
}
.submit {
  margin-top: 8rpx;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 18rpx;
  background: #1f6b4f;
  color: #fff;
  font-size: 30rpx;
  font-weight: 600;
}
.submit::after {
  border: 0;
}
.tip {
  display: block;
  margin-top: 16rpx;
  font-size: 22rpx;
  color: #8a94a6;
  line-height: 1.5;
}
.section-head {
  margin: 36rpx 8rpx 16rpx;
}
.section-title {
  font-size: 30rpx;
  font-weight: 700;
}
.empty {
  padding: 48rpx 0;
  text-align: center;
  color: #8a94a6;
}
.row {
  display: flex;
  gap: 16rpx;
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
  font-size: 30rpx;
  font-weight: 700;
}
.row-meta {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #8a94a6;
  word-break: break-all;
}
.status {
  font-size: 24rpx;
  font-weight: 600;
  align-self: flex-start;
}
.status.pending {
  color: #b45309;
}
.status.paid {
  color: #1f6b4f;
}
.status.rejected {
  color: #94a3b8;
}
</style>
