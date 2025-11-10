import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import tema from '../tema';

export default function PantallaInicio({ navigation }) {
  // Imágenes estáticas de ejemplo (evita depender de servicios externos)
  const juegos = [
    { id: 1, nombre: 'Overwatch 2', imagen: { uri: 'https://upload.wikimedia.org/wikipedia/en/8/8e/Overwatch_2_cover_art.jpg' } },
    { id: 2, nombre: 'God of War', imagen: { uri: 'https://upload.wikimedia.org/wikipedia/en/a/a7/God_of_War_4_cover.jpg' } },
    { id: 3, nombre: 'Hollow Knight', imagen: { uri: 'https://upload.wikimedia.org/wikipedia/en/2/28/Hollow_Knight_cover_art.jpg' } }
  ];

  // Publicación de prueba
  const [post, setPost] = useState({
    id: 'p1',
    comunidad: 'Overwatch',
    autor: 'SuperKratos',
    titulo: 'OW2 - Torneo semanal',
    cuerpo: 'Buscamos jugadores para formar un equipo competitivo. Dejar rol y horario disponible.',
    imagen: { uri: 'https://upload.wikimedia.org/wikipedia/en/8/8e/Overwatch_2_cover_art.jpg' },
    likes: 32400,
    comentarios: 260,
    liked: false,
  });

  function toggleLike() {
    setPost(prev => ({ ...prev, liked: !prev.liked, likes: prev.liked ? prev.likes - 1 : prev.likes + 1 }));
  }

  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}> 
      <ScrollView style={styles.scroll}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Tus Comunidades</Text>
            <Text style={styles.headerSubtitle}>Foro Gamer</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity 
              style={styles.notificationButton}
              onPress={() => navigation.navigate('Notificaciones')}>
              <Ionicons name="notifications-outline" size={24} color={tema.colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Publicaciones Destacadas</Text>
          <View style={styles.gameCard}>
            {/* Publicación de prueba */}
            <View style={styles.postHeader}>
              <Text style={styles.postCommunity}>{post.comunidad}</Text>
              <Text style={styles.postAuthor}>• {post.autor}</Text>
            </View>
            <Text style={styles.postTitle}>{post.titulo}</Text>
            <Image source={post.imagen} style={styles.postImage} defaultSource={require('../assets/icon.png')} />
            <Text style={styles.postBody}>{post.cuerpo}</Text>
            <View style={styles.postActions}>
              <TouchableOpacity style={styles.action} onPress={toggleLike}>
                <Ionicons name={post.liked ? 'heart' : 'heart-outline'} size={20} color={post.liked ? '#EF4444' : tema.colors.text} />
                <Text style={styles.actionText}> {post.likes.toLocaleString()}</Text>
              </TouchableOpacity>
              <View style={styles.action}>
                <Ionicons name="chatbubble-outline" size={20} color={tema.colors.text} />
                <Text style={styles.actionText}> {post.comentarios}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Equipos competitivos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gamesScroll}>
            {juegos.map(juego => (
              <TouchableOpacity key={juego.id} style={styles.gameItem}>
                <View style={styles.gameImageContainer}>
                  <Image source={juego.imagen} style={styles.gameImage} defaultSource={require('../assets/icon.png')} />
                </View>
                <Text style={styles.gameName}>{juego.nombre}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('CrearPublicacion')}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tema.colors.background,
  },
  scroll: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: tema.colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: tema.colors.textSecondary,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: tema.colors.cardLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: tema.colors.text,
    marginBottom: 12,
  },
  gameCard: {
    backgroundColor: tema.colors.cardLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  gamesScroll: {
    marginTop: 8,
    marginLeft: -8,
  },
  gameItem: {
    marginHorizontal: 8,
    alignItems: 'center',
    width: 120,
  },
  gameImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: tema.colors.cardLight,
    marginBottom: 8,
    overflow: 'hidden',
  },
  gameImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  gameName: {
    fontSize: 14,
    color: tema.colors.text,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: tema.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  postCommunity: { color: tema.colors.textSecondary, fontWeight: '700', marginRight: 8 },
  postAuthor: { color: tema.colors.textSecondary },
  postTitle: { color: tema.colors.text, fontWeight: '800', fontSize: 16, marginBottom: 8 },
  postImage: { width: '100%', height: 160, borderRadius: 10, marginBottom: 8 },
  postBody: { color: '#d1d9e6', marginBottom: 8 },
  postActions: { flexDirection: 'row', alignItems: 'center' },
  action: { flexDirection: 'row', alignItems: 'center', marginRight: 18 },
  actionText: { color: tema.colors.text, marginLeft: 6 },
});