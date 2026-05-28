import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from "react-native";

// ─── Types ──────────────────────────────────────────────────────────────────

interface DogItem {
  id: string;
  breed: string;
  imageUrl: string;
  origin: "api" | "local"; // distingue registros reales de los simulados
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const PLACEHOLDER_IMG = "https://placedog.net/200/200?random=";

const capitalize = (s: string) =>
  s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// ─── Component ───────────────────────────────────────────────────────────────

export default function CrudScreen() {
  // Estado principal de la lista
  const [dogs, setDogs] = useState<DogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado del modal (create / update)
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<DogItem | null>(null);
  const [formBreed, setFormBreed] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");

  // ── READ: carga inicial desde la API ──────────────────────────────────────
  useEffect(() => {
    fetchDogs();
  }, []);

  const fetchDogs = async () => {
    try {
      setLoading(true);
      setError(null);

      // Trae la lista de todas las razas
      const breedsRes = await fetch("https://dog.ceo/api/breeds/list/all");
      const breedsData = await breedsRes.json();

      if (breedsData.status !== "success") throw new Error("API error");

      // Toma las primeras 10 razas para no saturar la pantalla
      const breedNames = Object.keys(breedsData.message).slice(0, 10);

      // Para cada raza obtiene una imagen aleatoria
      const items: DogItem[] = await Promise.all(
        breedNames.map(async (breed, idx) => {
          try {
            const imgRes = await fetch(
              `https://dog.ceo/api/breed/${breed}/images/random`
            );
            const imgData = await imgRes.json();
            return {
              id: `api-${idx}-${breed}`,
              breed: capitalize(breed),
              imageUrl:
                imgData.status === "success"
                  ? imgData.message
                  : `${PLACEHOLDER_IMG}${idx}`,
              origin: "api" as const,
            };
          } catch {
            return {
              id: `api-${idx}-${breed}`,
              breed: capitalize(breed),
              imageUrl: `${PLACEHOLDER_IMG}${idx}`,
              origin: "api" as const,
            };
          }
        })
      );

      setDogs(items);
    } catch (err) {
      setError("No se pudo cargar la API. Verifica tu conexión.");
    } finally {
      setLoading(false);
    }
  };

  // ── CREATE: abre modal vacío ───────────────────────────────────────────────
  const openCreateModal = () => {
    setEditingItem(null);
    setFormBreed("");
    setFormImageUrl("");
    setModalVisible(true);
  };

  // ── UPDATE: abre modal con datos del ítem ────────────────────────────────
  const openEditModal = (item: DogItem) => {
    setEditingItem(item);
    setFormBreed(item.breed);
    setFormImageUrl(item.imageUrl);
    setModalVisible(true);
  };

  // ── Guarda CREATE o UPDATE según si hay editingItem ──────────────────────
  const handleSave = () => {
    const trimmedBreed = formBreed.trim();
    const trimmedUrl = formImageUrl.trim();

    if (!trimmedBreed) {
      Alert.alert("Campo requerido", "El nombre de la raza es obligatorio.");
      return;
    }

    if (editingItem) {
      // UPDATE: reemplaza el ítem usando .map()
      setDogs((prev) =>
        prev.map((d) =>
          d.id === editingItem.id
            ? {
                ...d,
                breed: trimmedBreed,
                imageUrl: trimmedUrl || `${PLACEHOLDER_IMG}${Date.now()}`,
              }
            : d
        )
      );
    } else {
      // CREATE: agrega nuevo ítem con ID único mediante Date.now()
      const newDog: DogItem = {
        id: `local-${Date.now()}`,
        breed: trimmedBreed,
        imageUrl: trimmedUrl || `${PLACEHOLDER_IMG}${Date.now()}`,
        origin: "local",
      };
      setDogs((prev) => [newDog, ...prev]);
    }

    setModalVisible(false);
  };

  // ── DELETE: filtra el arreglo local usando .filter() ─────────────────────
  const handleDelete = (item: DogItem) => {
    Alert.alert(
      "Eliminar raza",
      `¿Estás seguro de eliminar "${item.breed}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () =>
            setDogs((prev) => prev.filter((d) => d.id !== item.id)),
        },
      ]
    );
  };

  // ── Render de cada ítem de la FlatList ────────────────────────────────────
  const renderItem = ({ item }: { item: DogItem }) => (
    <View style={styles.card}>
      <Image
        source={{ uri: item.imageUrl }}
        style={styles.cardImage}
        resizeMode="cover"
      />
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.breed}</Text>
        <Text style={styles.cardBadge}>
          {item.origin === "local" ? "🟡 Local" : "🟢 API"}
        </Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.editBtn]}
          onPress={() => openEditModal(item)}
        >
          <Text style={styles.actionBtnText}>✏️ Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteBtn]}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.actionBtnText}>🗑️ Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ── Pantalla de carga ─────────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Cargando razas de perros... 🐶</Text>
      </SafeAreaView>
    );
  }

  // ── Pantalla de error ─────────────────────────────────────────────────────
  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchDogs}>
          <Text style={styles.retryBtnText}>Reintentar</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ── UI principal ──────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🐶 Dog Breeds CRUD</Text>
        <Text style={styles.headerSub}>Dog CEO API · {dogs.length} razas</Text>
      </View>

      {/* Botón Create */}
      <TouchableOpacity style={styles.createBtn} onPress={openCreateModal}>
        <Text style={styles.createBtnText}>+ Agregar raza</Text>
      </TouchableOpacity>

      {/* READ: FlatList con datos de la API */}
      <FlatList
        data={dogs}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Modal CREATE / UPDATE */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingItem ? "✏️ Editar raza" : "➕ Nueva raza"}
            </Text>

            <Text style={styles.label}>Nombre de la raza *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. Golden Retriever"
              value={formBreed}
              onChangeText={setFormBreed}
              autoCapitalize="words"
            />

            <Text style={styles.label}>URL de imagen (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="https://..."
              value={formImageUrl}
              onChangeText={setFormImageUrl}
              autoCapitalize="none"
              keyboardType="url"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelModalBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelModalBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.saveModalBtn]}
                onPress={handleSave}
              >
                <Text style={styles.saveModalBtnText}>
                  {editingItem ? "Guardar cambios" : "Crear"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    gap: 12,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#64748B",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
  },
  errorText: {
    fontSize: 16,
    color: "#EF4444",
    textAlign: "center",
    paddingHorizontal: 24,
  },
  retryBtn: {
    marginTop: 12,
    backgroundColor: "#4F46E5",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: {
    color: "#fff",
    fontWeight: "600",
  },

  // Header
  header: {
    backgroundColor: "#4F46E5",
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
  },
  headerSub: {
    fontSize: 13,
    color: "#C7D2FE",
    marginTop: 2,
  },

  // Create button
  createBtn: {
    backgroundColor: "#10B981",
    margin: 16,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  createBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  // List
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },

  // Card
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImage: {
    width: "100%",
    height: 160,
    backgroundColor: "#E2E8F0",
  },
  cardBody: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1E293B",
    flex: 1,
  },
  cardBadge: {
    fontSize: 12,
    color: "#64748B",
    marginLeft: 8,
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 4,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  editBtn: {
    backgroundColor: "#EEF2FF",
  },
  deleteBtn: {
    backgroundColor: "#FEF2F2",
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: Platform.OS === "ios" ? 40 : 28,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: "#1E293B",
    backgroundColor: "#F8FAFC",
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelModalBtn: {
    backgroundColor: "#F1F5F9",
  },
  cancelModalBtnText: {
    color: "#64748B",
    fontWeight: "600",
    fontSize: 15,
  },
  saveModalBtn: {
    backgroundColor: "#4F46E5",
  },
  saveModalBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});
