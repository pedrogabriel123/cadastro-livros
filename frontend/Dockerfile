
# ==========================================
# ESTÁGIO 1: Construção da aplicação React
# ==========================================
FROM node:22-alpine AS construcao

WORKDIR /app

# Copiar os arquivos de gerenciamento de dependências
COPY package*.json ./

# Instalar as dependências de forma reproduzível
RUN npm ci

# Copiar o código-fonte do frontend
COPY . .

# Gerar os arquivos de produção
RUN npm run build


# ==========================================
# ESTÁGIO 2: Execução com Nginx
# ==========================================
FROM nginx:alpine AS execucao

# Copiar os arquivos compilados do React
COPY --from=construcao /app/dist /usr/share/nginx/html

# Substituir a configuração padrão do Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Documentar a porta HTTP
EXPOSE 80

# Inicializar o Nginx em primeiro plano
CMD ["nginx", "-g", "daemon off;"]
