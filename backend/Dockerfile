# Use a slim Python base image
FROM python:3.13-slim-bookworm

# Install system dependencies (curl for healthchecks)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install uv using pip (avoids pulling external ghcr.io images which can timeout in Cloud Build)
RUN pip install --no-cache-dir uv

# Set working directory inside container
WORKDIR /app

# Enable bytecode compilation
ENV UV_COMPILE_BYTECODE=1 \
    UV_PYTHON_DOWNLOADS=never

# Copy lockfile and project configuration first to cache dependency layers
COPY pyproject.toml uv.lock ./

# Install dependencies using uv
RUN uv sync --frozen --no-dev

# Copy application source code
COPY . .

# Expose API port
EXPOSE 8080

# Run FastAPI application inside the virtual environment
CMD ["/app/.venv/bin/uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
