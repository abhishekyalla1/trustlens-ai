FROM node:22-bookworm-slim AS node
FROM python:3.12-slim-bookworm
COPY --from=node /usr/local/bin/node /usr/local/bin/node
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app app
COPY api api
COPY cli.js package.json ./
USER 10001
CMD ["uvicorn","api.main:app","--host","0.0.0.0","--port","8000","--no-access-log"]
