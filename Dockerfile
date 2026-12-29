FROM node:22-alpine AS web

WORKDIR /web

ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_PUBLISHABLE_KEY=$VITE_SUPABASE_PUBLISHABLE_KEY

COPY web/package*.json ./

RUN npm install

COPY web/ ./

RUN npm run build

FROM python:3.11-slim

WORKDIR /srv

COPY backend/requirements.txt ./

RUN pip install --no-cache-dir -r requirements.txt

COPY backend/app ./backend/app

COPY --from=web /web/dist ./web/dist

WORKDIR /srv/backend

ENV PORT=8000

EXPOSE 8000

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT} --proxy-headers --forwarded-allow-ips='*'"]
