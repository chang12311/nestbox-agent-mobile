<script>
import { getToken } from './utils/request.js'

export default {
  onLaunch() {
    try {
      uni.hideTabBar({ animation: false })
    } catch (e) {
      // ignore
    }
    const token = getToken()
    const pages = getCurrentPages()
    const route = pages.length ? pages[pages.length - 1].route : ''
    if (!token && route !== 'pages/login/login') {
      uni.reLaunch({ url: '/pages/login/login' })
    }
  },
}
</script>

<style>
page {
  background: #f3f5f7;
  color: #122033;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue",
    "Microsoft YaHei", sans-serif;
}
</style>
