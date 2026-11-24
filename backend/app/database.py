import os
import psycopg2


def obter_conexao():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "cadastro-livros-banco"),
        port=os.getenv("DB_PORT", "5432"),
        database=os.getenv("DB_NAME", "livros"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.environ["DB_PASSWORD"]
    )
