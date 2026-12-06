import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Screen from '../components/Screen';
import Campo from '../components/Campo';
import Botao from '../components/Botao';
import { cadastrar } from '../services/authService';
import { cores } from '../theme';

export default function CadastroScreen({ onCadastrado, irParaLogin }) {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function criarConta() {
    setErro('');
    const nome = usuario.trim();
    if (nome.length < 3) return setErro('O usuário deve ter pelo menos 3 caracteres.');
    if (!/^[A-Za-z0-9_.]+$/.test(nome)) return setErro('Use apenas letras, números, "_" ou ".".');
    if (senha.length < 6) return setErro('A senha deve ter pelo menos 6 caracteres.');
    if (senha !== confirmar) return setErro('As senhas não conferem.');

    setCarregando(true);
    try {
      const perfil = await cadastrar(nome, senha);
      onCadastrado(perfil);
    } catch (e) {
      setErro(e.message);
      setCarregando(false);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: cores.primaria, textAlign: 'center' }}>
          Criar conta
        </Text>
        <Text style={{ textAlign: 'center', color: cores.textoClaro, marginBottom: 12 }}>
          Só precisamos de um usuário e uma senha
        </Text>

        <Campo rotulo="Usuário" valor={usuario} onChangeText={setUsuario} placeholder="seu_usuario" returnKeyType="next" />
        <Campo rotulo="Senha" valor={senha} onChangeText={setSenha} senha placeholder="mínimo 6 caracteres" returnKeyType="next" />
        <Campo rotulo="Confirmar senha" valor={confirmar} onChangeText={setConfirmar} senha placeholder="repita a senha" onSubmitEditing={criarConta} returnKeyType="go" />

        {!!erro && <Text style={{ color: cores.perigo, marginTop: 10 }}>{erro}</Text>}

        <Botao titulo="Cadastrar e entrar" variante="sucesso" onPress={criarConta} carregando={carregando} />
        <Botao titulo="Já tenho conta" variante="contorno" onPress={irParaLogin} desabilitado={carregando} />
      </View>
    </Screen>
  );
}