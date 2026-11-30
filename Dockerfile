FROM node:22-bookworm-slim AS frontend-build

WORKDIR /app/frontend

COPY frontend/package*.json ./

RUN npm ci --include=dev

COPY frontend/ ./

RUN npm run build

FROM python:3.13-slim

WORKDIR /app

COPY backend/ ./backend/
COPY frontend/src/data/ ./frontend/src/data/

COPY --from=frontend-build /app/frontend/dist ./frontend/dist

ENV HOST=0.0.0.0
ENV PORT=8787
ENV PYTHONUNBUFFERED=1

EXPOSE 8787

CMD ["python", "backend/server.py"]
