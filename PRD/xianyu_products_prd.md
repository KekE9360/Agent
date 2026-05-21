# 闲鱼商品管理 PRD 文档

## 1. 概述

- **菜单路径**: 应用管理 / 闲鱼 / 商品管理
- **路由**: `/apps/xianyu/products`
- **功能描述**: 管理闲鱼平台商品信息，包括商品创建、同步、上架、下架等操作

---

## 2. 业务流程

### 2.1 完整业务流程

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           商品管理业务流程                                    │
└─────────────────────────────────────────────────────────────────────────────┘

  1. 创建商品          2. 同步创建            3. 上架/编辑           4. 下架
  ┌──────────┐       ┌──────────┐         ┌──────────┐          ┌──────────┐
  │  在系统  │ ──▶   │  点击同  │   ──▶   │  上架/  │   ──▶   │  点击   │
  │  创建商品 │       │  步创建  │         │  编辑   │          │  下架   │
  └──────────┘       └──────────┘         └──────────┘          └──────────┘
       │                    │                   │                     │
       ▼                    ▼                   ▼                     ▼
  ┌──────────┐       ┌──────────┐         ┌──────────┐          ┌──────────┐
  │ 本地记录  │       │ 调用第三 │         │ 调用第三 │          │ 关闭同步 │
  │ 待同步   │       │ 方创建API│         │ 方发布API│          │ 状态    │
  └──────────┘       └──────────┘         └──────────┘          └──────────┘
                                                                  │
                                                                  ▼
                                                          ┌──────────────┐
                                                          │ 需重新同步    │
                                                          │ 才能再次上架  │
                                                          └──────────────┘
```

### 2.2 业务流程说明

| 步骤 | 操作 | 说明 |
|------|------|------|
| 1 | 创建商品 | 用户在系统中创建商品，仅保存本地记录，状态为"待同步" |
| 2 | 同步创建 | 点击同步按钮，调用第三方平台API创建商品，支持批量操作 |
| 3 | 上架/编辑 | 上架或编辑商品时，直接调用第三方平台API |
| 4 | 下架 | 点击下架，商品从第三方平台下架，同步状态自动关闭 |
| 5 | 重新上架 | 下架后需再次点击同步，才能重新上架 |

### 2.3 商品状态说明

| 状态 | 说明 | 可操作 |
|------|------|--------|
| 待同步 | 本地创建，未同步到第三方 | 同步创建 |
| 已同步 | 已调用第三方API创建 | 上架、下架、编辑 |
| 已上架 | 商品已在第三方平台上架 | 下架、编辑 |
| 已下架 | 商品已从第三方平台下架 | 同步（重新创建后上架） |
| 同步失败 | 同步操作失败 | 重新同步 |

---

## 3. 功能详情

### 3.1 功能一：创建商品

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 商品类目 | 下拉选择 | 是 | channel_cat_id，商品所属类目 |
| 商品属性 | 属性列表 | 是 | channel_pv，如交易形式、面值等 |
| 商品标题 | string | 是 | title，商品标题 |
| 商品描述 | string | 是 | content，商品详情描述 |
| 商品图片 | string[] | 是 | images，商品图片URL列表 |
| 商品价格 | int | 是 | price，价格（单位：分） |
| 原价 | int | 否 | original_price，原价（单位：分） |
| 快递费 | int | 否 | express_fee，快递费用（单位：分） |
| 库存 | int | 是 | stock，库存数量 |
| 外部ID | string | 否 | outer_id，商家自定义商品编码 |
| 新旧程度 | 下拉选择 | 是 | stuff_status，100=全新 |
| 端口选择 | 下拉选择 | 是 | 选择要发布到的第三方端口 |
| 账号选择 | 下拉选择 | 是 | 选择使用的闲鱼账号 |

#### 商品属性说明 (channel_pv)

| 属性名 | 说明 |
|--------|------|
| 交易形式 | 如：代下单 |
| 面值 | 如：100元 |

#### SKU规格 (sku_items)

| 字段 | 类型 | 说明 |
|------|------|------|
| sku_text | string | 规格描述，如：颜色:白色;容量:128G |
| price | int | SKU价格（单位：分） |
| stock | int | SKU库存 |
| outer_id | string | SKU外部编码 |

#### 特殊类目数据 (report_data)

| 类目 | 说明 |
|------|------|
| yx_3c | 3C数码类（手机、电脑等），包含品牌、型号、质检报告等 |
| book | 图书类，包含ISBN、作者、出版社等 |
| food | 食品类，包含包装、规格、品牌、保质期等 |
| used_car | 二手车类，包含检测报告URL |
| beauty_makeup | 美妆类，包含品牌、规格、等级等 |
| game | 游戏类，包含平台、游戏名称等 |
| curio | 珠宝文玩类，包含材质、尺寸、鉴定机构等 |
| jewelry | 首饰类，包含形状、颜色、重量、鉴定等 |
| valuable | 贵重物品类，包含鉴定机构、鉴定描述等 |

- 创建商品后，状态默认为"待同步"
- 支持批量创建商品（先创建多条本地记录）
- 价格单位为分（如：550000 = 5500元）

### 3.2 功能二：同步创建

- 选择待同步的商品（支持多选批量操作）
- 点击"同步创建"按钮
- 系统调用第三方平台API创建商品
- 成功后将状态更新为"已同步"
- 失败则状态更新为"同步失败"，显示错误原因

### 3.3 功能三：上架

- 仅"已同步"状态的商品可上架
- 点击"上架"按钮，直接调用第三方平台上架API
- 上架成功后状态更新为"已上架"

### 3.4 功能四：下架

- 仅"已上架"状态的商品可下架
- 点击"下架"按钮，直接调用第三方平台下架API
- 下架成功后自动关闭同步状态，状态更新为"已下架"
- 下架后需重新同步才能再次上架

### 3.5 功能五：编辑

- 无论"已同步"还是"已上架"状态都可编辑
- 点击"编辑"按钮，修改商品信息
- 直接调用第三方平台API更新商品

### 3.6 功能六：筛选

| 筛选条件 | 类型 | 说明 |
|----------|------|------|
| 端口 | 下拉选择 | 按第三方端口筛选 |
| 账号 | 下拉选择 | 按闲鱼账号筛选 |
| 状态 | 下拉选择 | 全部 / 待同步 / 已同步 / 已上架 / 已下架 / 同步失败 |
| 关键词 | 文本输入 | 支持按商品标题搜索 |

---

## 4. 列表字段

| 列名 | 数据来源 | 说明 |
|------|----------|------|
| 商品标题 | title | 商品标题 |
| 商品图片 | images | 商品图片（缩略图） |
| 价格 | price | 商品价格 |
| 库存 | stock | 库存数量 |
| 端口 | port_id | 所属端口 |
| 账号 | account_id | 使用的闲鱼账号 |
| 第三方商品ID | external_id | 第三方平台商品ID |
| 状态 | status | 待同步/已同步/已上架/已下架/同步失败 |
| 创建时间 | created_at | 系统创建时间 |
| 上架时间 | published_at | 实际上架时间 |
| 操作 | - | 同步/上架/下架/编辑/删除 |

### 操作列详情

| 操作 | 适用状态 | 功能说明 |
|------|----------|----------|
| 同步创建 | 待同步/同步失败 | 调用第三方API创建商品 |
| 上架 | 已同步 | 调用第三方API上架商品 |
| 下架 | 已上架 | 调用第三方API下架商品 |
| 编辑 | 已同步/已上架 | 修改商品信息并同步到第三方 |
| 删除 | 所有状态 | 删除本地商品记录 |

---

## 5. 数据模型

### 5.1 商品表 (XianyuProduct)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| tenant_id | UUID | 租户ID |
| port_id | UUID | 第三方端口ID |
| account_id | UUID | 闲鱼账号ID |
| external_id | string | 第三方平台商品ID |
| item_biz_type | int | 业务类型 |
| sp_biz_type | int | 特殊业务类型 |
| channel_cat_id | string | 类目ID |
| channel_pv | JSON | 商品属性列表 |
| title | string | 商品标题 |
| description | string | 商品描述（content） |
| images | string[] | 商品图片URL列表 |
| price | int | 价格（单位：分） |
| original_price | int | 原价（单位：分） |
| express_fee | int | 快递费（单位：分） |
| stock | int | 库存数量 |
| outer_id | string | 外部商品编码 |
| stuff_status | int | 新旧程度（100=全新） |
| province | int | 省份编码 |
| city | int | 城市编码 |
| district | int | 区县编码 |
| service_support | string | 服务支持 |
| sku_items | JSON | SKU规格列表 |
| report_data | JSON | 特殊类目数据（3C数码、图书、食品等） |
| status | enum | pending / synced / published / unpublished / failed |
| external_url | string | 第三方平台商品链接 |
| sync_error | string | 同步错误信息 |
| last_synced_at | datetime | 最后同步时间 |
| published_at | datetime | 上架时间 |
| created_at | datetime | 创建时间 |
| updated_at | datetime | 更新时间 |

### 5.2 商品类目表 (XianyuCategory)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| channel_cat_id | string | 第三方类目ID |
| name | string | 类目名称 |
| parent_id | UUID | 父类目ID |
| level | int | 类目层级 |
| biz_type | int | 适用业务类型 |
| created_at | datetime | 创建时间 |

---

## 6. API接口

### 6.1 批量创建商品

```
POST /api/xianyu/products/sync-create

Request:
{
  "port_id": "uuid",
  "account_id": "uuid",
  "products": [
    {
      "item_biz_type": 2,
      "sp_biz_type": 1,
      "channel_cat_id": "e11455b218c06e7ae10cfa39bf43dc0f",
      "channel_pv": [
        {
          "property_id": "b5e5462c028aba7f1921b9e373cead75",
          "property_name": "交易形式",
          "value_id": "8a3445658e0bc44687b43d68bdc44732",
          "value_name": "代下单"
        },
        {
          "property_id": "96ad8793a2fdb81bb108d382c4e6ea42",
          "property_name": "面值",
          "value_id": "38ed5f6522cd7ab6",
          "value_name": "100元"
        }
      ],
      "price": 550000,
      "original_price": 700000,
      "express_fee": 10,
      "stock": 10,
      "outer_id": "2021110112345",
      "stuff_status": 100,
      "publish_shop": [
        {
          "images": [
            "https://xxx.com/xxx1.jpg",
            "https://xxx.com/xxx2.jpg"
          ],
          "user_name": "闲鱼会员名",
          "province": 130000,
          "city": 130100,
          "district": 130101,
          "title": "商品标题",
          "content": "商品描述。",
          "service_support": "SDR"
        }
      ],
      "sku_items": [
        {
          "price": 500000,
          "stock": 10,
          "outer_id": "",
          "sku_text": "颜色:白色;容量:128G"
        }
      ],
      "report_data": {
        "yx_3c": {
          "class_id": 10,
          "subclass_id": 1001,
          "brand_id": 10000,
          "brand_name": "苹果",
          "model_id": 10011,
          "model_name": "iPhone 14 Pro"
        }
      }
    }
  ]
}

Response:
{
  "code": 0,
  "msg": "OK",
  "data": {
    "success_count": 10,
    "failed_count": 0,
    "results": [
      {
        "local_id": "uuid",
        "external_id": "123456",
        "success": true
      }
    ]
  }
}
```

#### Request 字段说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| item_biz_type | int | 是 | 业务类型 |
| sp_biz_type | int | 是 | 特殊业务类型 |
| channel_cat_id | string | 是 | 类目ID |
| channel_pv | array | 是 | 商品属性列表 |
| price | int | 是 | 价格（单位：分） |
| original_price | int | 否 | 原价（单位：分） |
| express_fee | int | 否 | 快递费（单位：分） |
| stock | int | 是 | 库存 |
| outer_id | string | 否 | 外部商品编码 |
| stuff_status | int | 是 | 新旧程度（100=全新） |
| publish_shop | array | 是 | 发布店铺信息 |
| sku_items | array | 否 | SKU规格列表 |
| report_data | object | 否 | 特殊类目数据 |

### 6.2 上架商品

```
POST /api/xianyu/products/:id/publish

Request:
{
  "port_id": "uuid",
  "account_id": "uuid"
}

Response:
{
  "code": 0,
  "msg": "OK",
  "data": {
    "external_id": "123456",
    "external_url": "https://xianyu.com/item/123456"
  }
}
```

### 6.3 下架商品

```
POST /api/xianyu/products/:id/unpublish

Response:
{
  "code": 0,
  "msg": "OK"
}
```

### 6.4 编辑商品

```
PUT /api/xianyu/products/:id

Request:
{
  "title": "新标题",
  "description": "新描述",
  "price": 88.00,
  "stock": 50
}

Response:
{
  "code": 0,
  "msg": "OK"
}
```

---

## 7. 验收标准

1. ✅ 可创建商品（支持批量创建多条本地记录）
2. ✅ 创建后状态为"待同步"
3. ✅ 支持选择端口和账号进行同步创建
4. ✅ 同步创建调用第三方API，支持批量操作
5. ✅ 同步失败显示错误原因，状态更新为"同步失败"
6. ✅ 已同步商品可上架，直接调用第三方API
7. ✅ 已上架商品可编辑，直接调用第三方API
8. ✅ 下架商品自动关闭同步状态
9. ✅ 下架后需重新同步才能再次上架
10. ✅ 列表展示所有字段
11. ✅ 支持按端口、账号、状态筛选
12. ✅ 支持按商品标题搜索
13. ✅ 可删除商品（仅删除本地记录）
