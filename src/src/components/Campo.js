import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { cores } from '../theme';

export default function Campo({ rotulo, valor, onChangeText, senha, placeholder, onSubmitEditing, returnKeyType }) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput
        style={estilos.input}
        value={valor}
        onChangeText={onChangeText}
        secureTextEntry={!!senha}
        placeholder={placeholder}
        placeholderTextColor="#B2BEC3"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  input: {
    backgroundColor: cores.card,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
  },
});