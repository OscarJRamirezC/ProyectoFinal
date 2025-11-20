// pantallas/PantallaPublicacionDetalle.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import tema from '../tema';
import { useAuth } from '../contextos/AuthContext';
import PublicacionesService from '../servicios/servicioPublicaciones';

export default function PantallaPublicacionDetalle({ route }) {
  const { id } = route.params;
  const { user } = useAuth();

  const [publicacion, setPublicacion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comentario, setComentario] = useState("");
  const [comentarios, setComentarios] = useState([]);

  useEffect(() => {
    const ref = PublicacionesService.listenPublicacion(id, (pub) => {
      setPublicacion(pub || null);
      if (pub?.comentarios) {
        const arr = Object.values(pub.comentarios).sort(
          (a, b) => a.fechaCreacion - b.fechaCreacion
        );
        setComentarios(arr);
      } else {
        setComentarios([]);
      }
      setLoading(false);
    });

    return () => ref.off();
  }, [id]);

  const darLike = async () => {
    try {
      await PublicacionesService.darLike(id);
    } catch (err) {
      console.error("Error dando like:", err);
    }
  };

  const enviarComentario = async () => {
    if (comentario.trim().length === 0) return;

    try {
      await PublicacionesService.agregarComentario(id, {
        contenido: comentario,
        nombreUsuario: user.displayName || "Anónimo"
      });
      setComentario("");
    } catch (err) {
      console.error("Error enviando comentario:", err);
    }
  };

  if (loading || !publicacion) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={tema.colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: tema.colors.background }]}>
      
      {/* TITULO */}
      <Text style={styles.title}>{publicacion.titulo}</Text>
      <Text style={styles.autor}>por {publicacion.nombreUsuario}</Text>

      {/* MEDIA */}
      {publicacion.media && publicacion.media[0] && (
        <Image
          source={{ uri: publicacion.media[0].url }}
          style={styles.image}
        />
      )}

      {/* CONTENIDO */}
      <Text style={styles.content}>{publicacion.contenido}</Text>

      {/* ACCIONES */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.action} onPress={darLike}>
          <Ionicons name="heart-outline" size={22} color="#fff" />
          <Text style={styles.actionText}>
            {publicacion.likes || 0}
          </Text>
        </TouchableOpacity>

        <View style={styles.action}>
          <Ionicons name="chatbubble-outline" size={22} color="#fff" />
          <Text style={styles.actionText}>
            {comentarios.length}
          </Text>
        </View>
      </View>

      {/* COMENTARIOS */}
      <Text style={styles.section}>Comentarios</Text>

      {comentarios.length === 0 ? (
        <Text style={styles.noComments}>No hay comentarios aún.</Text>
      ) : (
        comentarios.map((c) => (
          <View key={c.id} style={styles.commentItem}>
            <Text style={styles.commentUser}>{c.nombreUsuario}</Text>
            <Text style={styles.commentText}>{c.contenido}</Text>
          </View>
        ))
      )}

      {/* INPUT PARA COMENTAR */}
      <View style={styles.commentBox}>
        <TextInput
          style={styles.input}
          placeholder="Escribe un comentario..."
          placeholderTextColor="#999"
          value={comentario}
          onChangeText={setComentario}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={enviarComentario}>
          <Ionicons name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4
  },
  autor: { color: tema.colors.textSecondary, marginBottom: 12 },

  image: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    marginBottom: 16
  },

  content: { color: '#ccc', fontSize: 16, marginBottom: 20 },

  actions: {
    flexDirection: 'row',
    marginBottom: 20
  },
  action: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  actionText: { color: '#fff', marginLeft: 8, fontSize: 16 },

  section: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 10
  },

  noComments: { color: tema.colors.textSecondary, marginBottom: 12 },

  commentItem: {
    backgroundColor: tema.colors.cardLight,
    padding: 12,
    borderRadius: 10,
    marginBottom: 10
  },
  commentUser: {
    color: '#fff',
    fontWeight: '700',
    marginBottom: 4
  },
  commentText: { color: tema.colors.textSecondary },

  commentBox: {
    flexDirection: 'row',
    marginTop: 8,
    alignItems: 'center'
  },
  input: {
    flex: 1,
    backgroundColor: '#1f1f1f',
    color: '#fff',
    padding: 12,
    borderRadius: 10,
    marginRight: 10
  },
  sendBtn: {
    backgroundColor: tema.colors.accent,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  }
});
