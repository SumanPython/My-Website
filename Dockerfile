# OnlineToolCollection production container
FROM node:22-bookworm-slim

# Runtime binaries required by the PDF, image and OCR tools.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        libreoffice ghostscript qpdf imagemagick \
        tesseract-ocr tesseract-ocr-eng poppler-utils ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy manifests first for Docker layer caching.
COPY package*.json ./

# Requires package-lock.json to be present and committed.
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.js"]
