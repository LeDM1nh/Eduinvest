FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

RUN npm run build

# Copy and make deploy script executable
COPY deploy-seed.sh ./
RUN chmod +x deploy-seed.sh

EXPOSE 8000

CMD ["./deploy-seed.sh"]
