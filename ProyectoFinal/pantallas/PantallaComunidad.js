import React, { useEffect, useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import tema from '../tema';
import { useAuth } from '../contextos/AuthContext';
import ComunidadService from '../servicios/servicioComunidad';


export default function PantallaComunidad({ route, navigation }) {
  const { comunidadId } = route.params;
  const { user } = useAuth();

  const [comunidad, setComunidad] = useState(null);
  const [publicaciones, setPublicaciones] = useState([]);
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const cargar = useCallback(async () => {
    setIsRefreshing(true);

    console.log("Cargando Comunidad ID:", comunidadId);

    if (!user || !user.uid) {
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    try {
      const c = await ComunidadService.obtenerComunidad(comunidadId);

      if (!c) {
        setComunidad(null);
        return;
      }

      const comunidadLimpia = {
        ...c,
        banner: (c.banner && typeof c.banner === 'object' && c.banner.Valor) ? c.banner.Valor : c.banner,
        miembros: c.miembros || {}
      };

      setComunidad(comunidadLimpia);

      setIsMember(comunidadLimpia.miembros[user.uid] === true);

      const pubs = await ComunidadService.obtenerPublicacionesPorComunidad(comunidadId);

      const publicacionesNormalizadas = (pubs || [])
        .filter(p => p && p.id)
        .map(p => ({
          ...p,
          likes: typeof p.likes === 'number' ? p.likes : 0,
          media: Array.isArray(p.media) ? p.media : [],
          comentarios: p.comentarios && typeof p.comentarios === 'object' ? p.comentarios : {},
          autorNombre: p.autorNombre || 'Anónimo',
          resumen: p.contenido ? p.contenido.substring(0, 100) + (p.contenido.length > 100 ? '...' : '') : ''
        }));

      setPublicaciones(publicacionesNormalizadas);

    } catch (e) {
      console.error("Error cargando comunidad:", e);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [comunidadId, user]);

  useEffect(() => { cargar(); }, [cargar]);

  const toggleMembership = async () => {
    if (!user || !user.uid) return;

    try {
      const esMiembroAhora = await ComunidadService.gestionarMembresia(comunidadId, user.uid);

      setIsMember(esMiembroAhora);

      // Actualizar conteo de miembros localmente
      setComunidad(prev => {
        if (!prev) return prev;
        const newMiembros = { ...prev.miembros };

        if (esMiembroAhora) {
          newMiembros[user.uid] = true;
        } else {
          delete newMiembros[user.uid];
        }

        const numMiembros = Object.keys(newMiembros).length;

        return {
          ...prev,
          miembros: newMiembros,
          numeroMiembros: numMiembros
        };
      });

    } catch (e) {
      console.error("Error cambiando membresía:", e);
    }
  };
  if (loading && !isRefreshing) {
    return (
      <View style={[styles.center, { backgroundColor: tema.colors.background }]}>
        <ActivityIndicator size="large" color={tema.colors.accent} />
      </View>
    );
  }

  if (!comunidad) {
    return (
      <View style={[styles.center, { backgroundColor: tema.colors.background }]}>
        <Text style={{ color: tema.colors.text }}>Comunidad no encontrada</Text>
      </View>
    );
  }

  const memberCount = comunidad.miembros ? Object.keys(comunidad.miembros).length : 0;

  return (
    <View style={[styles.fullScreen, { backgroundColor: tema.colors.background }]}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={cargar}
            tintColor={tema.colors.accent}
          />
        }
      >

        {/* BANNER */}
        {comunidad.banner ? (
          <Image
            source={{ uri: comunidad.banner }}
            style={styles.banner}
            onError={(e) => console.log('Error loading banner:', e.nativeEvent.error)}
          />
        ) : (
          <View style={[styles.banner, { backgroundColor: tema.colors.cardDark, justifyContent: 'center', alignItems: 'center' }]}>
            <Ionicons name="image-outline" size={50} color={tema.colors.textSecondary} />
          </View>
        )}

        {/* INFO */}
        <View style={styles.info}>
          <Text style={styles.title}>{comunidad.nombre}</Text>
          <Text style={styles.members}>{memberCount} miembros</Text>
          <Text style={styles.description}>{comunidad.descripcion || "Esta comunidad aún no tiene una descripción."}</Text>

          <TouchableOpacity
            style={[styles.joinBtn, { backgroundColor: isMember ? tema.colors.cardLight : tema.colors.accent }]}
            onPress={toggleMembership}
          >
            <Ionicons
              name={isMember ? "log-out-outline" : "person-add-outline"}
              size={20}
              color={isMember ? tema.colors.text : "#fff"}
              style={{ marginRight: 8 }}
            />
            <Text style={[styles.joinBtnText, { color: isMember ? tema.colors.text : "#fff" }]}>
              {isMember ? "Salir" : "Unirse"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* PUBLICACIONES */}
        <Text style={styles.sectionTitle}>Publicaciones</Text>

        {publicaciones.length === 0 ? (
          <Text style={styles.empty}>Esta comunidad aún no tiene publicaciones.</Text>
        ) : (
          publicaciones.map(p => (
            <TouchableOpacity
              key={p.id}
              style={styles.postCard}
              onPress={() => navigation.navigate("PublicacionDetalle", { id: p.id })}
              activeOpacity={0.8}
            >
              <Text style={styles.postTitle}>{p.titulo}</Text>
              <Text style={styles.postAuthor}>por {p.autorNombre}</Text>

              {/* Nuevo: Mostrar extracto del contenido */}
              {p.resumen ? (
                <Text style={styles.postExcerpt}>{p.resumen}</Text>
              ) : null}


              {p.media.length > 0 && (
                <Image
                  source={{ uri: p.media[0] }}
                  style={styles.postImage}
                />
              )}

              <View style={styles.postFooter}>
                <View style={styles.row}>
                  <Ionicons name="heart-outline" size={18} color="#fff" />
                  {/* Likes: Usa el valor normalizado */}
                  <Text style={styles.metaText}>{p.likes}</Text>
                </View>

                <View style={styles.row}>
                  <Ionicons name="chatbubble-outline" size={18} color="#fff" />
                  {/* Comentarios: Usa el objeto normalizado */}
                  <Text style={styles.metaText}>
                    {Object.keys(p.comentarios).length}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
        {/* Espacio extra al final para que el FAB no cubra contenido */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB para crear publicación (SOLO si es miembro) */}
      {isMember && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("CrearPublicacion", { comunidadId: comunidad.id })}
        >
          <Ionicons name="add" size={30} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: { flex: 1 },
  container: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  banner: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  info: {
    padding: 16
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 4,
  },
  members: {
    color: tema.colors.accent,
    marginTop: 2,
    fontSize: 14,
    fontWeight: '600'
  },
  description: {
    color: tema.colors.textSecondary,
    marginTop: 8,
    fontSize: 14,
  },

  joinBtn: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  joinBtnText: {
    fontWeight: '700',
    fontSize: 16
  },

  sectionTitle: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '700',
    marginLeft: 16,
    marginTop: 24,
    marginBottom: 12
  },
  empty: {
    color: tema.colors.textSecondary,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 16,
  },

  postCard: {
    backgroundColor: tema.colors.cardDark,
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  postTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  postAuthor: {
    color: tema.colors.textSecondary,
    fontSize: 13,
    marginBottom: 4,
  },
  postExcerpt: {
    color: tema.colors.text,
    fontSize: 14,
    marginBottom: 8,
    fontStyle: 'italic',
  },

  postImage: {
    width: "100%",
    height: 180,
    borderRadius: 8,
    marginTop: 6,
    resizeMode: 'cover',
  },

  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: tema.colors.cardLight,
    paddingTop: 8,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  metaText: {
    color: '#fff',
    marginLeft: 6,
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    backgroundColor: tema.colors.primary, 
    borderRadius: 30,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  }
});