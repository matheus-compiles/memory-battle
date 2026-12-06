import { useCallback, useEffect, useRef, useState } from 'react';

// Regras: 8 pares (16 cartas). O jogador começa; quem acerta um par joga de novo.
// O computador tem memória imperfeita (esquece parte das cartas), então pode ser vencido.
export const SIMBOLOS = ['🐶', '🐱', '🦊', '🐼', '🐸', '🦁', '🐵', '🐙'];
export const PONTOS_POR_PAR = 10;
export const BONUS_VITORIA = 50;
export const BONUS_EMPATE = 20;

const ATRASO_VIRAR_DE_VOLTA = 900;
const ATRASO_COMPUTADOR = 800;
const CHANCE_ESQUECER = 0.5;

let contadorPartidas = 0;

function embaralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function novaPartida() {
  contadorPartidas += 1;
  return {
    id: contadorPartidas,
    cards: embaralhar([...SIMBOLOS, ...SIMBOLOS]).map((symbol, i) => ({
      id: i, symbol, flipped: false, matched: false,
    })),
    primeira: null,
    segunda: null,
    vez: 'jogador',
    placar: { jogador: 0, computador: 0 },
    ocupado: false,
    fim: false,
    memoria: {},
  };
}

const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

export function useJogoMemoria() {
  const jogo = useRef(novaPartida());
  const timers = useRef([]);
  const vivo = useRef(true);
  const [, setTick] = useState(0);

  const atualizar = () => { if (vivo.current) setTick((t) => t + 1); };
  const depois = (fn, ms) => {
    const id = setTimeout(() => { if (vivo.current) fn(); }, ms);
    timers.current.push(id);
  };
  const disponiveis = () => jogo.current.cards.filter((c) => !c.matched && !c.flipped);

  function virar(indice) {
    const g = jogo.current;
    const carta = g.cards[indice];
    carta.flipped = true;
    if (Math.random() > CHANCE_ESQUECER) g.memoria[indice] = carta.symbol;
    if (g.primeira === null) {
      g.primeira = indice;
      atualizar();
      return;
    }
    g.segunda = indice;
    g.ocupado = true;
    atualizar();
    depois(resolverPar, ATRASO_VIRAR_DE_VOLTA);
  }

  function resolverPar() {
    const g = jogo.current;
    const a = g.cards[g.primeira];
    const b = g.cards[g.segunda];
    if (a.symbol === b.symbol) {
      a.matched = true;
      b.matched = true;
      delete g.memoria[a.id];
      delete g.memoria[b.id];
      g.placar[g.vez] += 1;
    } else {
      a.flipped = false;
      b.flipped = false;
      g.vez = g.vez === 'jogador' ? 'computador' : 'jogador';
    }
    g.primeira = null;
    g.segunda = null;
    g.ocupado = false;
    if (g.cards.every((c) => c.matched)) g.fim = true;
    atualizar();
    if (!g.fim && g.vez === 'computador') depois(computadorPrimeira, ATRASO_COMPUTADOR);
  }

  function computadorPrimeira() {
    const g = jogo.current;
    if (g.fim || g.vez !== 'computador' || g.ocupado || g.primeira !== null) return;
    const porSimbolo = {};
    Object.entries(g.memoria).forEach(([i, simbolo]) => {
      const c = g.cards[Number(i)];
      if (c && !c.matched && !c.flipped) (porSimbolo[simbolo] = porSimbolo[simbolo] || []).push(c.id);
    });
    const par = Object.values(porSimbolo).find((ids) => ids.length >= 2);
    let escolhida;
    if (par) {
      escolhida = par[0];
    } else {
      const desconhecidas = disponiveis().filter((c) => !(c.id in g.memoria));
      escolhida = sortear(desconhecidas.length ? desconhecidas : disponiveis()).id;
    }
    virar(escolhida);
    const parceiro = par ? par[1] : null;
    depois(() => computadorSegunda(parceiro), ATRASO_COMPUTADOR);
  }

  function computadorSegunda(parceiro) {
    const g = jogo.current;
    if (g.fim || g.vez !== 'computador' || g.primeira === null || g.ocupado) return;
    const primeira = g.cards[g.primeira];
    let escolhida = parceiro;
    if (escolhida === null || escolhida === undefined) {
      const conhecida = Object.entries(g.memoria).find(([i, simbolo]) => {
        const c = g.cards[Number(i)];
        return Number(i) !== primeira.id && simbolo === primeira.symbol && !c.matched && !c.flipped;
      });
      if (conhecida) escolhida = Number(conhecida[0]);
    }
    if (escolhida === null || escolhida === undefined) {
      const desconhecidas = disponiveis().filter((c) => !(c.id in g.memoria));
      escolhida = sortear(desconhecidas.length ? desconhecidas : disponiveis()).id;
    }
    virar(escolhida);
  }

  const jogar = useCallback((indice) => {
    const g = jogo.current;
    if (g.fim || g.ocupado || g.vez !== 'jogador') return;
    const carta = g.cards[indice];
    if (!carta || carta.flipped || carta.matched) return;
    virar(indice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reiniciar = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    jogo.current = novaPartida();
    atualizar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, []);

  const g = jogo.current;
  let resultado = null;
  let pontos = 0;
  if (g.fim) {
    const { jogador, computador } = g.placar;
    resultado = jogador > computador ? 'vitoria' : jogador < computador ? 'derrota' : 'empate';
    pontos =
      jogador * PONTOS_POR_PAR +
      (resultado === 'vitoria' ? BONUS_VITORIA : resultado === 'empate' ? BONUS_EMPATE : 0);
  }

  return {
    idPartida: g.id,
    cartas: g.cards,
    vez: g.vez,
    placar: { ...g.placar },
    ocupado: g.ocupado,
    fim: g.fim,
    resultado,
    pontos,
    jogar,
    reiniciar,
  };
}