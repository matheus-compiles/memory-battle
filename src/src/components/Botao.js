import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { cores } from '../theme';

export default function Botao({ titulo, onPress, variante = 'primario', carregando, desabilitado, estilo }) {
  const fundo =
    variante === 'primario' ? cores.primaria
    : variante === 'sucesso' ? cores.secundaria
    : variante === 'perigo' ? cores.perigo
    : 'transparent';
  const contorno = variante === 'contorno';
  const inativo = desabilitado || carregando;
  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      style={({ pressed }) => [
        estilos.botao,
        { backgroundColor: fundo, opacity: inativo ? 0.6 : pressed ? 0.85 : 1 },
        contorno && { borderWidth: 2, borderColor: cores.primaria },
        estilo,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={contorno ? cores.primaria : '#fff'} />
      ) : (
        <Text style={[estilos.texto, contorno && { color: cores.primaria }]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    minHeight: 50,
  },
  texto: { color: '#fff', fontSize: 16, fontWeight: '700' },
});