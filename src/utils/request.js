import { API_BASE, TOKEN_KEY, TENANT_KEY } from './config.js'

export function getToken() {
  return uni.getStorageSync(TOKEN_KEY) || ''
}

export function getTenant() {
  return uni.getStorageSync(TENANT_KEY) || null
}

export function setAuth(token, tenant) {
  uni.setStorageSync(TOKEN_KEY, token || '')
  if (tenant) uni.setStorageSync(TENANT_KEY, tenant)
}

export function clearAuth() {
  uni.removeStorageSync(TOKEN_KEY)
  uni.removeStorageSync(TENANT_KEY)
}

export function request(options = {}) {
  const token = getToken()
  const header = Object.assign(
    { 'Content-Type': 'application/json' },
    options.header || {}
  )
  if (token) {
    header.Authorization = 'Bearer ' + token
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url: (options.base || API_BASE) + (options.url || ''),
      method: options.method || 'GET',
      data: options.data || {},
      header,
      timeout: options.timeout || 30000,
      success(res) {
        const data = res.data || {}
        if (res.statusCode === 401) {
          clearAuth()
          uni.reLaunch({ url: '/pages/login/login' })
          reject(new Error(data.message || '请重新登录'))
          return
        }
        if (res.statusCode >= 400 || data.success === false) {
          reject(new Error(data.message || '请求失败'))
          return
        }
        resolve(data)
      },
      fail(err) {
        reject(new Error(err.errMsg || '网络异常'))
      },
    })
  })
}
