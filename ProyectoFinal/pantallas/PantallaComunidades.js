import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 

import ComunidadService from '../servicios/servicioComunidad'; 
import { useAuth } from '../contextos/AuthContext';
import tema from '../tema';

export default function PantallaComunidades({ navigation }) {
  const { user } = useAuth();
  const [comunidades, setComunidades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [joining, setJoining] = useState({});

  const extraerUrl = (valor) => {
    if (!valor) return null;
    return typeof valor === "object" && valor.Valor ? valor.Valor : valor;
  };

  const cargar = async () => {
    setCargando(true);
    try {
      const data = await ComunidadService.obtenerTodasLasComunidades();
      
      const comunidadesFormateadas = (data || []).map(com => ({
          ...com,
          imagen: extraerUrl(com.imagen),
          miembros: com.miembros || {}, 
      }));

      setComunidades(comunidadesFormateadas);
    } catch (error) {
      console.error("Error cargando comunidades:", error);
    }
    setCargando(false);
  };

  useEffect(() => { cargar(); }, []);

  const gestionarMembresia = async (comunidadId) => {
    if (!user || !user.uid) return;

    setJoining(prev => ({ ...prev, [comunidadId]: true }));
    try {
      const esMiembroAhora = await ComunidadService.gestionarMembresia(comunidadId, user.uid);

      setComunidades(prevComunidades => 
        prevComunidades.map(com => {
          if (com.id === comunidadId) {
            const newMiembros = { ...com.miembros };
            if (esMiembroAhora) {
              newMiembros[user.uid] = true;
            } else {
              delete newMiembros[user.uid];
            }
            return { 
              ...com, 
              miembros: newMiembros,
            };
          }
          return com;
        })
      );
    } catch (error) {
      console.error("Error al gestionar membresía:", error);
    } finally {
      setJoining(prev => ({ ...prev, [comunidadId]: false }));
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: tema.colors.background }]}>

      <Text style={styles.title}>Comunidades disponibles</Text>

      {cargando && <ActivityIndicator size="large" color={tema.colors.primary} style={styles.loading} />}

      {!cargando && comunidades.length === 0 && (
        <Text style={styles.empty}>No hay comunidades registradas.</Text>
      )}

      {comunidades.map((com) => {
        const esMiembro = com.miembros && com.miembros[user?.uid] === true;
        const isJoining = joining[com.id];
        const numMiembros = Object.keys(com.miembros || {}).length;

        return (
          <TouchableOpacity
            key={com.id}
            style={styles.card}
            onPress={() => navigation.navigate("Comunidad", { comunidadId: com.id })}
            activeOpacity={0.8}
          >
            <Image
              source={{ uri: com.imagen || "https://placehold.co/60x60/333333/FFFFFF?text=COM" }}
              style={styles.image}
            />

            <View style={styles.infoContainer}>
              <Text style={styles.name}>{com.nombre}</Text>
              <Text style={styles.meta}>{numMiembros} miembros</Text>
            </View>

            {user && (
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  esMiembro ? styles.joinedButton : styles.joinButton
                ]}
                onPress={(e) => {
                  e.stopPropagation(); 
                  gestionarMembresia(com.id);
                }}
                disabled={isJoining}
              >
                {isJoining ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : esMiembro ? (
                  <Ionicons name="checkmark-circle" size={20} color="#FFF" style={{ marginRight: 4 }} />
                ) : (
                  <Ionicons name="add" size={20} color="#FFF" style={{ marginRight: 4 }} />
                )}
                <Text style={styles.actionText}>
                  {isJoining ? '' : esMiembro ? 'Miembr' : 'Unirse'}
                </Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        );
      })}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },

  title: { color: "#fff", fontSize: 22, fontWeight: "800", marginBottom: 20, marginTop: 10 },

  loading: { color: "#888", textAlign: "center", marginTop: 20 },

  empty: { color: "#777", textAlign: "center", marginTop: 20, fontSize: 16 },

  card: {
    backgroundColor: tema.colors.cardDark,
    padding: 12,
    flexDirection: "row",
    borderRadius: 12,
    marginBottom: 14,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
  },

  image: { width: 60, height: 60, borderRadius: 10, marginRight: 15 },
  
  infoContainer: { flex: 1 },

  name: { color: "#fff", fontSize: 18, fontWeight: "700" },
  meta: { color: tema.colors.textSecondary, marginTop: 4, fontSize: 13 },
  
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  joinButton: {
    backgroundColor: tema.colors.primary,
  },
  joinedButton: {
    backgroundColor: tema.colors.cardLight, 
    borderWidth: 1,
    borderColor: tema.colors.textSecondary,
  },
  actionText: {
    color: "#FFF",
    fontWeight: '700',
  },
});