import { gravarDocumento, lerDocumento } from './firebase';
import { sha256 } from './hash';

export const COLECAO_USUARIOS = 'usuarios';

export const normalizar = (usuario) => String(usuario || '').trim().toLowerCase();
const hashSenha = (id, senha) => sha256(`${id}:${senha}`);

function perfil(id, d) {
  return {
    id,
    usuario: d.usuario,
    pontuacao: d.pontuacao || 0,
    partidas: d.partidas || 0,
    vitorias: d.vitorias || 0,
  };
}

function erroAmigavel(texto) {
  const e = new Error(texto);
  e.amigavel = true;
  return e;
}

function traduzirErro(e) {
  if (e && e.amigavel) return e;
  const msg = String((e && e.message) || '').toLowerCase();
  if (msg.includes('permission')) {
    return erroAmigavel('Sem permissão no Firestore. Confira as regras do banco no Firebase.');
  }
  if (msg.includes('network')) {
    return erroAmigavel('Sem conexão com o Firebase. Verifique a internet.');
  }
  return erroAmigavel('Erro ao acessar o Firebase: ' + msg);
}

export async function cadastrar(usuario, senha) {
  const id = normalizar(usuario);
  try {
    const existente = await lerDocumento(COLECAO_USUARIOS, id);
    if (existente) throw erroAmigavel('Este nome de usuário já está cadastrado.');
    const dados = {
      usuario: String(usuario).trim(),
      senhaHash: hashSenha(id, senha),
      pontuacao: 0,
      partidas: 0,
      vitorias: 0,
      criadoEm: new Date(),
    };
    await gravarDocumento(COLECAO_USUARIOS, id, dados);
    return perfil(id, dados);
  } catch (e) {
    throw traduzirErro(e);
  }
}

export async function autenticar(usuario, senha) {
  const id = normalizar(usuario);
  try {
    const d = await lerDocumento(COLECAO_USUARIOS, id);
    if (!d) throw erroAmigavel('Usuário não encontrado.');
    if (d.senhaHash !== hashSenha(id, senha)) throw erroAmigavel('Senha incorreta.');
    return perfil(id, d);
  } catch (e) {
    throw traduzirErro(e);
  }
}

export async function buscarUsuario(id) {
  const d = await lerDocumento(COLECAO_USUARIOS, id);
  return d ? perfil(id, d) : null;
}