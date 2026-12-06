import React, { useEffect, useRef, useState } from 'react';
import { Modal, Text, useWindowDimensions, View } from 'react-native';
import Screen from '../components/Screen';
import Botao from '../components/Botao';
import CartaMemoria from '../components/CartaMemoria';
import { useJogoMemoria } from '../game/useJogoMemoria';
import { registrarPartida } from '../services/rankingService';
import { cores } from '../theme';

const COLUNAS = 4;
const ESPACO = 8;

function Placar({ titulo, valor, ativo, cor }) {
  return (
    <View
      style={{
        flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12,
        backgroundColor: ativo ? cor : cores.card, borderWidth: 2, borderColor: cor,
      }}
    >
      <Text style={{ color: ativo ? '#fff' : cor, fontWeight: '700' }}>{titulo}</Text>
      <Text style={{ color: ativo ? '#fff' : cores.texto, fontSize: 26, fontWeight: '800' }}>{valor}</Text>
    </View>
  );
}

export default function JogoScreen({ usuario, navegar, onPartidaSalva }) {
  const jogo = useJogoMemoria();
  const { width } = useWindowDimensions();
  const [salvando, setSalvando] = useState('ocioso'); // ocioso | salvando | salvo | erro
  const salvoPara = useRef(null);

  const tamanho = Math.min(Math.floor((width - 32 - ESPACO * (COLUNAS - 1)) / COLUNAS), 100);

  async function salvar() {
    setSalvando('salvando');
    try {
      await registrarPartida(usuario.id, jogo.pontos, jogo.resultado === 'vitoria');
      onPartidaSalva(jogo.pontos, jogo.resultado === 'vitoria');
      setSalvando('salvo');
    } catch (e) {
      setSalvando('erro');
    }
  }

  useEffect(() => {
    if (!jogo.fim || salvoPara.current === jogo.idPartida) return;
    salvoPara.current = jogo.idPartida;
    salvar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jogo.fim, jogo.idPartida]);

  function novaPartida() {
    setSalvando('ocioso');
    jogo.reiniciar();
  }

  const titulos = {
    vitoria: ['🎉 Você venceu!', cores.secundaria],
    derrota: ['😅 O computador venceu', cores.cpu],
    empate: ['🤝 Empate!', cores.primaria],
  };
  const [textoFim, corFim] = jogo.resultado ? titulos[jogo.resultado] : ['', cores.primaria];

  return (
    <Screen scroll={false}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Botao titulo="← Menu" variante="contorno" onPress={() => navegar('home')} estilo={{ marginTop: 0, minHeight: 42, paddingVertical: 8 }} />
        <Text style={{ fontSize: 18, fontWeight: '800', color: cores.texto }}>Jogo da Memória</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
        <Placar titulo={usuario.usuario} valor={jogo.placar.jogador} ativo={jogo.vez === 'jogador' && !jogo.fim} cor={cores.primaria} />
        <Placar titulo="Computador" valor={jogo.placar.computador} ativo={jogo.vez === 'computador' && !jogo.fim} cor={cores.cpu} />
      </View>

      <Text style={{ textAlign: 'center', marginVertical: 12, color: cores.textoClaro, fontWeight: '600' }}>
        {jogo.fim ? 'Fim de jogo!' : jogo.vez === 'jogador' ? 'Sua vez — toque em uma carta' : 'Computador pensando...'}
      </Text>

      <View
        style={{
          width: tamanho * COLUNAS + ESPACO * (COLUNAS - 1),
          alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: ESPACO,
        }}
      >
        {jogo.cartas.map((carta, i) => (
          <CartaMemoria
            key={carta.id}
            carta={carta}
            tamanho={tamanho}
            desabilitada={jogo.vez !== 'jogador' || jogo.ocupado || jogo.fim}
            onPress={() => jogo.jogar(i)}
          />
        ))}
      </View>

      <Text style={{ textAlign: 'center', marginTop: 16, color: cores.textoClaro }}>
        Cada par vale 10 pontos • vitória +50 • empate +20
      </Text>

      <Modal visible={jogo.fim} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: cores.card, borderRadius: 20, padding: 22 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', textAlign: 'center', color: corFim }}>{textoFim}</Text>
            <Text style={{ textAlign: 'center', marginTop: 8, color: cores.texto }}>
              Você acertou {jogo.placar.jogador} par(es) e o computador {jogo.placar.computador}.
            </Text>
            <Text style={{ textAlign: 'center', fontSize: 30, fontWeight: '800', color: cores.primaria, marginTop: 10 }}>
              +{jogo.pontos} pontos
            </Text>
            <Text style={{ textAlign: 'center', marginTop: 6, color: cores.textoClaro }}>
              {salvando === 'salvando' ? 'Salvando pontuação no Firebase...'
                : salvando === 'salvo' ? '✅ Pontuação salva!'
                : salvando === 'erro' ? '⚠️ Não foi possível salvar.' : ''}
            </Text>

            {salvando === 'erro' && <Botao titulo="Tentar salvar novamente" variante="perigo" onPress={salvar} />}
            <Botao titulo="Jogar novamente" variante="sucesso" onPress={novaPartida} desabilitado={salvando === 'salvando'} />
            <Botao titulo="Ver ranking" onPress={() => navegar('ranking')} desabilitado={salvando === 'salvando'} />
            <Botao titulo="Menu" variante="contorno" onPress={() => navegar('home')} desabilitado={salvando === 'salvando'} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}