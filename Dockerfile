FROM nginx:alpine
# 端口可配置：默认 8080，部署平台可用环境变量 PORT 覆盖（如 Altare 填的端口与之一致）
ENV PORT=8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY index.html /usr/share/nginx/html/index.html
COPY assets/ /usr/share/nginx/html/assets/
COPY data/ /usr/share/nginx/html/data/
EXPOSE 8080
