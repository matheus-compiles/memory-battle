import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { cores } from '../theme';

export default function CartaMemoria({ carta, tamanho, onPress, desabilitada }) {
  const aberta = carta.flipped || carta.matched;
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitada || aberta}
      style={[
        estilos.carta,
        {
          width: tamanho,
          height: tamanho,
          backgroundColor: carta.matched ? '#C8F7E4' : aberta ? '#FFFFFF' : cores.primaria,
          borderColor: carta.matched ? cores.secundaria : aberta ? cores.primaria : cores.primariaEscura,
        },
      ]}
    >
      <Text style={{ fontSize: tamanho * 0.5, color: '#fff', fontWeight: '800' }}>
        {aberta ? carta.symbol : '?'}
      </Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  carta: {
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});