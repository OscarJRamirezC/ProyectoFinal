import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image } from 'react-native';
import tema from '../tema';

export default function PantallaComunidades({ navigation }) {
  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}> 
      <Text style={styles.titulo}>Foro Gamer</Text>
      <ScrollView style={{ width: '100%' }} contentContainerStyle={{ padding: 16 }}>
        <View style={styles.card}>
          <Image source={{ uri: 'https://upload.wikimedia.org/wikipedia/en/8/8e/Overwatch_2_cover_art.jpg' }} style={styles.featureImage} />
          <Text style={styles.cardTitle}>Publicaciones destacadas</Text>
          <Text style={styles.cardText}>Aquí hay una publicación de ejemplo con imagen y reacciones visibles.</Text>
        </View>

        <View style={styles.cardSmallRow}>
          <TouchableOpacity style={styles.smallCard} onPress={() => navigation.navigate('Comunidad', { id: 'c1', nombre: 'Overwatch' })}>
            <Image source={{ uri: 'https://upload.wikimedia.org/wikipedia/en/8/8e/Overwatch_2_cover_art.jpg' }} style={styles.smallThumb} />
            <Text style={styles.smallCardText}>Overwatch</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.smallCard} onPress={() => navigation.navigate('Comunidad', { id: 'c2', nombre: 'Mario' })}>
            <Image source={{ uri: 'https://upload.wikimedia.org/wikipedia/en/0/0b/Super_Mario_Bros._Wonder_cover.jpg' }} style={styles.smallThumb} />
            <Text style={styles.smallCardText}>Mario</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CrearPublicacion')}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>+</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  titulo: { color: tema.colors.accent, fontSize: 22, fontWeight: '800', margin: 16 },
  card: { backgroundColor: tema.colors.surface, padding: 14, borderRadius: 12, marginBottom: 12, marginHorizontal: 0 },
  cardTitle: { color: tema.colors.text, fontWeight: '700', marginBottom: 6 },
  cardText: { color: '#cbd6e4' },
  featureImage: { width: '100%', height: 140, borderRadius: 10, marginBottom: 10 },
  cardSmallRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  smallCard: { flex: 1, backgroundColor: '#121317', marginHorizontal: 6, padding: 12, borderRadius: 10, alignItems: 'center' },
  smallThumb: { width: 64, height: 64, borderRadius: 8, marginBottom: 8 },
  smallCardText: { color: '#9fb7cf' },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: tema.colors.primary, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 6 },
});