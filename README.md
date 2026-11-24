# Cadastro de Livros

Sistema web para cadastro, consulta e exclusão de livros, desenvolvido com React, Python (Flask) e PostgreSQL, utilizando Docker para a conteinerização dos componentes da aplicação.

O projeto foi desenvolvido como atividade acadêmica da disciplina de Gerência de Configuração de Software e Infraestrutura (GCSI), com o objetivo de aplicar conceitos de conteinerização, construção de imagens, comunicação entre containers, persistência de dados e organização de uma arquitetura de aplicação em múltiplas camadas.

---

## 1. Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| React | Desenvolvimento da interface do usuário. |
| Vite | Ambiente de desenvolvimento e compilação do frontend. |
| Python 3.12 | Linguagem utilizada no backend. |
| Flask | Framework responsável pela implementação da API REST. |
| PostgreSQL 16 | Sistema gerenciador de banco de dados relacional. |
| Nginx | Servidor responsável por disponibilizar o frontend e encaminhar requisições à API. |
| Docker | Conteinerização e isolamento dos componentes da aplicação. |
| Docker Compose | Gerenciamento exclusivo do container PostgreSQL. |

---

## 2. Funcionalidades

A aplicação implementa as operações fundamentais de gerenciamento de livros:

- **Cadastrar:** registra um livro informando título, autor e ano de publicação.
- **Consultar:** apresenta os livros cadastrados no banco de dados.
- **Excluir:** remove um livro utilizando seu identificador.

Os dados são armazenados no PostgreSQL, garantindo persistência mesmo quando o container do banco de dados é removido e recriado, desde que o volume persistente seja preservado.

---

## 3. Arquitetura da aplicação

A aplicação utiliza uma arquitetura dividida em três camadas: apresentação, processamento e persistência.

### 3.1. Camada de apresentação — Frontend

Desenvolvida em React, é responsável pela interface gráfica e pela interação com o usuário.

O frontend realiza requisições HTTP à API utilizando a função `fetch()` do JavaScript. As operações de cadastro, consulta e exclusão são executadas por meio dos métodos HTTP POST, GET e DELETE, respectivamente.

Em produção, os arquivos compilados do React são disponibilizados pelo servidor Nginx.

### 3.2. Camada de processamento — Backend

Desenvolvida em Python utilizando o framework Flask, disponibiliza uma API REST responsável por receber as requisições do frontend, validar os dados e executar as operações no banco de dados.

A comunicação com o PostgreSQL é realizada por meio da biblioteca `psycopg2`.

Endpoints implementados:

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| GET | `/` | Verifica o funcionamento da API. |
| GET | `/livros` | Lista os livros cadastrados. |
| POST | `/livros` | Cadastra um novo livro. |
| DELETE | `/livros/<id>` | Exclui um livro pelo identificador. |

### 3.3. Camada de persistência — Banco de dados

Utiliza PostgreSQL 16 para armazenar os registros dos livros.

A tabela `livros` possui a seguinte estrutura:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | SERIAL | Identificador único e chave primária. |
| `titulo` | VARCHAR(200) | Título do livro. |
| `autor` | VARCHAR(150) | Nome do autor. |
| `ano` | INTEGER | Ano de publicação. |

A criação da tabela é realizada automaticamente pela aplicação backend durante sua inicialização, caso ela ainda não exista.

---

## 4. Conteinerização com Docker

Cada componente foi organizado de maneira independente, permitindo sua construção, execução e manutenção separadas.

Foram criadas duas imagens personalizadas:

- `cadastro-livros-api:1.0`
- `cadastro-livros-frontend:1.0`

O PostgreSQL utiliza diretamente a imagem oficial `postgres:16-alpine`.

### 4.1. Dockerfile do backend

O backend utiliza um Dockerfile multiestágio, dividido em duas etapas.

**Estágio 1 — Construção das dependências**

Utiliza a imagem `python:3.12-slim` para criar um ambiente virtual Python e instalar as dependências declaradas em `requirements.txt`.

**Estágio 2 — Execução da aplicação**

Utiliza uma nova imagem `python:3.12-slim`, recebendo apenas o ambiente virtual e os arquivos necessários à execução da aplicação.

Também foram implementadas as seguintes configurações:

- Usuário sem privilégios administrativos para executar a aplicação.
- Variáveis de ambiente para configuração da conexão com o banco.
- Desativação da geração de arquivos `.pyc`.
- Saída de logs sem buffer.
- Exposição da porta 5000.

A utilização de múltiplos estágios evita incluir ferramentas e arquivos desnecessários da construção na imagem final.

### 4.2. Dockerfile do frontend

O frontend também utiliza construção multiestágio.

**Estágio 1 — Construção da aplicação**

Utiliza `node:22-alpine` para instalar as dependências com `npm ci` e executar `npm run build`.

Esse processo gera os arquivos estáticos de produção na pasta `dist/`.

**Estágio 2 — Execução com Nginx**

Utiliza `nginx:alpine` para disponibilizar os arquivos compilados do React.

Os arquivos gerados no primeiro estágio são copiados para `/usr/share/nginx/html`.

Também é copiado o arquivo `nginx.conf`, responsável por configurar o servidor e encaminhar as requisições destinadas à API.

Dessa forma, a imagem final não precisa conter Node.js, dependências de desenvolvimento ou o código-fonte utilizado exclusivamente na compilação.

---

## 5. Configuração do Nginx e comunicação com a API

O Nginx desempenha duas funções principais:

1. Disponibilizar os arquivos estáticos da aplicação React.
2. Encaminhar as requisições destinadas à API Flask.

O arquivo `frontend/nginx.conf` configura o encaminhamento de requisições:

```nginx
location /api/ {
    proxy_pass http://cadastro-livros-api:5000/;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

O endereço `cadastro-livros-api` corresponde ao nome do container do backend, resolvido pelo DNS interno do Docker.

O caractere `/` ao final do endereço de `proxy_pass` faz com que o prefixo `/api/` seja removido antes do encaminhamento.

Por exemplo:

```text
Requisição recebida pelo Nginx:
http://localhost:8080/api/livros

Requisição encaminhada ao Flask:
http://cadastro-livros-api:5000/livros
```

Essa configuração permite que o navegador se comunique com a aplicação por meio de um único ponto de entrada, sem precisar acessar diretamente a API.

### 5.1. Proxy durante o desenvolvimento

Durante o desenvolvimento, o frontend utiliza o proxy configurado no `vite.config.js`.

Nesse cenário, as requisições destinadas a `/api` são encaminhadas para `http://localhost:5000`, onde o backend está publicado na máquina hospedeira.

Em produção, essa responsabilidade passa para o Nginx, que se comunica diretamente com o container da API pela rede Docker.

---

## 6. Docker Compose: gerenciamento do banco de dados

O projeto utiliza Docker Compose exclusivamente para administrar o container PostgreSQL.

O arquivo `compose.yaml`, localizado na raiz do projeto, declara somente o serviço `banco`.

Os containers do frontend e do backend permanecem independentes e são administrados diretamente pelo Docker.

Essa decisão permite utilizar o Compose para simplificar o gerenciamento do banco de dados sem centralizar obrigatoriamente todos os componentes da aplicação em um único arquivo de orquestração.

### 6.1. Serviço PostgreSQL

A configuração utiliza:

- Imagem: `postgres:16-alpine`.
- Container: `cadastro-livros-banco`.
- Banco de dados: `livros`.
- Usuário: `postgres`.
- Porta interna: `5432`.
- Política de reinicialização: `unless-stopped`.

### 6.2. Volume persistente

O volume Docker `cadastro-livros-dados` é utilizado para armazenar os arquivos físicos do PostgreSQL em:

```text
/var/lib/postgresql/data
```

O volume é declarado como externo no Compose:

```yaml
volumes:
  cadastro-livros-dados:
    external: true
```

Isso significa que o Compose reutiliza um volume previamente criado, em vez de criar outro.

A persistência é importante porque o ciclo de vida do container é independente do ciclo de vida dos dados. Assim, remover e recriar o container não significa perder os registros armazenados no volume.

### 6.3. Rede Docker

A rede `cadastro-livros-rede` permite a comunicação entre os containers do projeto.

Ela também é declarada como externa:

```yaml
networks:
  cadastro-livros-rede:
    external: true
```

Com isso, o Compose utiliza a rede existente, compartilhada com os containers do frontend e do backend.

### 6.4. Healthcheck

Foi configurado um mecanismo de verificação de saúde do PostgreSQL utilizando:

```bash
pg_isready -U postgres -d livros
```

O Docker executa essa verificação periodicamente para identificar se o banco está pronto para receber conexões.

A configuração utiliza intervalo de 10 segundos, tempo limite de 5 segundos e até 5 tentativas.

---

## 7. Estrutura de diretórios

A organização geral do projeto é:

```text
cadastro-livros/
│
├── compose.yaml
├── .env
├── .gitignore
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py
│   │   └── routes.py
│   │
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env
│   ├── requirements.txt
│   └── run.py
│
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    │
    ├── public/
    ├── Dockerfile
    ├── .dockerignore
    ├── nginx.conf
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── index.html
```

Os arquivos `.env` armazenam as credenciais necessárias à conexão com o banco de dados e não devem ser versionados no Git.

Os arquivos `.dockerignore` impedem que elementos desnecessários, como ambientes virtuais, dependências locais, arquivos gerados e credenciais, sejam enviados ao contexto de construção das imagens.

---

## 8. Como executar o projeto

### 8.1. Pré-requisitos

Para executar a infraestrutura, são necessários:

- Docker Engine.
- Docker Compose V2.
- Rede Docker `cadastro-livros-rede`.
- Volume Docker `cadastro-livros-dados`.

A rede e o volume são recursos externos utilizados pelo Compose.

Caso ainda não existam, podem ser criados com:

```bash
docker network create cadastro-livros-rede

docker volume create cadastro-livros-dados
```

### 8.2. Configuração das variáveis de ambiente

Na raiz do projeto, crie o arquivo `.env`:

```env
POSTGRES_PASSWORD=livros_local_2026
```

No diretório `backend/`, configure o arquivo `backend/.env`:

```env
DB_HOST=cadastro-livros-banco
DB_PORT=5432
DB_NAME=livros
DB_USER=postgres
DB_PASSWORD=livros_local_2026
```

**Importante:** a senha utilizada nos dois arquivos precisa ser a mesma, pois o backend e o PostgreSQL devem utilizar credenciais compatíveis.

Em ambientes reais, substitua as credenciais de exemplo por senhas fortes e exclusivas.

### 8.3. Construção das imagens

Na raiz do projeto, execute:

```bash
docker build -t cadastro-livros-api:1.0 ./backend
```

Em seguida:

```bash
docker build -t cadastro-livros-frontend:1.0 ./frontend
```

Esses comandos constroem as imagens personalizadas do backend e do frontend, respectivamente.

### 8.4. Inicialização do banco de dados

Execute na raiz:

```bash
docker compose up -d
```

O Docker Compose criará e iniciará exclusivamente o container PostgreSQL.

Para verificar seu estado:

```bash
docker compose ps
```

O estado `healthy` indica que o healthcheck foi aprovado.

### 8.5. Inicialização do backend

Na raiz do projeto:

```bash
docker run -d \
  --name cadastro-livros-api \
  --network cadastro-livros-rede \
  --env-file backend/.env \
  -p 5000:5000 \
  cadastro-livros-api:1.0
```

A API ficará disponível na porta 5000 da máquina hospedeira.

### 8.6. Inicialização do frontend

Execute:

```bash
docker run -d \
  --name cadastro-livros-frontend \
  --network cadastro-livros-rede \
  -p 8080:80 \
  cadastro-livros-frontend:1.0
```

A interface estará disponível em:

http://localhost:8080

### 8.7. Verificação dos containers

Para consultar todos os containers em execução:

```bash
docker ps
```

Para acompanhar os logs do backend:

```bash
docker logs -f cadastro-livros-api
```

Para acompanhar os logs do frontend:

```bash
docker logs -f cadastro-livros-frontend
```

Para acompanhar os logs do banco:

```bash
docker compose logs -f
```

---

## 9. Encerramento e gerenciamento

Como o Docker Compose administra exclusivamente o banco, seu ciclo de vida é controlado por comandos próprios.

**Parar o PostgreSQL:**

```bash
docker compose stop
```

**Iniciar novamente:**

```bash
docker compose start
```

**Reiniciar:**

```bash
docker compose restart
```

**Remover o container do PostgreSQL:**

```bash
docker compose down
```

O comando `down` remove o container e a rede gerenciada pelo Compose, mas preserva o volume externo `cadastro-livros-dados`.

O frontend e o backend podem ser interrompidos e removidos separadamente:

```bash
docker stop cadastro-livros-frontend cadastro-livros-api
```

```bash
docker rm cadastro-livros-frontend cadastro-livros-api
```

Para iniciar novamente os containers após sua remoção, utilize os comandos `docker run` apresentados anteriormente.

**Atenção:** não utilize `docker compose down -v` como procedimento de encerramento habitual. O volume contém os dados persistentes do PostgreSQL e deve ser preservado.

---

## 10. Testes e validações realizados

Durante a implementação, foram realizados testes para verificar o funcionamento individual e integrado dos componentes.

### Backend

- Verificação da disponibilidade da API.
- Consulta de livros cadastrados.
- Cadastro de livros por requisição HTTP POST.
- Exclusão de livros por requisição HTTP DELETE.
- Verificação das respostas HTTP e dos dados retornados.

### Frontend

- Execução do ESLint para análise estática do código.
- Compilação de produção com Vite.
- Testes de cadastro, consulta e exclusão pela interface.
- Verificação da comunicação com a API por meio do proxy.

### Docker

- Construção das imagens multiestágio.
- Inicialização dos containers.
- Verificação da comunicação entre os serviços pela rede Docker.
- Verificação do healthcheck do PostgreSQL.
- Teste de persistência dos dados por meio do volume nomeado.
- Migração do gerenciamento do PostgreSQL de `docker run` para Docker Compose, preservando o volume existente.

### Integração completa

A aplicação foi testada por meio do endereço:

http://localhost:8080

Os testes confirmaram o funcionamento da interface, o encaminhamento das requisições pelo Nginx, a execução das operações pela API e a persistência no PostgreSQL.

---

## 11. Considerações finais

O projeto demonstra a aplicação prática de conceitos de conteinerização e organização de infraestrutura para aplicações web.

A separação entre frontend, backend e banco de dados permite que cada componente seja construído, executado e administrado independentemente.

A utilização de Dockerfiles multiestágio contribui para imagens finais mais enxutas, enquanto as redes Docker possibilitam a comunicação interna entre os serviços.

O volume nomeado garante persistência dos dados, independentemente da recriação do container PostgreSQL.

Por fim, o Docker Compose simplifica o gerenciamento do banco de dados, mantendo a flexibilidade de administrar frontend e backend separadamente.

Dessa forma, o projeto reúne os principais conceitos de conteinerização, construção de imagens, comunicação entre containers, persistência de dados e execução de aplicações distribuídas em um ambiente local.