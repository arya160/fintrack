FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

RUN groupadd --system fintrack && \
    useradd --system --gid fintrack fintrack

COPY --chown=fintrack:fintrack . .

RUN chmod +x /app/docker-entrypoint.sh

USER fintrack

EXPOSE 8000

ENTRYPOINT ["/app/docker-entrypoint.sh"]