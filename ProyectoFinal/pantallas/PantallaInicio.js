import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  FlatList,
  Modal,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { useFocusEffect } from '@react-navigation/native';

import tema from '../tema';
import { useAuth } from '../contextos/AuthContext';

import PublicacionesService from '../servicios/servicioPublicaciones';
import ComunidadService from '../servicios/servicioComunidad';

const extraerUrl = (valor) => {
  if (!valor) return null;

  if (typeof valor === "string") return valor;
  if (typeof valor === "object" && valor.Valor) return valor.Valor;
  if (typeof valor === "object" && valor.url) return valor.url;

  return null;
};

const PostLikeButton = ({ publicacion, user, onLikeToggle }) => {
  const initialLiked = publicacion.likes && publicacion.likes[user?.uid] === true;
  
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(publicacion.likesCount || 0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
      const newInitialLiked = publicacion.likes && publicacion.likes[user?.uid] === true;
      setIsLiked(newInitialLiked);
      setLikesCount(publicacion.likesCount || 0);
  }, [publicacion.id, publicacion.likesCount, publicacion.likes, user?.uid]);


  const handleLike = async (e) => {
      e.stopPropagation(); 
      if (!user?.uid || isLoading) return;

      setIsLoading(true);

      try {
          const dioLike = await PublicacionesService.gestionarLike(publicacion.id);

          setIsLiked(dioLike);
          setLikesCount(prevCount => prevCount + (dioLike ? 1 : -1));

          if (onLikeToggle) onLikeToggle(); 

      } catch (error) {
          console.error("Error al gestionar el like:", error.message);
      } finally {
          setIsLoading(false);
      }
  };

  return (
    <TouchableOpacity 
        style={styles.actionButton} 
        onPress={handleLike} 
        disabled={isLoading}
    >
        {isLoading ? (
            <ActivityIndicator size="small" color={tema.colors.textSecondary} />
        ) : (
            <MaterialCommunityIcons 
                name={isLiked ? 'heart' : 'heart-outline'}
                size={22} 
                color={isLiked ? tema.colors.error : tema.colors.textSecondary} 
            />
        )}
        <Text style={styles.actionText}>{likesCount}</Text>
    </TouchableOpacity>
  );
};


export default function PantallaInicio({ navigation }) {
  const { user } = useAuth();

  const [publicaciones, setPublicaciones] = useState([]);
  const [misComunidades, setMisComunidades] = useState([]);
  const [comunidadesDestacadas, setComunidadesDestacadas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [publicacionToDelete, setPublicacionToDelete] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setLoading(true);

      if (user) {
        const comunidades = await ComunidadService.obtenerComunidadesUsuario(user.uid);

        const clean = comunidades.map(c => ({
          ...c,
          imagen: extraerUrl(c.imagen),
          banner: extraerUrl(c.banner),
          miembros: c.miembros ? Object.keys(c.miembros) : []
        }));

        setMisComunidades(clean);
      }

      const pubs = await PublicacionesService.obtenerPublicacionesDestacadas(20);
      setPublicaciones(pubs);

      const destacadasRaw = await ComunidadService.obtenerTodasLasComunidades();

      const destacadas = destacadasRaw.slice(0, 2).map(c => ({
        ...c,
        imagen: extraerUrl(c.imagen),
        banner: extraerUrl(c.banner),
        miembros: c.miembros ? Object.keys(c.miembros) : []
      }));

      setComunidadesDestacadas(destacadas);

    } catch (error) {
      console.log("Error cargando inicio:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);
  const handleLikeToggle = () => {
      cargar(); 
  };

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  ); 


  const handleDeletePublicacion = async () => {
    if (!publicacionToDelete) return;

    try {
      setLoading(true);
      await PublicacionesService.eliminarPublicacion(publicacionToDelete.id);
      
      setPublicaciones(prev => prev.filter(pub => pub.id !== publicacionToDelete.id));

      console.log(`Publicación ${publicacionToDelete.id} eliminada.`);

    } catch (error) {
      console.error("Error al eliminar la publicación:", error);
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
      setPublicacionToDelete(null);
    }
  };


  const renderComunidadDestacada = ({ item }) => (
    <TouchableOpacity
      style={styles.carouselCard}
      onPress={() => navigation.navigate("Comunidad", { comunidadId: item.id })}
    >
      <Image
        source={{
          uri: item.imagen ||
            "https://placehold.co/200x120/333333/FFFFFF?text=Comunidad"
        }}
        style={styles.carouselImage}
        resizeMode="cover"
      />

      <View style={styles.carouselInfo}>
        <Text style={styles.carouselName}>{item.nombre}</Text>
        <Text style={styles.carouselMeta}>{item.miembros.length || 0} miembros</Text>
      </View>
    </TouchableOpacity>
  );

  const renderPublicacion = ({ item }) => (
    <TouchableOpacity
      style={styles.postCard}
      onPress={() => console.log("Navegación a detalle de publicación eliminada. La interacción es aquí.")} 
      activeOpacity={0.8}
    >
      <View style={styles.postHeader}>
        {item.comunidadId ? (
          <TouchableOpacity
            onPress={(e) => { 
                e.stopPropagation();
                navigation.navigate("Comunidad", { comunidadId: item.comunidadId })
            }}
          >
            <Text style={styles.postCommunity}>{item.comunidadNombre}</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.postCommunity}>Publicación general</Text>
        )}
        
        {user && user.uid === item.usuarioId && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={(e) => {
              e.stopPropagation();
              setPublicacionToDelete(item);
              setShowDeleteConfirm(true);
            }}
          >
            <Ionicons name="trash-outline" size={20} color={tema.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.postTitle}>{item.titulo}</Text>

      {item.contenido?.length > 0 && (
        <Text style={styles.postContent}>{item.contenido}</Text>
      )}

      {item.media?.length > 0 && (
        <Image
          source={{ uri: item.media[0] }}
          style={styles.postImage}
          resizeMode="contain"
        />
      )}

      <View style={styles.postFooter}>
        {/* Componente de Like*/}
        <PostLikeButton 
            publicacion={item} 
            user={user} 
            onLikeToggle={handleLikeToggle}
        />

        {/* Botón de Comentarios  */}
        <View style={styles.actionButton}>
            <MaterialCommunityIcons 
                name="comment-text-outline" 
                size={22} 
                color={tema.colors.textSecondary} 
            />
            <Text style={styles.actionText}>{item.comentarios?.length || 0}</Text> 
        </View>

      </View>

    </TouchableOpacity>
  );

  if (loading && !publicaciones.length) {
    return (
      <View style={[styles.center, { backgroundColor: tema.colors.background }]}>
        <ActivityIndicator size="large" color={tema.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}>

      <ScrollView contentContainerStyle={styles.scrollContent}>

        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Tus Comunidades</Text>
            <Text style={styles.headerSubtitle}>
              {misComunidades.length
                ? `${misComunidades.length} comunidades`
                : "Aún no te unes a ninguna"}
            </Text>
          </View>
          
          {/* Botón de recarga manual*/}
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={cargar}
            disabled={loading}
          >
            {loading ? (
                <ActivityIndicator size="small" color={tema.colors.text} />
            ) : (
                <Ionicons name="reload" size={24} color={tema.colors.text} />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => navigation.navigate('Notificaciones')}
          >
            <Ionicons name="notifications-outline" size={24} color={tema.colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Comunidades destacadas</Text>

          <FlatList
            data={comunidadesDestacadas}
            renderItem={renderComunidadDestacada}
            keyExtractor={(i) => i.id}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Publicaciones destacadas</Text>

          <FlatList
            data={publicaciones}
            keyExtractor={(item) => item.id}
            renderItem={renderPublicacion}
            scrollEnabled={false}
            ListEmptyComponent={() => (
                <Text style={styles.emptyText}>No hay publicaciones para mostrar.</Text>
            )}
          />
        </View>
        
        <View style={{ height: 90 }} />

      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CrearPublicacion")}
      >
        <Ionicons name="add" size={24} color="#FFF" />
      </TouchableOpacity>
      
      <Modal
        animationType="fade"
        transparent={true}
        visible={showDeleteConfirm}
        onRequestClose={() => setShowDeleteConfirm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Confirmar Eliminación</Text>
            <Text style={styles.modalBody}>
              ¿Estás seguro de que quieres eliminar esta publicación? Esta acción no se puede deshacer.
            </Text>
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowDeleteConfirm(false)}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleDeletePublicacion}
                disabled={loading}
              >
                {loading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                ) : (
                    <Text style={styles.confirmButtonText}>Eliminar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { paddingBottom: 0 },

  header: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    padding: 16,
    paddingTop: 30,
    alignItems: 'center',
  },
  headerTitle: { color: "#fff", fontSize: 24, fontWeight: "700" },
  headerSubtitle: { color: tema.colors.textSecondary },

  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tema.colors.cardDark,
    alignItems: "center", 
    justifyContent: "center",
    borderWidth: 1,
    borderColor: tema.colors.border || '#333',
    marginRight: 8, 
  },
  
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tema.colors.cardDark,
    alignItems: "center", 
    justifyContent: "center",
    borderWidth: 1,
    borderColor: tema.colors.border || '#333',
  },

  section: { paddingHorizontal: 16, paddingVertical: 10 },
  sectionTitle: { color: "#fff", fontSize: 18, fontWeight: "600", marginBottom: 10 },

  carouselCard: {
    width: 200,
    marginRight: 12,
    backgroundColor: tema.colors.cardDark,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
  },
  carouselImage: { width: "100%", height: 120 },
  carouselInfo: { padding: 10 },
  carouselName: { color: "#fff", fontSize: 16, fontWeight: "700" },
  carouselMeta: { color: tema.colors.textSecondary },

  postCard: {
    padding: 14,
    backgroundColor: tema.colors.cardDark,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  deleteButton: {
    padding: 5,
    borderRadius: 5,
  },
  postCommunity: { color: tema.colors.accent, fontWeight: "600", fontSize: 13 },
  postTitle: { color: "#fff", fontSize: 18, fontWeight: "800", marginTop: 6 },
  postContent: { color: tema.colors.textSecondary, marginTop: 6 },

  postImage: {
    width: "100%",
    height: 250,
    borderRadius: 10,
    marginTop: 10,
    backgroundColor: tema.colors.cardDark,
  },

  postFooter: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    paddingVertical: 5,
  },
  actionText: {
    marginLeft: 5,
    fontSize: 16,
    color: tema.colors.textSecondary,
    fontWeight: '600',
  },
  
  fab: {
    position: "absolute",
    bottom: 75,
    right: 20,
    width: 60, 
    height: 60,
    borderRadius: 30,
    backgroundColor: tema.colors.primary, 
    alignItems: "center",
    justifyContent: "center",
    elevation: 10, 
    shadowColor: tema.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5, 
    shadowRadius: 5.46,
    zIndex: 999, 
  },
  
  emptyText: {
    color: tema.colors.textSecondary,
    textAlign: 'center',
    marginTop: 20,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: tema.colors.card,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: tema.colors.text,
    marginBottom: 10,
  },
  modalBody: {
    fontSize: 14,
    color: tema.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: tema.colors.cardDark,
  },
  cancelButtonText: {
    color: tema.colors.text,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#dc3545',
  },
  confirmButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
});