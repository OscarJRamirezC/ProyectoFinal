import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, FlatList, TextInput, Button, ActivityIndicator, Alert } from 'react-native';
import tema from '../tema';
import PublicacionesService from '../servicios/servicioPublicaciones';
import { auth } from '../config/firebaseClient';

export default function PantallaPublicacionDetalle({ route }) {
  const { id } = route.params || {};
  const [publicacion, setPublicacion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comentario, setComentario] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const pub = await PublicacionesService.obtenerPublicacion(id);
        if (mounted) setPublicacion(pub);
      } catch (e) {
        console.error(e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  const handleLike = async () => {
    try {
      await PublicacionesService.darLike(id);
      const updated = await PublicacionesService.obtenerPublicacion(id);
      setPublicacion(updated);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo registrar el like');
    }
  };

  const enviarComentario = async () => {
    const user = auth().currentUser;
    if (!user) return Alert.alert('Debes iniciar sesión para comentar');
    if (!comentario.trim()) return;

    try {
      await PublicacionesService.agregarComentario(id, { contenido: comentario });
      const updated = await PublicacionesService.obtenerPublicacion(id);
      setPublicacion(updated);
      setComentario('');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo agregar el comentario');
    }
  };

  if (loading) return <ActivityIndicator />;
  if (!publicacion) return <Text style={{ padding: 12 }}>Publicación no encontrada</Text>;

  const media = publicacion.media || [];

  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}> 
      <Text style={styles.titulo}>{publicacion.titulo}</Text>
      {media.length > 0 && (
        <FlatList
          data={media}
          horizontal
          keyExtractor={(item, idx) => idx.toString()}
          renderItem={({ item }) => <Image source={{ uri: item }} style={styles.imagen} />}
        />
      )}
      <Text style={styles.contenido}>{publicacion.contenido}</Text>

      <View style={{ marginTop: 12 }}>
        <Button title={`Like (${publicacion.likes || 0})`} onPress={handleLike} />
      </View>

      <View style={{ marginTop: 12 }}>
        <Text style={{ color: tema.colors.textSecondary, marginBottom: 6 }}>Comentarios</Text>
        {publicacion.comentarios && publicacion.comentarios.length > 0 ? (
          publicacion.comentarios.map(c => (
            <View key={c.id || c.usuarioId + c.fechaCreacion} style={{ marginBottom: 8 }}>
              <Text style={{ color: tema.colors.text, fontWeight: '600' }}>{c.nombreUsuario}</Text>
              <Text style={{ color: tema.colors.textSecondary }}>{c.contenido}</Text>
            </View>
          ))
        ) : (
          <Text style={{ color: tema.colors.textSecondary }}>Sé el primero en comentar</Text>
        )}
      </View>

      <View style={{ marginTop: 12 }}>
        <TextInput placeholder="Escribe un comentario..." value={comentario} onChangeText={setComentario} style={{ backgroundColor: '#222', color: '#fff', padding: 8, borderRadius: 6 }} />
        <Button title="Enviar" onPress={enviarComentario} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  titulo: { color: tema.colors.text, fontSize: 20, fontWeight: '700', marginBottom: 12 },
  imagen: { width: 300, height: 220, borderRadius: 8, marginRight: 8 },
  contenido: { color: tema.colors.textSecondary, marginTop: 12 }
});