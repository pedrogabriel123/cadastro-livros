from flask import jsonify, request
from app.database import obter_conexao


def registrar_rotas(aplicacao):

    @aplicacao.route("/", methods=["GET"])
    def verificar_api():
        return jsonify({"mensagem": "API de Cadastro de Livros funcionando!"}), 200

    @aplicacao.route("/livros", methods=["GET"])
    def listar_livros():
        conexao = obter_conexao()
        try:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    SELECT id, titulo, autor, ano
                    FROM livros
                    ORDER BY id;
                """)
                livros = cursor.fetchall()

            return jsonify([
                {"id": livro[0], "titulo": livro[1],
                 "autor": livro[2], "ano": livro[3]}
                for livro in livros
            ]), 200
        finally:
            conexao.close()

    @aplicacao.route("/livros", methods=["POST"])
    def cadastrar_livro():
        dados = request.get_json()

        if not dados:
            return jsonify({"erro": "Dados JSON não fornecidos."}), 400

        titulo = dados.get("titulo")
        autor = dados.get("autor")
        ano = dados.get("ano")

        if not titulo or not autor or ano is None:
            return jsonify({"erro": "Título, autor e ano são obrigatórios."}), 400

        try:
            ano = int(ano)
        except (ValueError, TypeError):
            return jsonify({"erro": "O ano deve ser um número inteiro."}), 400

        conexao = obter_conexao()
        try:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    INSERT INTO livros (titulo, autor, ano)
                    VALUES (%s, %s, %s)
                    RETURNING id, titulo, autor, ano;
                """, (titulo, autor, ano))

                livro = cursor.fetchone()

            conexao.commit()

            return jsonify({
                "mensagem": "Livro cadastrado com sucesso!",
                "livro": {
                    "id": livro[0],
                    "titulo": livro[1],
                    "autor": livro[2],
                    "ano": livro[3]
                }
            }), 201
        finally:
            conexao.close()

    @aplicacao.route("/livros/<int:identificador>", methods=["DELETE"])
    def excluir_livro(identificador):
        conexao = obter_conexao()
        try:
            with conexao.cursor() as cursor:
                cursor.execute("""
                    DELETE FROM livros
                    WHERE id = %s
                    RETURNING id;
                """, (identificador,))

                livro_excluido = cursor.fetchone()

            conexao.commit()

            if livro_excluido is None:
                return jsonify({"erro": "Livro não encontrado."}), 404

            return jsonify({"mensagem": "Livro excluído com sucesso!"}), 200
        finally:
            conexao.close()
