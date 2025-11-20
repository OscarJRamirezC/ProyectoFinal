import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";

import tema from "../tema";
import ServicioComunidad from "../servicios/servicioComunidad";
import PublicacionesService from "../servicios/servicioPublicaciones";

export default function PantallaBuscar({ navigation }) {
  const [query, setQuery] = useState("");
  const [comunidades, setComunidades] = useState([]);
  const [publicaciones, setPublicaciones] = useState([]);


  const extraerUrl = (valor) => {
    if (!valor) return null;
    if (typeof valor === "string") return valor;
    if (typeof valor === "object" && valor.Valor) return valor.Valor;
    if (typeof valor === "object" && valor.url) return valor.url;
    return null;
  };

  const buscar = async () => {
    if (!query.trim()) {
      setComunidades([]);
      setPublicaciones([]);
      return;
    }

    try {
      
      const [resCom, resPub] = await Promise.all([
        ServicioComunidad.buscarComunidadesPorPalabra(query),
        PublicacionesService.buscarPublicacionesGlobal(query),
      ]);

      const comunidadesProcesadas = (resCom || []).map(c => ({
        ...c,
        imagen: extraerUrl(c.imagen)
      }));


      setComunidades(comunidadesProcesadas);
      setPublicaciones(resPub || []);
    } catch (error) {
      console.error("Error en búsqueda:", error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}>
      
      {/* Barra superior con título centrado */}
      <View style={styles.topBar}>
        <Text style={styles.title}>Buscar</Text>
      </View>

      {/* Buscador */}
      <View style={styles.searchBox}>
        <TextInput
          placeholder="Buscar comunidades o publicaciones..."
          placeholderTextColor={tema.colors.textSecondary}
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={buscar} 
        />
        <TouchableOpacity style={styles.btnBuscar} onPress={buscar}>
          <Text style={styles.btnBuscarTxt}>Buscar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.results} contentContainerStyle={styles.scrollContent}>
        
        {/* Comunidades */}
        <Text style={styles.sectionTitle}>Comunidades</Text>
        {comunidades.length === 0 && (
          <Text style={styles.empty}>No se encontraron comunidades.</Text>
        )}

        {comunidades.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={styles.card}
            onPress={() =>
              navigation.navigate("Comunidad", { comunidadId: c.id })
            }
          >
            <Image
              source={{ uri: c.imagen || "https://placehold.co/80x80/2f3a4b/ffffff?text=C" }}
              style={styles.cardImage}
            />
            <View style={styles.cardTextContent}>
              <Text style={styles.cardTitle}>{c.nombre}</Text>
              <Text style={styles.cardSubtitle} numberOfLines={2}>{c.descripcion}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Publicaciones */}
        <Text style={styles.sectionTitle}>Publicaciones</Text>
        {publicaciones.length === 0 && (
          <Text style={styles.empty}>No se encontraron publicaciones.</Text>
        )}

        {publicaciones.map((p) => (
          <TouchableOpacity
            key={p.id}
            style={styles.card}
            onPress={() =>
              navigation.navigate("DetallePublicacion", {
                publicacionId: p.id,
                comunidadId: p.comunidadId,
              })
            }
          >
            <Image
              source={{ uri: p.media?.[0] || "https://placehold.co/80x80/2f3a4b/ffffff?text=P" }}
              style={styles.cardImage}
            />
            <View style={styles.cardTextContent}>
              <Text style={styles.cardTitle}>{p.titulo}</Text>
              <Text style={styles.cardSubtitle} numberOfLines={2}>{p.contenido}</Text>
              <Text style={styles.cardMeta}>{p.comunidadNombre || 'General'}</Text>
            </View>
          </TouchableOpacity>
        ))}
        
        {/* Espacio para evitar que la barra de navegación oculte el contenido */}
        <View style={{ height: 80 }} /> 

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 20 },

  topBar: {
    flexDirection: "row",
    justifyContent: "center", 
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: tema.colors.cardDark, 
    paddingTop: 40,
  },

  title: {
    fontSize: 22,
    fontWeight: "800",
    color: tema.colors.text,
  },
  
  searchBox: {
    padding: 16,
    flexDirection: "row",
    gap: 10,
    backgroundColor: tema.colors.cardDark,
    borderBottomWidth: 1,
    borderBottomColor: tema.colors.border,
  },

  input: {
    flex: 1,
    backgroundColor: tema.colors.background,
    padding: 14,
    borderRadius: 10,
    color: tema.colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: tema.colors.border,
  },

  btnBuscar: {
    backgroundColor: tema.colors.accent,
    paddingHorizontal: 16,
    justifyContent: "center",
    borderRadius: 10,
  },

  btnBuscarTxt: {
    color: "#fff",
    fontWeight: "bold",
  },

  results: { paddingHorizontal: 16, paddingTop: 10 },

  empty: {
    color: tema.colors.textSecondary,
    marginBottom: 20,
    textAlign: 'center',
    paddingVertical: 10,
  },

  sectionTitle: {
    color: tema.colors.text,
    fontWeight: "800",
    fontSize: 20,
    marginTop: 20,
    marginBottom: 10,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: tema.colors.border,
  },

  card: {
    flexDirection: "row",
    backgroundColor: tema.colors.cardDark,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: 'center',
  },

  cardImage: {
    width: 60,
    height: 60,
    marginRight: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: tema.colors.border,
  },

  cardTextContent: {
    flex: 1,
    justifyContent: 'center',
  },

  cardTitle: {
    color: tema.colors.text,
    fontSize: 16,
    fontWeight: "700",
  },

  cardSubtitle: {
    color: tema.colors.textSecondary,
    fontSize: 13,
  },
  
  cardMeta: {
    color: tema.colors.accent,
    fontSize: 11,
    marginTop: 2,
  }
});