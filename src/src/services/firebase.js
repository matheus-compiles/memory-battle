// Acesso ao Firestore pela API REST (não usa o pacote "firebase").
import { firebaseConfig } from '../config/firebaseConfig';

const BASE =
  'https://firestore.googleapis.com/v1/projects/' +
  firebaseConfig.projectId +
  '/databases/(default)/documents';
const CHAVE = '?key=' + encodeURIComponent(firebaseConfig.apiKey);
const NOME_BASE = 'projects/' + firebaseConfig.projectId + '/databases/(default)/documents';

function paraValor(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === 'number') {
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  }
  if (typeof v === 'boolean') return { booleanValue: v };
  return { stringValue: String(v) };
}

function deValor(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  return null;
}

function paraCampos(dados) {
  const campos = {};
  Object.keys(dados).forEach((k) => { campos[k] = paraValor(dados[k]); });
  return campos;
}

function deDocumento(doc) {
  const dados = { id: doc.name.split('/').pop() };
  const campos = doc.fields || {};
  Object.keys(campos).forEach((k) => { dados[k] = deValor(campos[k]); });
  return dados;
}

async function chamar(url, opcoes) {
  let resp;
  try {
    resp = await fetch(url, opcoes);
  } catch (e) {
    throw new Error('network: sem conexão');
  }
  if (resp.status === 404) return null;
  if (!resp.ok) {
    let detalhe = '';
    try { detalhe = (await resp.json()).error.message || ''; } catch (e) {}
    if (resp.status === 403) throw new Error('permission-denied ' + detalhe);
    throw new Error('http ' + resp.status + ' ' + detalhe);
  }
  return resp.json();
}

const enviar = (url, metodo, corpo) =>
  chamar(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });

export async function lerDocumento(colecao, id) {
  const doc = await chamar(BASE + '/' + colecao + '/' + encodeURIComponent(id) + CHAVE);
  return doc ? deDocumento(doc) : null;
}

export async function gravarDocumento(colecao, id, dados) {
  await enviar(
    BASE + '/' + colecao + '/' + encodeURIComponent(id) + CHAVE,
    'PATCH',
    { fields: paraCampos(dados) }
  );
}

export async function listarDocumentos(colecao) {
  const lista = [];
  let pagina = '';
  do {
    const r = await chamar(BASE + '/' + colecao + CHAVE + '&pageSize=300' + pagina);
    if (!r) break;
    (r.documents || []).forEach((d) => lista.push(deDocumento(d)));
    pagina = r.nextPageToken ? '&pageToken=' + encodeURIComponent(r.nextPageToken) : '';
  } while (pagina);
  return lista;
}

export async function excluirDocumento(colecao, id) {
  await chamar(BASE + '/' + colecao + '/' + encodeURIComponent(id) + CHAVE, { method: 'DELETE' });
}

// Soma valores a campos numéricos (atômico no servidor).
export async function somarCampos(colecao, id, somas) {
  await enviar(BASE + CHAVE.replace('?', ':commit?'), 'POST', {
    writes: [
      {
        update: { name: NOME_BASE + '/' + colecao + '/' + id },
        updateMask: { fieldPaths: [] },
        updateTransforms: Object.keys(somas).map((campo) => ({
          fieldPath: campo,
          increment: { integerValue: String(somas[campo]) },
        })),
        currentDocument: { exists: true },
      },
    ],
  });
}

// Grava vários documentos de uma vez: lista de { id, dados }
export async function gravarVarios(colecao, itens) {
  await enviar(BASE + CHAVE.replace('?', ':commit?'), 'POST', {
    writes: itens.map((it) => ({
      update: { name: NOME_BASE + '/' + colecao + '/' + it.id, fields: paraCampos(it.dados) },
    })),
  });
}