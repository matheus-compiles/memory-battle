import { excluirDocumento, gravarVarios, listarDocumentos, somarCampos } from './firebase';
import { COLECAO_USUARIOS } from './authService';

export async function registrarPartida(idUsuario, pontos, venceu) {
  await somarCampos(COLECAO_USUARIOS, idUsuario, {
    pontuacao: pontos,
    partidas: 1,
    vitorias: venceu ? 1 : 0,
  });
}

export async function buscarRankingCompleto() {
  const docs = await listarDocumentos(COLECAO_USUARIOS);
  const lista = docs.map((d) => ({
    id: d.id,
    usuario: d.usuario || d.id,
    pontuacao: d.pontuacao || 0,
  }));
  lista.sort((a, b) => b.pontuacao - a.pontuacao || String(a.usuario).localeCompare(String(b.usuario)));
  return lista.map((u, i) => ({ ...u, posicao: i + 1 }));
}

// Retorna 9 usuários: 4 com pontuação superior, o jogador atual e 4 com pontuação inferior.
// Nas pontas do ranking a janela desliza para continuar mostrando 9 (quando existirem).
export function janelaDoJogador(ranking, idJogador, tamanho = 9) {
  const idx = ranking.findIndex((u) => u.id === idJogador);
  if (idx === -1) return ranking.slice(0, tamanho);
  const metade = Math.floor(tamanho / 2);
  const inicio = Math.max(0, Math.min(idx - metade, ranking.length - tamanho));
  return ranking.slice(inicio, inicio + tamanho);
}

const NOMES_DEMO = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Felipe', 'Gabi', 'Hugo', 'Iara', 'Joao', 'Karen', 'Lucas'];

export async function criarJogadoresDemo() {
  await gravarVarios(
    COLECAO_USUARIOS,
    NOMES_DEMO.map((nome, i) => ({
      id: 'demo_' + nome.toLowerCase(),
      dados: {
        usuario: nome,
        senhaHash: 'demo',
        pontuacao: (i + 1) * 40,
        partidas: i + 2,
        vitorias: Math.floor((i + 2) / 2),
      },
    }))
  );
}

export async function removerJogadoresDemo() {
  await Promise.all(
    NOMES_DEMO.map((nome) => excluirDocumento(COLECAO_USUARIOS, 'demo_' + nome.toLowerCase()))
  );
}