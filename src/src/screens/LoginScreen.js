import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Screen from '../components/Screen';
import Campo from '../components/Campo';
import Botao from '../components/Botao';
import { autenticar } from '../services/authService';
import { firebaseConfigurado } from '../config/firebaseConfig';
import { cores } from '../theme';

export default function LoginScreen({ onLogin, irParaCadastro }) {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    setErro('');
    if (!usuario.trim() || !senha) {
      setErro('Informe usuário e senha.');
      return;
    }
    setCarregando(true);
    try {
      const perfil = await autenticar(usuario, senha);
      onLogin(perfil);
    } catch (e) {
      setErro(e.message);
      setCarregando(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={{ fontSize: 56, textAlign: 'center' }}>🧠</Text>
        <Text style={{ fontSize: 30, fontWeight: '800', color: cores.primaria, textAlign: 'center' }}>
          Memory Battle
        </Text>
        <Text style={{ textAlign: 'center', color: cores.textoClaro, marginBottom: 20 }}>
          Entre para desafiar o computador
        </Text>

        {!firebaseConfigurado && (
          <View style={{ backgroundColor: cores.destaque, padding: 12, borderRadius: 10, marginBottom: 8 }}>
            <Text style={{ color: cores.texto }}>
              ⚠️ Firebase ainda não configurado. Edite o arquivo src/config/firebaseConfig.js.
            </Text>
          </View>
        )}

        <Campo rotulo="Usuário" valor={usuario} onChangeText={setUsuario} placeholder="seu_usuario" returnKeyType="next" />
        <Campo rotulo="Senha" valor={senha} onChangeText={setSenha} senha placeholder="••••••" onSubmitEditing={entrar} returnKeyType="go" />

        {!!erro && <Text style={{ color: cores.perigo, marginTop: 10 }}>{erro}</Text>}

        <Botao titulo="Entrar" onPress={entrar} carregando={carregando} />
        <Botao titulo="Criar conta" variante="contorno" onPress={irParaCadastro} desabilitado={carregando} />
      </View>
    </Screen>
  );
}