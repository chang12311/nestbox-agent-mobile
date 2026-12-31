# 租户手机端（agent-mobile）

与 `/agent` 网页后台**同一套租户账号**，方便手机上查看已绑定柜机。

- 登录页（账号 + 密码 + 安全验证）
- 底部两个 Tab：**设备** / **我的**
- 可打包成 **Android APK** 和 **iOS IPA**（uni-app）

## 接口

后端：`https://你的域名/api/agent`

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/captcha` | 获取验证码 |
| POST | `/login` | 登录，返回 token |
| GET | `/cabinets` | 设备列表（需 Bearer token） |
| GET | `/profile` | 我的信息 |
| POST | `/logout` | 退出 |

默认 API 写在 `utils/config.js`：

```js
export const API_BASE = 'https://opvo.duoduoshouhou.cn/api/agent'
```

换域名时改这一处即可。

## GitHub Actions 打未签名 IPA（给全能签重签）

1. 推送到 GitHub 后，打开 Actions → **Build iOS IPA for resign**
2. 下载产物 `租户柜机_iOS_unsigned_v1.0.0.ipa`
3. 用全能签导入并重签后发给别人安装

也可本机：`gh workflow run "Build iOS IPA for resign"`，完成后再 `gh run download`。

## 用 HBuilderX 打包（可选）

1. 安装 [HBuilderX](https://www.dcloud.io/hbuilderx.html)
2. 菜单：**文件 → 导入 → 从本地目录导入**，选本目录 `agent-mobile`
3. 真机运行调试：运行 → 运行到手机或模拟器
4. 云打包：
   - **发行 → 原生 App-云打包**
   - Android：勾选打包 APK（可先用公共测试证书）
   - iOS：需要苹果开发者账号 + 证书/描述文件，打出 IPA

说明：苹果没有「apk」，安装包是 **IPA**；安卓才是 APK。

## 用 CLI 本地构建（可选）

```bash
cd agent-mobile
npm install
npm run dev:h5          # 浏览器预览
npm run build:app       # 产出 app 资源后，再用 HBuilderX/离线 SDK 打包
```

## 账号

总后台「租户管理」里创建的账号，网页 `/agent` 和本 App 通用。
