import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import usersService from "../api/usersService";
import { useNavigation } from "@react-navigation/native";

const ClientsScreen = () => {
  const navigation = useNavigation();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const list = await usersService.getClients();
      setClients(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Erro ao carregar clientes", err);
      Alert.alert("Erro", "Não foi possível carregar os clientes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const getClientId = (item) => item?.id ?? item?.idUsuario ?? item?.uuid ?? item?._id ?? null;

  const confirmDelete = (item) => {
    const id = getClientId(item);
    if (!id) {
      Alert.alert("Erro", "ID do cliente não encontrado.");
      return;
    }
    Alert.alert(
      "Excluir cliente",
      `Deseja excluir ${item?.nome ?? "este cliente"}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await usersService.deleteClient(id);
              setClients((prev) => prev.filter((c) => getClientId(c) !== id));
            } catch (err) {
              console.error("Erro ao excluir cliente", err);
              Alert.alert("Erro", "Não foi possível excluir o cliente.");
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    return (
      <View style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: "#eee", backgroundColor: "#fff" }}>
        <Text style={{ fontSize: 16, fontWeight: "600" }}>{item?.nome} {item?.sobrenome}</Text>
        <Text style={{ fontSize: 14, color: "#555" }}>{item?.email}</Text>
        <Text style={{ fontSize: 14, color: "#555" }}>{item?.telefone}</Text>
        <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
          <TouchableOpacity
            style={{ paddingVertical: 8, paddingHorizontal: 12, backgroundColor: "#1976d2", borderRadius: 6 }}
            onPress={() => navigation.navigate("ClientForm", { client: item })}
          >
            <Text style={{ color: "#fff" }}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{ paddingVertical: 8, paddingHorizontal: 12, backgroundColor: "#d32f2f", borderRadius: 6 }}
            onPress={() => confirmDelete(item)}
          >
            <Text style={{ color: "#fff" }}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 12, backgroundColor: "#fafafa", borderBottomWidth: 1, borderBottomColor: "#eee" }}>
        <Text style={{ fontSize: 18, fontWeight: "700" }}>Clientes</Text>
        <View style={{ flexDirection: "row", marginTop: 8 }}>
          <TouchableOpacity
            style={{ paddingVertical: 10, paddingHorizontal: 14, backgroundColor: "#2e7d32", borderRadius: 6 }}
            onPress={() => navigation.navigate("ClientForm")}
          >
            <Text style={{ color: "#fff" }}>Novo cliente</Text>
          </TouchableOpacity>
        </View>
      </View>
      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={clients}
          keyExtractor={(item, index) => {
            const id = getClientId(item);
            return id ? String(id) : `${item?.email ?? "client"}-${index}`;
          }}
          renderItem={renderItem}
        />
      )}
    </View>
  );
};

export default ClientsScreen;