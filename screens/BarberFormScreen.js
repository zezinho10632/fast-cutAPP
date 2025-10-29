import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import usersService from "../api/usersService";

const BarberFormScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();

  const barber = route?.params?.barber ?? null;
  const isEdit = !!barber;

  const [nome, setNome] = useState("");
  const [sobrenome, setSobrenome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState("");

  useEffect(() => {
    if (isEdit) {
      setNome(barber?.nome ?? "");
      setSobrenome(barber?.sobrenome ?? "");
      setTelefone(barber?.telefone ?? "");
      setEmail(barber?.email ?? "");
      setFotoPerfil(barber?.fotoPerfil ?? "");
    }
  }, [isEdit, barber]);

  const validate = useCallback(() => {
    if (!nome || !sobrenome || !email) {
      Alert.alert("Campos obrigatórios", "Preencha nome, sobrenome e email.");
      return false;
    }
    if (!isEdit && !senha) {
      Alert.alert("Senha obrigatória", "Informe uma senha para o novo barbeiro.");
      return false;
    }
    return true;
  }, [nome, sobrenome, email, senha, isEdit]);

  const onSubmit = async () => {
    if (!validate()) return;
    const payload = { nome, sobrenome, telefone, email, senha: senha || undefined, fotoPerfil };
    try {
      if (isEdit) {
        const id = barber?.id ?? barber?.idUsuario ?? barber?.uuid ?? barber?._id;
        await usersService.updateBarber(id, payload);
        Alert.alert("Sucesso", "Barbeiro atualizado com sucesso.");
      } else {
        await usersService.createBarber(payload);
        Alert.alert("Sucesso", "Barbeiro criado com sucesso.");
      }
      navigation.goBack();
    } catch (err) {
      console.error("Erro ao salvar barbeiro", err);
      Alert.alert("Erro", "Não foi possível salvar o barbeiro.");
    }
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 12 }}>
        {isEdit ? "Editar barbeiro" : "Novo barbeiro"}
      </Text>

      <Text style={{ marginBottom: 4 }}>Nome</Text>
      <TextInput
        value={nome}
        onChangeText={setNome}
        placeholder="João"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 }}
      />

      <Text style={{ marginBottom: 4 }}>Sobrenome</Text>
      <TextInput
        value={sobrenome}
        onChangeText={setSobrenome}
        placeholder="Silva"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 }}
      />

      <Text style={{ marginBottom: 4 }}>Telefone</Text>
      <TextInput
        value={telefone}
        onChangeText={setTelefone}
        placeholder="(11) 99999-9999"
        style={{ borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 }}
      />

      <Text style={{ marginBottom: 4 }}>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="joao.barbeiro@email.com"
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
        placeholder="https://exemplo.com/foto.jpg"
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

export default BarberFormScreen;