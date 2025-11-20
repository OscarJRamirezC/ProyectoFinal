// pantallas/PantallaDescubrir.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator
} from 'react-native';

import tema from '../tema';
import { useAuth } from '../contextos/AuthContext';
import ComunidadService from '../servicios/servicioComunidad';

export default function PantallaDescubrir({ navigation }) {
  const { user } = useAuth();

  const [comunidades, setComunidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const cargar = async () => {
    try {
      setLoading(true);
      const resultado = await ComunidadService.obtenerComunidades();

      if (resultado.success) {
        setComunidades(resultado.data);
      }

    } catch (e) {
      console.error("Error cargando comunidades:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const toggleJoin = async (comunidad) => {
    const isMember = comunidad.miembros?.includes(user.uid);

    try {
      if (isMember) {
        await ComunidadService.salirDeComunidad(user.uid, comunidad.id);
      } else {
        await ComunidadService.unirseAComunidad(user.uid, comunidad.id);
      }

      setComunidades(prev =>
        prev.map(c =>
          c.id === comunidad.id
            ? {
                ...c,
                miembros: isMember
                  ? c.miembros.filter(m => m !== user.uid)
                  : [...(c.miembros || []), user.uid],
                numeroMiembros: c.numeroMiembros + (isMember ? -1 : +1)
              }
            : c
        )
      );
    } catch (e) {
      console.error("Error uniendo/saliendo:", e);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={tema.colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: tema.colors.background }]}>

      <Text style={styles.title}>Descubrir comunidades</Text>
      <Text style={styles.subtitle}>Únete a nuevas comunidades de juegos</Text>

      {comunidades.length === 0 && (
        <Text style={styles.empty}>No se encontraron comunidades</Text>
      )}

      {comunidades.map((c) => {
        const isMember = c.miembros?.includes(user.uid);

        return (
          <View key={c.id} style={styles.card}>

            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() =>
                navigation.navigate("Comunidad", { comunidadId: c.id })
              }
            >
              <Image
                source={{
                  uri:
                    c.banner ||
                    "https://img.freepik.com/free-photo/abstract-digital-grid-black-background_53876-97647.jpg"
                }}
                style={styles.banner}
              />

              <View style={styles.info}>
                <Text style={styles.name}>{c.nombre}</Text>
                <Text style={styles.meta}>
                  {c.numeroMiembros} miembros
                </Text>
              </View>
            </TouchableOpacity>

            {/* Botón unir/salir */}
            <TouchableOpacity
              style={[
                styles.joinBtn,
                { backgroundColor: isMember ? '#444' : tema.colors.accent }
              ]}
              onPress={() => toggleJoin(c)}
            >
              <Text style={styles.joinText}>
                {isMember ? "Salir" : "Unirse"}
              </Text>
            </TouchableOpacity>

          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  title: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '800',
    marginBottom: 4
  },
  subtitle: {
    color: tema.colors.textSecondary,
    marginBottom: 20
  },
  empty: {
    color: tema.colors.textSecondary,
    textAlign: 'center',
    marginTop: 20
  },

  card: {
    backgroundColor: tema.colors.cardLight,
    borderRadius: 12,
    marginBottom: 18,
    overflow: 'hidden'
  },
  banner: {
    width: '100%',
    height: 140
  },
  info: {
    padding: 12
  },
  name: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700'
  },
  meta: {
    color: tema.colors.textSecondary,
    marginTop: 4
  },

  joinBtn: {
    width: '100%',
    paddingVertical: 10,
    alignItems: 'center'
  },
  joinText: {
    color: '#fff',
    fontWeight: '700'
  }
});
