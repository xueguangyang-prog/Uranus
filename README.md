# Uranus — 全球 LBS 线索情报平台

Uranus 是运行在 Cloudflare Workers + D1 上的全球地图线索发现与轻量 CRM 系统。所有搜索均由管理员手动发起，不存在后台自动采集任务。

## 生产环境
- GitHub： https://github.com/xueguangyang-prog/Uranus
- Worker： https://uranus.xueguang-yang.workers.dev
- D1：`uranus-db`
- 界面：简体中文、浅色主题、桌面右侧导航 / 移动端底部导航。

## 主要功能
- 管理员令牌登录与安全会话。
- Google Maps API Key 通过 AES-GCM 加密保存，浏览器不可读取已保存密钥。
- 创建全球 Text Search 任务，设置查询词、地区、国家代码、语言与结果上限。
- 每次点击仅执行一页 Google Places Text Search (New)，支持人工续跑和任务进度查看。
- 搜索结果只长期保存 Place ID；详情在管理员点击时向 Place Details (New) 实时查询并仅在当前页面展示。
- CRM 支持企业 / 消费者档案、状态管理、来源说明、联系方式、跟进记录与 CSV 导出。
- 消费者资料未取得明确同意或其他适用合法联系依据时，不允许新增联系方式；撤回或失效时清理联系方式并加入抑制名单。
- 每日 Places API 请求上限为 100 次，搜索与详情查询共用同一计数。

## Worker Secrets
在 Cloudflare Dashboard → Workers & Pages → uranus → Settings → Variables and Secrets 设置：
- `ADMIN_TOKEN`：管理员访问令牌。
- `CONFIG_ENCRYPTION_KEY`：base64 编码的 32 字节 AES-GCM 密钥。

不要将上述 Secret 提交到 GitHub。

## D1 绑定
- `DB`：`uranus-db`。
- `ADMIN_TOKEN`：Secret Text。
- `CONFIG_ENCRYPTION_KEY`：Secret Text。

## API
所有 `/api/*` 路由均要求 `Authorization: Bearer <ADMIN_TOKEN>`，除 `GET /api/health` 外。

| Method | Endpoint | 用途 |
|---|---|---|
| GET | `/api/health` | Worker / D1 健康检查 |
| GET | `/api/settings` | Google 密钥配置状态 |
| PUT | `/api/settings/google-maps-api-key` | 加密保存 Google 密钥 |
| DELETE | `/api/settings/google-maps-api-key` | 删除 Google 密钥 |
| GET | `/api/usage` | 今日请求数、Place ID 总量、密钥状态 |
| GET / POST | `/api/tasks` | 查询 / 创建搜索任务 |
| POST | `/api/tasks/{id}/run` | 手动执行一页搜索 |
| GET | `/api/tasks/{id}/results` | 读取任务 Place ID 结果 |
| GET | `/api/places/{placeId}/details` | 按需查询地点详情，不持久化 |
| GET | `/api/leads` | 查询 CRM 客户 |
| POST | `/api/leads` | 创建 CRM 客户 |
| GET / PATCH | `/api/leads/{id}` | 查看 / 更新客户 |
| POST | `/api/leads/{id}/contacts` | 添加联系方式 |
| POST | `/api/leads/{id}/activities` | 添加跟进记录 |
| GET | `/api/leads/export` | 导出 CSV |

## 搜索执行与成本保护
- Text Search (New) 字段掩码仅请求 `places.id,nextPageToken`。
- Place ID 可以长期存储；其他 Google Places 内容不作为永久 CRM 数据保存。
- 每次搜索请求最多 20 个结果；每个任务最多 60 个结果。
- 分页令牌仅短期保存，管理员必须逐页点击继续。
- 每日 100 次是 Uranus 应用级安全阈值，不代表 Google Cloud 项目本身的硬性配额。仍需在 Google Cloud Console 配置 API quota 与预算提醒。
- Places API 的计费、SKU 和 Billing 资格以 Google 官方定价为准；不要将 API Key 视为零成本授权。

## 数据合规
- 详情查询采用按需调用；名称、地址、网站、类别等只在当前页面显示，不写入 D1。
- CRM 中的名称、城市、网站、来源说明由管理员独立录入。可选关联 Place ID 仅作为索引，不代表将 Google 商家内容复制进 CRM。
- 消费者联系方式必须具有明确同意或其他适用合法依据。状态被改为未知、待确认或拒绝时，系统会清理已有联系方式并将其哈希加入抑制名单。
- 对 Google Maps 内容的展示、归属标识和使用方式，应遵守 Google Maps Platform 服务条款及归属要求。

## 手动 API 示例

创建搜索任务：
```bash
curl -X POST "https://uranus.xueguang-yang.workers.dev/api/tasks" \
  -H "Authorization: Bearer $URANUS_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"textQuery":"BMW wheel shops","regionLabel":"Taipei, Taiwan","regionCode":"TW","languageCode":"en","resultLimit":60}'
```

手动执行一页：
```bash
curl -X POST "https://uranus.xueguang-yang.workers.dev/api/tasks/TASK_ID/run" \
  -H "Authorization: Bearer $URANUS_ADMIN_TOKEN"
```

