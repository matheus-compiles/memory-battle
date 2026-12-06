# Banco de Dados - Memory Battle

Este projeto usa o Firebase como persistência remota. Os dados do jogo ficam salvos na nuvem, e o aplicativo grava e lê esses dados pelo arquivo `src/services/firebase.js`.

## Coleção: usuarios

Guarda os jogadores cadastrados e a pontuação de cada um.

| Campo | Descrição |
|---|---|
| id do documento | Nome de usuário normalizado (sem espaços nas pontas e em letras minúsculas) |
| usuario | Nome de usuário do jogador |
| senha | Guardada como hash SHA-256, nunca em texto puro |
| pontuacao | Pontuação total do jogador |
| partidas | Quantidade de partidas jogadas |
| vitorias | Quantidade de vitórias contra o computador |

## Operações (CRUD)

- Criar: cadastro de novo usuário (tela de cadastro).
- Ler: autenticação (login) e tela de ranking.
- Atualizar: pontuação, partidas e vitórias ao final de cada jogo.

## Arquivos relacionados

- `src/services/firebase.js`: acesso ao Firebase (gravar e ler documentos)
- `src/services/authService.js`: cadastro e autenticação de usuários
- `src/services/rankingService.js`: dados do ranking
- `src/services/hash.js`: hash SHA-256 da senha
