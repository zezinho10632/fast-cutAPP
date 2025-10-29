import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import usersService from "../api/usersService";

const ClientFormScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();

  const client = route?.params?.client ?? null;
  const isEdit = !!client;

  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState("");

  useEffect(() => {
    if (isEdit) {
      setNome(client?.nome ?? "");
      setSobrenome(client?.sobrenome ?? "");
      setTelefone(client?.telefone ?? "");
      setEmail(client?.email ?? "");
      setFotoPerfil(client?.fotoPerfil ?? "");
    }
  }, [isEdit, client]);

  const validate = useCallback(() => {
    if (!nome || !sobrenome || !email) {
      Alert.alert("Campos obrigatórios", "Preencha nome, sobrenome e email.");
      return false;
    }
    if (!isEdit && !senha) {
      Alert.alert("Senha obrigatória", "Informe uma senha para o novo cliente.");
      return false;
    }
    return true;
  }, [nome, sobrenome, email, senha, isEdit]);

  const onSubmit = async () => {
    if (!validate()) return;
    const payload = { nome, sobrenome, telefone, email, senha: senha || undefined, fotoPerfil };
    try {
      if (isEdit) {
        const id = client?.id ?? client?.idUsuario ?? client?.uuid ?? client?._id;
        await usersService.updateClient(id, payload);
        Alert.alert("Sucesso", "Cliente atualizado com sucesso.");
      } else {
        await usersService.createClient(payload);
        Alert.alert("Sucesso", "Cliente criado com sucesso.");
      }
      navigation.goBack();
    } catch (err) {
      console.error("Erro ao salvar cliente", err);
      Alert.alert("Erro", "Não foi possível salvar o cliente.");
    }
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 12 }}>
        {isEdit ? "Editar cliente" : "Novo cliente"}
      </Text>

      <Text style={{ marginBottom: 4 }}>Nome</Text>
      <TextInput
        value={nome}
        onChangeText={setNome}
        placeholder="Maria"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 }}
      />

      <Text style={{ marginBottom: 4 }}>Sobrenome</Text>
      <TextInput
        value={sobrenome}
        onChangeText={setSobrenome}
        placeholder="Santos"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 }}
      />

      <Text style={{ marginBottom: 4 }}>Telefone</Text>
      <TextInput
        value={telefone}
        onChangeText={setTelefone}
        placeholder="(11) 98888-7777"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 }}
      />

      <Text style={{ marginBottom: 4 }}>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="maria.cliente@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 }}
      />

      {!isEdit && (
        <>
          <Text style={{ marginBottom: 4 }}>Senha</Text>
          <TextInput
            value={senha}
            onChangeText={setSenha}
            placeholder="senha123"
            secureTextEntry
            style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 }}
          />
        </>
      )}

      <Text style={{ marginBottom: 4 }}>Foto de perfil (URL)</Text>
      <TextInput
        value={fotoPerfil}
        onChangeText={setFotoPerfil}
        placeholder="https://exemplo.com/foto-maria.jpg"
        autoCapitalize="none"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 20 }}
      />

      <View style={{ flexDirection: "row", gap: 12 }}>
        <TouchableOpacity
          style={{ paddingVertical: 12, paddingHorizontal: 16, backgroundColor: "#2e7d32", borderRadius: 6 }}
          onPress={onSubmit}
        >
          <Text style={{ color: "#fff" }}>{isEdit ? "Salvar" : "Criar"}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ paddingVertical: 12, paddingHorizontal: 16, backgroundColor: "#616161", borderRadius: 6 }}
          onPress={() => navigation.goBack()}
        >
          <Text style={{ color: "#fff" }}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ClientFormScreen;