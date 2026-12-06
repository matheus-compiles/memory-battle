import React from 'react';
import { Text, View } from 'react-native';
import Screen from '../components/Screen';
import Botao from '../components/Botao';
import { cores } from '../theme';

function Estatistica({ rotulo, valor }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontSize: 24, fontWeight: '800', color: cores.primaria }}>{valor}</Text>
      <Text style={{ color: cores.textoClaro, fontSize: 12 }}>{rotulo}</Text>
    </View>
  );
}

export default function HomeScreen({ usuario, navegar, onSair }) {
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={{ fontSize: 56, textAlign: 'center' }}>🎴</Text>
        <Text style={{ fontSize: 26, fontWeight: '800', color: cores.texto, textAlign: 'center' }}>
          Olá, {usuario.usuario}!
        </Text>
        <Text style={{ textAlign: 'center', color: cores.textoClaro, marginBottom: 20 }}>
          Pronto para vencer o computador?
        </Text>

        <View
          style={{
            flexDirection: 'row', backgroundColor: cores.card, borderRadius: 16,
            paddingVertical: 18, borderWidth: 1, borderColor: cores.borda,
          }}
        >
          <Estatistica rotulo="Pontuação" valor={usuario.pontuacao} />
          <Estatistica rotulo="Partidas" valor={usuario.partidas} />
          <Estatistica rotulo="Vitórias" valor={usuario.vitorias} />
        </View>

        <Botao titulo="🎮  Jogar" variante="sucesso" onPress={() => navegar('jogo')} />
        <Botao titulo="🏆  Ranking" onPress={() => navegar('ranking')} />
        <Botao titulo="Sair" variante="contorno" onPress={onSair} />
      </View>
    </Screen>
  );
}