from flask import Flask
from app.database import obter_conexao


def criar_aplicacao():
    aplicacao = Flask(__name__)

    with obter_conexao() as conexao:
        with conexao.cursor() as cursor:
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS livros (
                    id SERIAL PRIMARY KEY,
                    titulo VARCHAR(200) NOT NULL,
                    autor VARCHAR(150) NOT NULL,
                    ano INTEGER NOT NULL
                );
            """)
        conexao.commit()

    from app.routes import registrar_rotas
    registrar_rotas(aplicacao)

    return aplicacao
