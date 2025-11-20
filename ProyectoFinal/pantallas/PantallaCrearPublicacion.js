import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  ScrollView, Image, Platform, ActivityIndicator
} from "react-native";
import { Picker } from "@react-native-picker/picker";

// Importaciones de Firebase Realtime Database
import { getDatabase, ref, onValue } from 'firebase/database';

// Asumimos que estas rutas son correctas dentro de la estructura de tu proyecto
import { useAuth } from "../contextos/AuthContext";
import PublicacionesService from "../servicios/servicioPublicaciones";
import tema from "../tema";

const isWeb = Platform.OS === "web";

// Función utilitaria para inicializar Firebase (necesaria para obtener la instancia de DB)
const initializeFirebase = () => {
  try {
    // Intenta obtener la instancia de la base de datos ya inicializada globalmente
    const db = getDatabase();
    return { db };
  } catch (error) {
    console.error("Firebase no está inicializado. Asegúrate de que Auth lo hizo.");
    return { db: null };
  }
};

export default function CrearPublicacion({ navigation }) {

  const { user } = useAuth();
  const { db } = initializeFirebase();

  const [titulo, setTitulo] = useState("");
  const [contenido, setContenido] = useState("");
  const [imagenesBase64, setImagenesBase64] = useState([]);
  const [subiendo, setSubiendo] = useState(false);
  const [comunidad, setComunidad] = useState("");

  const [rtdbUsername, setRtdbUsername] = useState(user?.displayName || "Cargando...");
  const [isUsernameLoading, setIsUsernameLoading] = useState(true);

  const comunidades = [
    { id: "com_minecraft", nombre: "Minecraft" },
    { id: "com_fortnite", nombre: "Fortnite" },
    { id: "com_valorant", nombre: "Valorant" },
    { id: "com_gta", nombre: "GTA V" },
    { id: "com_lol", nombre: "League of Legends" }
  ];

  useEffect(() => {
    if (!db || !user?.uid) {
      setIsUsernameLoading(false);
      return;
    }
    const usernameRef = ref(db, `usuarios/${user.uid}/username`);
    
    const unsubscribe = onValue(usernameRef, (snapshot) => {
      const dbUsername = snapshot.val();
      if (dbUsername) {
        setRtdbUsername(dbUsername);
      } else {
        setRtdbUsername(user.displayName || "Usuario Anónimo");
      }
      setIsUsernameLoading(false);
    }, (error) => {
      console.error("Error al cargar username de RTDB:", error);
      setRtdbUsername(user.displayName || "Error al cargar");
      setIsUsernameLoading(false);
    });

    return () => unsubscribe();
  }, [db, user?.uid, user?.displayName]);

  const seleccionarWeb = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result.split(",")[1];
        setImagenesBase64([...imagenesBase64, base64]);
      };
      reader.readAsDataURL(file);
    };

    input.click();
  };

  const seleccionarMovil = async () => {
    try {
      const { launchImageLibraryAsync } = await import("expo-image-picker");

      const result = await launchImageLibraryAsync({
        allowsEditing: true,
        base64: true,
        quality: 0.8
      });
  
      if (!result.canceled) {
        const base64 = result.assets[0].base64;
        setImagenesBase64([...imagenesBase64, base64]);
      }
    } catch (e) {
        console.error("Error al importar o usar expo-image-picker. Asegúrate de que las dependencias estén instaladas.", e);
    }
  };

  const seleccionarImagen = () => {
    if (isWeb) seleccionarWeb();
    else seleccionarMovil();
  };
  const publicar = async () => {

    if (!comunidad) {
      console.error("ERROR: Selecciona una comunidad antes de publicar.");
      return;
    }
    
    if (isUsernameLoading || !rtdbUsername || !user?.uid) {
        console.error("ERROR: El nombre de usuario aún se está cargando o no se pudo obtener.");
        return;
    }

    if (!titulo.trim() || !contenido.trim()) {
        console.error("ERROR: El título y el contenido no pueden estar vacíos.");
        return;
    }

    try {
      setSubiendo(true);

      await PublicacionesService.crearPublicacion({
        titulo: titulo.trim(),
        contenido: contenido.trim(),
        imagenes: imagenesBase64,
        autorNombre: rtdbUsername, 
        usuarioId: user.uid,
        comunidad: comunidad
      });

      navigation?.goBack();
      console.log("Publicación creada con éxito. Volviendo a la pantalla anterior.");

    } catch (error) {
      console.log("Error al publicar:", error);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Indicador de quién publica */}
      <View style={styles.userContainer}>
        <Text style={styles.label}>Publicando como:</Text>
        <Text style={styles.usernameText}>
            {isUsernameLoading ? (
                <ActivityIndicator size="small" color={tema.colors.accent} />
            ) : (
                rtdbUsername
            )}
        </Text>
      </View>

      <Text style={styles.label}>Título</Text>
      <TextInput
        style={styles.input}
        value={titulo}
        onChangeText={setTitulo}
        placeholder="Título de la publicación"
        placeholderTextColor="#888"
      />

      <Text style={styles.label}>Contenido</Text>
      <TextInput
        style={[styles.input, { height: 120 }]}
        multiline
        value={contenido}
        onChangeText={setContenido}
        placeholder="Escribe el contenido de tu publicación"
        placeholderTextColor="#888"
      />

      {/* Picker de comunidad */}
      <Text style={styles.label}>Comunidad</Text>
      <View style={styles.pickerBox}>
        <Picker
          selectedValue={comunidad}
          onValueChange={(val) => setComunidad(val)}
          style={{ 
              color: isWeb ? "#333" : "#fff", 
              backgroundColor: isWeb ? "#fff" : "transparent" 
          }}
          dropdownIconColor={isWeb ? "#333" : "white"}
        >
          <Picker.Item label="Selecciona una comunidad..." value="" style={{ color: '#888' }} />
          {comunidades.map((c) => (
            <Picker.Item key={c.id} label={c.nombre} value={c.id} />
          ))}
        </Picker>
      </View>

      <TouchableOpacity style={styles.btnImg} onPress={seleccionarImagen}>
        <Text style={styles.btnImgText}>📸 Añadir imagen ({imagenesBase64.length})</Text>
      </TouchableOpacity>

      {/* PREVIEW */}
      <ScrollView horizontal style={styles.previewContainer}>
        {imagenesBase64.map((b64, i) => (
          <Image
            key={i}
            source={{ uri: "data:image/jpeg;base64," + b64 }}
            style={styles.preview}
          />
        ))}
      </ScrollView>

      <TouchableOpacity 
        style={styles.btnPublicar} 
        onPress={publicar}
        disabled={subiendo || isUsernameLoading || !comunidad || !titulo.trim() || !contenido.trim()}
      >
        <Text style={styles.btnText}>
          {subiendo ? "Subiendo..." : "Publicar"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    padding: 16, 
    backgroundColor: tema.colors.background,
    flex: 1 
  },

  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 5,
  },
  usernameText: {
    color: tema.colors.accent,
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 16
  },
  label: { 
    color: "#fff", 
    marginBottom: 6, 
    fontSize: 16,
    fontWeight: '600'
  },

  input: {
    backgroundColor: "#333",
    color: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    ...(isWeb && { outlineStyle: 'none' }),
  },

  pickerBox: {
    backgroundColor: isWeb ? "#fff" : "#333",
    borderRadius: 8,
    marginBottom: 18,
    overflow: 'hidden', 
    borderWidth: 1,
    borderColor: isWeb ? '#ccc' : '#444'
  },

  btnImg: {
    backgroundColor: tema.colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },

  btnImgText: { 
    color: "#fff", 
    fontWeight: "700" 
  },
  
  previewContainer: {
    flexDirection: 'row',
    height: 190,
  },
  preview: {
    width: 180,
    height: 180,
    borderRadius: 8,
    marginRight: 10,
    resizeMode: 'cover',
  },

  btnPublicar: {
    marginTop: 30,
    marginBottom: 40, 
    backgroundColor: tema.colors.accent,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: tema.colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },

  btnText: { 
    color: "#fff", 
    fontWeight: "800",
    fontSize: 18,
  }
});