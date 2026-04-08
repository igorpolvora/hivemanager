FROM n8nio/n8n:latest

ENV N8N_PROTOCOL=https
ENV N8N_PORT=3000
ENV NODE_ENV=production
ENV DB_TYPE=sqlite
ENV DB_SQLITE_DATABASE=/data/database.sqlite

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --retries=5 \
    CMD curl -f http://localhost:3000/health || exit 1
