import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, ActivityIndicator
} from 'react-native';

const API = 'https://backend-controle-despesas.onrender.com/despesas';

export default function App() {
  const [despesas, setDespesas] = useState([]);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState('');
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  async function requisicao(url, opcoes) {
    const resposta = await fetch(url, opcoes);
    if (!resposta.ok) {
      throw new Error('Erro na comunicação com a API.');
    }
    return resposta.json();
  }

  async function listar() {
    setCarregando(true);
    try {
      const dados = await requisicao(API);
      setDespesas(dados);
    } catch (erro) {
      setMensagem('Erro ao carregar despesas. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    listar();
  }, []);

  function limpar() {
    setDescricao('');
    setValor('');
    setCategoria('');
    setEditando(null);
  }

  async function salvar() {
    const numero = Number(valor.replace(',', '.'));

    if (!descricao.trim() || !valor.trim() ||
        !categoria.trim() || !Number.isFinite(numero) ||
        numero <= 0) {
      setMensagem('Preencha todos os campos corretamente.');
      return;
    }

    setSalvando(true);
    setMensagem('');

    try {
      await requisicao(
        editando ? `${API}/${editando}` : API,
        {
          method: editando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            descricao: descricao.trim(),
            valor: numero,
            categoria: categoria.trim()
          })
        }
      );

      setMensagem(editando
        ? 'Despesa atualizada com sucesso!'
        : 'Despesa cadastrada com sucesso!');

      limpar();
      await listar();
    } catch (erro) {
      setMensagem('Não foi possível salvar a despesa.');
    } finally {
      setSalvando(false);
    }
  }

  function editar(item) {
    setDescricao(item.descricao);
    setValor(String(item.valor));
    setCategoria(item.categoria);
    setEditando(item._id);
    setMensagem('Altere os campos e salve.');
  }

  async function excluir(id) {
    setSalvando(true);
    try {
      const resposta = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      });

      if (!resposta.ok) {
        throw new Error('Erro ao excluir.');
      }

      if (editando === id) limpar();

      setMensagem('Despesa excluída com sucesso!');
      await listar();
    } catch (erro) {
      setMensagem('Não foi possível excluir a despesa.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>
          Meu Controle Financeiro
        </Text>
        <Text style={styles.subtitulo}>
          Gerencie suas despesas
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled">

        <View style={styles.card}>
          <Text style={styles.secao}>
            {editando ? 'Editar despesa' : 'Cadastrar despesa'}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Descrição"
            placeholderTextColor="#64748b"
            value={descricao}
            onChangeText={setDescricao}
          />

          <TextInput
            style={styles.input}
            placeholder="Valor (R$)"
            placeholderTextColor="#64748b"
            keyboardType="decimal-pad"
            value={valor}
            onChangeText={setValor}
          />

          <TextInput
            style={styles.input}
            placeholder="Categoria"
            placeholderTextColor="#64748b"
            value={categoria}
            onChangeText={setCategoria}
          />

          <TouchableOpacity
            style={styles.botao}
            onPress={salvar}
            disabled={salvando}>
            <Text style={styles.textoBotao}>
              {salvando ? 'Aguarde...' : editando
                ? 'Salvar alterações'
                : '+ Cadastrar despesa'}
            </Text>
          </TouchableOpacity>

          {editando && (
            <TouchableOpacity onPress={limpar}
              disabled={salvando}>
              <Text style={styles.cancelar}>Cancelar edição</Text>
            </TouchableOpacity>
          )}

          {!!mensagem && (
            <Text style={styles.mensagem}>{mensagem}</Text>
          )}
        </View>

        <Text style={styles.secao}>Minhas despesas</Text>

        {carregando ? (
          <ActivityIndicator size="large" color="#166534" />
        ) : despesas.length === 0 ? (
          <Text style={styles.vazio}>
            Nenhuma despesa cadastrada.
          </Text>
        ) : (
          despesas.map(item => (
            <View key={item._id} style={styles.card}>
              <View style={styles.linha}>
                <Text style={styles.descricao}>
                  {item.descricao}
                </Text>
                <Text style={styles.valor}>
                  R$ {Number(item.valor).toFixed(2).replace('.', ',')}
                </Text>
              </View>

              <Text style={styles.categoria}>
                {item.categoria}
              </Text>

              <View style={styles.linha}>
                <TouchableOpacity
                  style={styles.editar}
                  disabled={salvando}
                  onPress={() => editar(item)}>
                  <Text style={styles.textoBotao}>Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.excluir}
                  disabled={salvando}
                  onPress={() => excluir(item._id)}>
                  <Text style={styles.textoBotao}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9'
  },
  header: {
    backgroundColor: '#164e3d',
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 20
  },
  titulo: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold'
  },
  subtitulo: {
    color: '#d1fae5',
    fontSize: 14,
    marginTop: 6
  },
  conteudo: {
    padding: 16
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  secao: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 14
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    color: '#1e293b'
  },
  botao: {
    backgroundColor: '#164e3d',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center'
  },
  textoBotao: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  descricao: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b'
  },
  valor: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#166534'
  },
  categoria: {
    color: '#64748b',
    marginTop: 6,
    marginBottom: 14
  },
  editar: {
    flex: 1,
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 7
  },
  excluir: {
    flex: 1,
    backgroundColor: '#dc2626',
    padding: 10,
    borderRadius: 7
  },
  cancelar: {
    color: '#dc2626',
    textAlign: 'center',
    marginTop: 12
  },
  mensagem: {
    color: '#334155',
    textAlign: 'center',
    marginTop: 12
  },
  vazio: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 20
  }
});
