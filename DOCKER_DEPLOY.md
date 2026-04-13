# PaiAgent-One Docker 部署

## 1. 前置条件

- 已安装 Docker Desktop（含 Docker Compose）
- 在项目根目录执行命令：`d:\code\java\PaiAgent-One`

## 2. 一键启动

```bash
docker compose up -d --build
```

启动服务：

- 前端: `http://localhost:5173`
- 后端 Swagger: `http://localhost:8084/swagger-ui.html`
- MySQL: `localhost:3306`
- Redis: `localhost:6379`

默认登录：

- 用户名: `admin`
- 密码: `admin123`

## 3. 查看状态和日志

```bash
docker compose ps
docker compose logs -f backend
docker compose logs -f frontend
```

## 4. 停止与清理

停止服务：

```bash
docker compose down
```

连同数据卷一起删除（会清空 MySQL/Redis 数据）：

```bash
docker compose down -v
```

## 5. 常见问题

1. 端口冲突  
如果 3306/6379/8084/5173 被占用，请修改 `docker-compose.yml` 的端口映射。

2. 修改数据库初始化脚本不生效  
MySQL 只会在第一次初始化时执行 `schema.sql`。若要重新初始化，请执行：

```bash
docker compose down -v
docker compose up -d --build
```

3. JWT 密钥  
请把 `docker-compose.yml` 里的 `JWT_SECRET` 替换为你自己的强密钥（建议 >= 32 位）。
