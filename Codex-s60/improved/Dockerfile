FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --quiet
COPY . .
ENV CI=true
CMD ["npm", "test"]
