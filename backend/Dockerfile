
# ==========================================
# ESTÁGIO 1: Construção das dependências
# ==========================================
FROM python:3.12-slim AS construcao

WORKDIR /app

# Copiar a lista de dependências
COPY requirements.txt .

# Criar ambiente virtual e instalar dependências
RUN python -m venv /opt/venv && \
    /opt/venv/bin/python -m pip install --no-cache-dir --upgrade pip==26.2.0 && \
    /opt/venv/bin/pip install --no-cache-dir -r requirements.txt


# ==========================================
# ESTÁGIO 2: Execução da aplicação
# ==========================================
FROM python:3.12-slim AS execucao

WORKDIR /app

# Configurar o ambiente Python
ENV PATH="/opt/venv/bin:$PATH"
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Copiar o ambiente virtual do estágio de construção
COPY --from=construcao /opt/venv /opt/venv

# Copiar o código-fonte da aplicação
COPY app/ ./app/
COPY run.py .

# Criar usuário sem privilégios administrativos
RUN useradd --create-home --shell /usr/sbin/nologin aplicacao && \
    chown -R aplicacao:aplicacao /app

# Executar com privilégios reduzidos
USER aplicacao

# Documentar a porta da API
EXPOSE 5000

# Inicializar a aplicação
CMD ["python", "run.py"]
