FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends gcc build-essential && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt .

# Install safe-pysha3 first — pysha3 is abandoned and broken on Python 3.11+
# safe-pysha3 provides the same 'sha3' module, satisfying merkletools' dependency
RUN pip install --no-cache-dir safe-pysha3 && pip install --no-cache-dir -r requirements.txt

COPY backend/ .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
