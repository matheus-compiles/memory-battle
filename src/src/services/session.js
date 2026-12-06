import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'memory_battle_sessao';

export async function salvarSessao(id) {
  try { await AsyncStorage.setItem(KEY, id); } catch (e) {}
}
export async function carregarSessao() {
  try { return await AsyncStorage.getItem(KEY); } catch (e) { return null; }
}
export async function limparSessao() {
  try { await AsyncStorage.removeItem(KEY); } catch (e) {}
}