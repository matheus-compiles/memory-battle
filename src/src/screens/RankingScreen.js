import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Botao from '../components/Botao';
import {
  buscarRankingCompleto, criarJogadoresDemo, janelaDoJogador, removerJogadoresDemo,
} from '../services/rankingService';
import { cores } from '../theme';

function Linha({ item, eu }) {
  return (
    <View
      style={{
        flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12,
        backgroundColor: eu ? cores.destaque : cores.card, borderRadius: 12, marginBottom: 8,
        borderWidth: eu ? 2 : 1, borderColor: eu ? cores.primaria : cores.borda,
      }}
    >
      <Text style={{ width: 48, fontWeight: '800', color: cores.primaria, fontSize: 16 }}>{item.posicao}º</Text>
      <Text style={{ flex: 1, color: cores.texto, fontSize: 16, fontWeight: eu ? '800' : '500' }}>
        {item.usuario}{eu ? '  (você)' : ''}
      </Text>
      <Text style={{ fontWeight: '800', color: cores.texto, fontSize: 16 }}>{item.pontuacao} pts</Text>
    </View>
  );
}

export default function RankingScreen({ usuario, navegar }) {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [ranking, setRanking] = useState([]);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      setRanking(await buscarRankingCompleto());
    } catch (e) {
      setErro('Não foi possível carregar o ranking. Verifique a conexão e o Firebase.');
    }
    setCarregando(false);
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  async function executar(acao) {
    setCarregando(true);
    try { await acao(); } catch (e) { setErro('Operação falhou: ' + (e.message || e)); }
    await carregar();
  }

  const visiveis = janelaDoJogador(ranking, usuario.id, 9);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Botao titulo="← Menu" variante="contorno" onPress={() => navegar('home')} estilo={{ marginTop: 0, minHeight: 42, paddingVertical: 8 }} />
        <Text style={{ fontSize: 20, fontWeight: '800', color: cores.texto }}>🏆 Ranking</Text>
      </View>

      <Text style={{ color: cores.textoClaro, marginVertical: 12 }}>
        4 jogadores acima de você, você e 4 abaixo • {ranking.length} jogador(es) no total
      </Text>

      {carregando ? (
        <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 30 }} />
      ) : (
        <View>
          {!!erro && <Text style={{ color: cores.perigo, marginBottom: 10 }}>{erro}</Text>}
          {visiveis.map((item) => (
            <Linha key={item.id} item={item} eu={item.id === usuario.id} />
          ))}
          {ranking.length < 9 && (
            <Text style={{ color: cores.textoClaro, marginTop: 4 }}>
              Ainda há menos de 9 jogadores cadastrados. Use as ferramentas de demonstração abaixo.
            </Text>
          )}
        </View>
      )}

      <Botao titulo="Atualizar" onPress={carregar} desabilitado={carregando} />

      <View style={{ marginTop: 24, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.card }}>
        <Text style={{ fontWeight: '700', color: cores.texto }}>Ferramentas de demonstração</Text>
        <Text style={{ color: cores.textoClaro, marginTop: 4 }}>
          Cria ou remove 12 jogadores de exemplo no Firestore para testar o ranking.
        </Text>
        <Botao titulo="Gerar jogadores de exemplo" variante="sucesso" onPress={() => executar(criarJogadoresDemo)} desabilitado={carregando} />
        <Botao titulo="Remover jogadores de exemplo" variante="contorno" onPress={() => executar(removerJogadoresDemo)} desabilitado={carregando} />
      </View>
    </Screen>
  );
}