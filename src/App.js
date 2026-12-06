import React, { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen from './src/screens/LoginScreen';
import CadastroScreen from './src/screens/CadastroScreen';
import HomeScreen from './src/screens/HomeScreen';
import JogoScreen from './src/screens/JogoScreen';
import RankingScreen from './src/screens/RankingScreen';
import { buscarUsuario } from './src/services/authService';
import { carregarSessao, limparSessao, salvarSessao } from './src/services/session';
import { cores } from './src/theme';

// Navegação simples por estado: login | cadastro | home | jogo | ranking
export default function App() {
  const [tela, setTela] = useState('carregando');
  const [usuario, setUsuario] = useState(null);

  // Restaura a sessão salva no aparelho
  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const id = await carregarSessao();
        if (id) {
          const perfil = await buscarUsuario(id);
          if (ativo && perfil) {
            setUsuario(perfil);
            setTela('home');
            return;
          }
        }
      } catch (e) {}
      if (ativo) setTela('login');
    })();
    return () => { ativo = false; };
  }, []);

  // Botão voltar do Android
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tela === 'jogo' || tela === 'ranking') { setTela('home'); return true; }
      if (tela === 'cadastro') { setTela('login'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [tela]);

  function entrar(perfil) {
    setUsuario(perfil);
    salvarSessao(perfil.id);
    setTela('home');
  }

  function sair() {
    limparSessao();
    setUsuario(null);
    setTela('login');
  }

  function partidaSalva(pontos, venceu) {
    setUsuario((u) => ({
      ...u,
      pontuacao: u.pontuacao + pontos,
      partidas: u.partidas + 1,
      vitorias: u.vitorias + (venceu ? 1 : 0),
    }));
  }

  let conteudo;
  switch (tela) {
    case 'login':
      conteudo = <LoginScreen onLogin={entrar} irParaCadastro={() => setTela('cadastro')} />;
      break;
    case 'cadastro':
      conteudo = <CadastroScreen onCadastrado={entrar} irParaLogin={() => setTela('login')} />;
      break;
    case 'home':
      conteudo = <HomeScreen usuario={usuario} navegar={setTela} onSair={sair} />;
      break;
    case 'jogo':
      conteudo = <JogoScreen usuario={usuario} navegar={setTela} onPartidaSalva={partidaSalva} />;
      break;
    case 'ranking':
      conteudo = <RankingScreen usuario={usuario} navegar={setTela} />;
      break;
    default:
      conteudo = (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo }}>
          <ActivityIndicator size="large" color={cores.primaria} />
        </View>
      );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {conteudo}
    </SafeAreaProvider>
  );
}