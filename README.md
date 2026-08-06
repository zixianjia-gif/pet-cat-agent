# PET_cat_sinopec

面向 PET 乙二醇解制 BHET 的可验证催化剂—工艺协同优化科研工作台。

![PET_cat_sinopec 预览](public/og.png)

## 项目简介

PET_cat_sinopec 将“目标定义—候选推荐—约束检查—人工审批—SOP—结果质控”整理为一条可追踪的实验闭环。首版聚焦 Zn–Mg–Al 复合氧化物催化 PET 乙二醇解，强调结构化数据、预测不确定性和人在回路审批，而不是用自由聊天替代定量模型。

> 当前仓库是可交互的产品 MVP。页面中的实验记录、模型指标和预测结果均为演示数据，不应直接用于真实实验决策。

## 已实现功能

- 优化目标与温度、时间、催化剂用量等硬约束配置
- 四类候选实验：利用、探索、边界和重复性检查
- PET 转化率、BHET 分离收率及预测区间展示
- 候选实验人工审批与固定模板 SOP 生成
- 文献、专利及内部实验的数据溯源界面
- 模型外推指标、校准视图和特征贡献展示
- 实验队列、结果回传及七项自动质量检查
- 桌面端和移动端响应式布局

## 快速开始

环境要求：Node.js 22.13 或更高版本。

```bash
git clone https://github.com/zixianjia-gif/pet-cat-agent.git
cd pet-cat-agent
npm install
npm run dev
```

打开终端输出的本地地址即可使用。

```bash
npm run build
npm test
```

## 当前边界

本版本尚未连接真实 PET 实验数据库、文献 PDF 提取服务或 Python 贝叶斯优化后端。候选生成与质控交互用于演示产品工作流。接入真实科研流程前，需要补充：

1. PostgreSQL/JSONB 实验数据及原始文件存储；
2. 数据提取、单位归一化与规则校验服务；
3. 独立的预测模型和不确定性评估 API；
4. 带设备与安全约束的贝叶斯优化器；
5. 真实实验负责人审批和审计记录。

## 技术栈

- React 19 + TypeScript
- Next.js 兼容的 vinext 运行时
- Tailwind CSS 4
- Cloudflare Worker 兼容构建
- Drizzle/D1 数据层脚手架（预留）

## 科研与安全声明

本项目用于科研软件原型和方法验证，不构成化学实验安全建议。自动生成的候选和 SOP 必须经过有资质的实验负责人审核，并遵守所在机构的设备、化学品和废物处置规范。

## License

[MIT](LICENSE)
