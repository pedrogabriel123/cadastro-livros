
import { useEffect, useState } from 'react'
import './App.css'

const ENDERECO_API = '/api/livros'

function App() {
  const [livros, setLivros] = useState([])
  const [titulo, setTitulo] = useState('')
  const [autor, setAutor] = useState('')
  const [ano, setAno] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)

  async function carregarLivros() {
    setCarregando(true)
    setErro('')

    try {
      const resposta = await fetch(ENDERECO_API)

      if (!resposta.ok) {
        throw new Error('Não foi possível carregar os livros.')
      }

      const dados = await resposta.json()
      setLivros(dados)
    } catch (erroCapturado) {
      setErro(erroCapturado.message)
    } finally {
      setCarregando(false)
    }
  }
useEffect(() => {
  let montagemAtiva = true

  async function buscarLivros() {
    try {
      const resposta = await fetch(ENDERECO_API)

      if (!resposta.ok) {
        throw new Error('Não foi possível carregar os livros.')
      }

      const dados = await resposta.json()

      if (montagemAtiva) {
        setLivros(dados)
      }
    } catch (erroCapturado) {
      if (montagemAtiva) {
        setErro(erroCapturado.message)
      }
    } finally {
      if (montagemAtiva) {
        setCarregando(false)
      }
    }
  }

  buscarLivros()

  return () => {
    montagemAtiva = false
  }
}, [])

  async function cadastrarLivro(evento) {
    evento.preventDefault()

    setMensagem('')
    setErro('')
    setEnviando(true)

    try {
      const resposta = await fetch(ENDERECO_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          titulo: titulo.trim(),
          autor: autor.trim(),
          ano: Number(ano),
        }),
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.erro || 'Não foi possível cadastrar o livro.')
      }

      setMensagem(dados.mensagem)
      setTitulo('')
      setAutor('')
      setAno('')

      await carregarLivros()
    } catch (erroCapturado) {
      setErro(erroCapturado.message)
    } finally {
      setEnviando(false)
    }
  }

  async function excluirLivro(identificador) {
    setMensagem('')
    setErro('')

    try {
      const resposta = await fetch(
        `${ENDERECO_API}/${identificador}`,
        { method: 'DELETE' }
      )

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.erro || 'Não foi possível excluir o livro.')
      }

      setMensagem(dados.mensagem)
      await carregarLivros()
    } catch (erroCapturado) {
      setErro(erroCapturado.message)
    }
  }

  return (
    <main className="pagina">
      <header className="cabecalho">
        <h1>Biblioteca Digital</h1>
        <p>Sistema de Cadastro de Livros</p>
      </header>

      <section className="painel">
        <h2>Cadastrar novo livro</h2>

        <form onSubmit={cadastrarLivro}>
          <div className="campo">
            <label htmlFor="titulo">Título do livro</label>
            <input
              id="titulo"
              type="text"
              value={titulo}
              onChange={(evento) => setTitulo(evento.target.value)}
              placeholder="Digite o título"
              maxLength={200}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="autor">Autor</label>
            <input
              id="autor"
              type="text"
              value={autor}
              onChange={(evento) => setAutor(evento.target.value)}
              placeholder="Digite o nome do autor"
              maxLength={150}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="ano">Ano de publicação</label>
            <input
              id="ano"
              type="number"
              value={ano}
              onChange={(evento) => setAno(evento.target.value)}
              placeholder="Ex.: 2024"
              min="1"
              max="9999"
              step="1"
              required
            />
          </div>

          <button type="submit" disabled={enviando}>
            {enviando ? 'Cadastrando...' : 'Cadastrar livro'}
          </button>
        </form>

        {mensagem && (
          <p className="mensagem sucesso" role="status">
            {mensagem}
          </p>
        )}

        {erro && (
          <p className="mensagem erro" role="alert">
            {erro}
          </p>
        )}
      </section>

      <section className="painel">
        <h2>Livros cadastrados</h2>

        {carregando ? (
          <p>Carregando livros...</p>
        ) : livros.length === 0 ? (
          <p>Nenhum livro cadastrado.</p>
        ) : (
          <ul className="lista-livros">
            {livros.map((livro) => (
              <li key={livro.id} className="livro">
                <div>
                  <h3>{livro.titulo}</h3>
                  <p>{livro.autor} · {livro.ano}</p>
                </div>

                <button
                  type="button"
                  className="botao-excluir"
                  onClick={() => excluirLivro(livro.id)}
                  aria-label={`Excluir ${livro.titulo}`}
                >
                  Excluir
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
