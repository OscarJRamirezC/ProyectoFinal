import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Image, ScrollView, Platform, ActivityIndicator
} from 'react-native';
import PerfilService from '../servicios/servicioPerfil';
import { useAuth } from '../contextos/AuthContext';
import tema from '../tema'; 

const isWeb = Platform.OS === "web";
const IMGBB_API_KEY = "ff96bd6af54030641d0ac1ced5553540";

let ImagePicker = null; 

const SimpleModal = ({ visible, message, onClose }) => {
  if (!visible) return null;
  return (
    <View style={modalStyles.overlay}>
      <View style={modalStyles.container}>
        <Text style={modalStyles.title}>Atención</Text>
        <Text style={modalStyles.message}>{message}</Text>
        <TouchableOpacity style={modalStyles.button} onPress={onClose}>
          <Text style={modalStyles.buttonText}>Aceptar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};


export default function PantallaPerfil() {
  const { user } = useAuth();

  const [perfil, setPerfil] = useState(null);
  const [nombre, setNombre] = useState("");
  const [bio, setBio] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null); 

  const subirAImgBB = useCallback(async (base64) => {
    const form = new FormData();
    form.append("image", base64);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
      method: "POST",
      body: form
    });

    const data = await res.json();
    if (data.success) {
      return data.data.url;
    } else {
      throw new Error(`Error ImgBB: ${data.error ? data.error.message : 'Error desconocido'}`);
    }
  }, []);

  const subirImagen = useCallback(async (base64) => {
    if (!user?.uid) return;
    try {
      setSubiendo(true);

      const urlFinal = await subirAImgBB(base64);

      await PerfilService.actualizarFotoPerfil(user.uid, urlFinal);

      setPerfil(prev => ({ ...prev, foto: urlFinal }));
    } catch (e) {
      console.error("Error subiendo imagen:", e);
      setErrorMsg("Error al subir la imagen. Inténtalo de nuevo más tarde.");
    } finally {
      setSubiendo(false);
    }
  }, [user, subirAImgBB]);

  // ----------------------------------------------------
  // 🔥 LÓGICA DE CARGA SIMPLIFICADA
  // ----------------------------------------------------
  const cargar = useCallback(async () => {
    if (!user || !user.uid) {
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      const p = await PerfilService.obtenerPerfil(user.uid);
      const fetchedProfile = p || {};
      
      // 1. Nombre: Usa 'username' (de la DB, que es "Oscar"). Si no existe, usa el prefijo del email.
      // Usamos || "" para asegurarnos de que el trim() funcione
      const nombreDB = fetchedProfile.username?.trim();
      const nombreBase = nombreDB && nombreDB.length > 0
        ? nombreDB
        : (user.email ? user.email.split('@')[0] : "Usuario anónimo");

      // 2. Foto: Usa la 'foto' de la DB (la URL rota). Si no, usa el photoURL de Auth o el fallback.
      const fotoUrl = fetchedProfile.foto || user.photoURL || "https://i.imgur.com/Qq6pKpG.png";

      // 3. Bio: Usa el 'bio' de la DB.
      const bioText = fetchedProfile.bio || "";

      // Sincronizar el estado local con los valores determinados.
      setPerfil({ ...fetchedProfile, foto: fotoUrl, username: nombreBase, bio: bioText });
      setNombre(nombreBase); 
      setBio(bioText);

      // Si el perfil estaba incompleto, lo actualizamos en la DB
      if (!p || !p.username || !p.foto) {
        await PerfilService.actualizarPerfil(user.uid, { username: nombreBase, foto: fotoUrl, bio: bioText });
      }

    } catch (error) {
      console.error("Error al cargar el perfil:", error);
      setErrorMsg("No se pudo cargar el perfil. Revisa tu conexión.");
    } finally {
      setCargando(false);
    }
  }, [user]);

  // ----------------------------------------------------
  // 🔥 Guardar Perfil: Actualiza el estado local inmediatamente
  // ----------------------------------------------------
  const guardar = useCallback(async () => {
    if (!user || !user.uid || !perfil) return;

    const nombreLimpio = nombre.trim();
    if (nombreLimpio === "") {
      setErrorMsg("El nombre de usuario no puede estar vacío. Por favor, introduce un nombre.");
      return;
    }

    // Solo guardar si hay cambios en el username o bio
    if (perfil.username !== nombreLimpio || perfil.bio !== bio) {
      await PerfilService.actualizarPerfil(user.uid, { username: nombreLimpio, bio });
      
      // Actualizamos el estado de perfil local para reflejar el cambio INSTANTÁNEAMENTE
      setPerfil(prev => ({ ...prev, username: nombreLimpio, bio }));
    }
  }, [user, perfil, nombre, bio]);


  // ----------------------------------------------------
  // 🔥 Seleccionar imagen
  // ----------------------------------------------------
  const seleccionarImagenWeb = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async () => {
        const base64DataUrl = reader.result; 
        const base64 = base64DataUrl.split(",")[1]; 

        if (base64) {
          await subirImagen(base64);
        } else {
          console.error("No se pudo obtener la cadena Base64 del archivo.");
        }
      };
      reader.readAsDataURL(file);
    };

    input.click();
  }, [subirImagen]);

  const seleccionarImagenMovil = useCallback(async () => {
    if (!ImagePicker) {
      setErrorMsg("El selector de imágenes no se ha cargado correctamente.");
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        quality: 0.8,
        base64: true
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await subirImagen(result.assets[0].base64);
      }
    } catch (error) {
      console.error("Error al lanzar el selector de imágenes móvil:", error);
      setErrorMsg("Error al abrir la galería de imágenes.");
    }
  }, [subirImagen]);

  const seleccionarImagen = useCallback(async () => {
    try {
      if (isWeb) seleccionarImagenWeb();
      else await seleccionarImagenMovil();
    } catch (err) {
      console.log("Error seleccionando imagen:", err);
    }
  }, [seleccionarImagenWeb, seleccionarImagenMovil]);


  // ----------------------------------------------------
  // 🔥 EFECTO: Cargar Expo ImagePicker
  // ----------------------------------------------------
  useEffect(() => {
    if (!isWeb) {
        import("expo-image-picker").then(module => {
            ImagePicker = module;
        }).catch(err => {
            console.error("No se pudo cargar expo-image-picker:", err);
        });
    }
  }, []);

  // ----------------------------------------------------
  // 🔥 EFECTO DE CARGA INICIAL DEL PERFIL
  // ----------------------------------------------------
  useEffect(() => {
    if (user?.uid) {
      cargar();
    } else if (user === null) {
      setCargando(false);
    }
  }, [user, cargar]);


  if (cargando || !perfil) return (
    <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: tema.colors.background }]}>
      <ActivityIndicator size="large" color={tema.colors.accent} />
      <Text style={{ color: "#fff", marginTop: 10 }}>Cargando perfil...</Text>
    </View>
  );

  const fotoPerfil = perfil.foto || user?.photoURL || "https://i.imgur.com/Qq6pKpG.png";

  return (
    <View style={{ flex: 1 }}>
      <SimpleModal 
        visible={!!errorMsg} 
        message={errorMsg} 
        onClose={() => setErrorMsg(null)} 
      />
      <ScrollView style={[styles.container, { backgroundColor: tema.colors.background }]}>

        {/* UID (PARA DEBUG): MUESTRA EL ID DEL DOCUMENTO ACTUAL */}
        <Text style={[styles.readOnlyInput, {fontSize: 12, color: tema.colors.textSecondary, marginBottom: 10}]}>
          UID: {user?.uid || "No autenticado"}
        </Text>

        {/* FOTO */}
        <TouchableOpacity onPress={seleccionarImagen} disabled={subiendo} style={{ alignSelf: 'center' }}>
          <Image
            source={{ uri: fotoPerfil }}
            style={styles.avatar}
            // Importante: Si la imagen falla, forzamos el fallback
            onError={() => {
              setPerfil(prev => ({ ...prev, foto: "https://i.imgur.com/Qq6pKpG.png" }));
            }}
          />
          {subiendo && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.loadingText}>Subiendo...</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* EMAIL DE USUARIO (SOLO LECTURA) */}
        <Text style={styles.label}>Email</Text>
        <Text style={styles.readOnlyInput}>{user?.email || "No disponible"}</Text>

        {/* NOMBRE */}
        <Text style={styles.label}>Nombre de Usuario</Text>
        <TextInput
          value={nombre}
          onChangeText={setNombre}
          style={styles.input}
          placeholder="Introduce tu nombre de usuario"
          placeholderTextColor="#999"
        />

        {/* BIO */}
        <Text style={styles.label}>Biografía</Text>
        <TextInput
          value={bio}
          multiline
          onChangeText={setBio}
          style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
          placeholder="Cuéntanos un poco sobre ti..."
          placeholderTextColor="#999"
        />

        {/* GUARDAR */}
        <TouchableOpacity
          style={[styles.btn, (subiendo || nombre.trim() === "") && { opacity: 0.5 }]}
          onPress={guardar}
          disabled={subiendo || nombre.trim() === ""}
        >
          <Text style={styles.btnText}>Guardar cambios</Text>
        </TouchableOpacity>
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },

  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignSelf: "center",
    marginBottom: 20,
    borderWidth: 3,
    borderColor: tema.colors.accent,
    position: 'relative',
  },

  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center'
  },

  loadingText: {
    color: "#fff",
    marginTop: 5,
    fontSize: 12,
    fontWeight: "500"
  },

  label: { color: "#fff", marginBottom: 6, marginTop: 14, fontWeight: "bold" },

  input: {
    backgroundColor: "#333",
    color: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#555'
  },

  readOnlyInput: {
    backgroundColor: "#222",
    color: tema.colors.textSecondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#555',
    fontSize: 16,
  },

  btn: {
    backgroundColor: tema.colors.accent,
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center"
  },

  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 }
});

const modalStyles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    backgroundColor: tema.colors.surface,
    padding: 20,
    borderRadius: 10,
    width: '80%',
    maxWidth: 300,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: tema.colors.accent
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: tema.colors.accent,
    marginBottom: 10,
  },
  message: {
    fontSize: 14,
    color: tema.colors.textPrimary,
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: tema.colors.accent,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  }
});