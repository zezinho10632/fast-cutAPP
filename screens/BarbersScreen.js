import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import usersService from "../api/usersService";
import { useNavigation } from "@react-navigation/native";

const BarbersScreen = () => {
  const navigation = useNavigation();
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadBarbers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await usersService.getBarbers();
      setBarbers(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Erro ao carregar barbeiros", err);
      Alert.alert("Erro", "Não foi possível carregar os barbeiros.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBarbers();
  }, [loadBarbers]);

  const getBarberId = (item) => item?.id ?? item?.idUsuario ?? item?.uuid ?? item?._id ?? null;

  const confirmDelete = (item) => {
    const id = getBarberId(item);
    if (!id) {
      Alert.alert("Erro", "ID do barbeiro não encontrado.");
      return;
    }
    Alert.alert(
      "Excluir barbeiro",
      `Deseja excluir ${item?.nome ?? "este barbeiro"}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await usersService.deleteBarber(id);
              setBarbers((prev) => prev.filter((b) => getBarberId(b) !== id));
            } catch (err) {
              console.error("Erro ao excluir barbeiro", err);
              Alert.alert("Erro", "Não foi possível excluir o barbeiro.");
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const id = getBarberId(item);
    return (
      <View style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: "#eee", backgroundColor: "#fff" }}>
        <Text style={{ fontSize: 16, fontWeight: "600" }}>{item?.nome} {item?.sobrenome}</Text>
        <Text style={{ fontSize: 14, color: "#555" }}>{item?.email}</Text>
        <Text style={{ fontSize: 14, color: "#555" }}>{item?.telefone}</Text>
        <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
          <TouchableOpacity
            style={{ paddingVertical: 8, paddingHorizontal: 12, backgroundColor: "#1976d2", borderRadius: 6 }}
            onPress={() => navigation.navigate("BarberForm", { barber: item })}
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
        <Text style={{ fontSize: 18, fontWeight: "700" }}>Barbeiros</Text>
        <View style={{ flexDirection: "row", marginTop: 8 }}>
          <TouchableOpacity
            style={{ paddingVertical: 10, paddingHorizontal: 14, backgroundColor: "#2e7d32", borderRadius: 6 }}
            onPress={() => navigation.navigate("BarberForm")}
          >
            <Text style={{ color: "#fff" }}>Novo barbeiro</Text>
          </TouchableOpacity>
        </View>
      </View>
      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={barbers}
          keyExtractor={(item, index) => {
            const id = getBarberId(item);
            return id ? String(id) : `${item?.email ?? "barber"}-${index}`;
          }}
          renderItem={renderItem}
        />
      )}
    </View>
  );
};

export default BarbersScreen;