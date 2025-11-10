import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import tema from '../tema';

export default function PantallaPerfil({ navigation }) {
  // Datos de ejemplo
  const usuario = {
    nombre: 'ProGamer123',
    avatar: { uri: 'https://cdn.akamai.steamstatic.com/steamcommunity/public/images/avatars/xx/xxxx.jpg' },
    seguidores: 1200,
    siguiendo: 300,
    juegosFavoritos: ['Baldur\'s Gate 3', 'Elden Ring']
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}> 
      <View style={styles.header}>
        <Image source={usuario.avatar} style={styles.avatar} />
        <View>
          <Text style={styles.nombre}>{usuario.nombre}</Text>
          <Text style={styles.meta}>{usuario.seguidores} seguidores · {usuario.siguiendo} siguiendo</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Juegos favoritos</Text>
        {usuario.juegosFavoritos.map((j, idx) => (
          <Text key={idx} style={styles.item}>{j}</Text>
        ))}
      </View>

      <TouchableOpacity style={styles.editar} onPress={() => navigation.navigate('Ajustes')}>
        <Text style={{ color: '#fff' }}>Editar perfil</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginRight: 12 },
  nombre: { color: tema.colors.text, fontSize: 20, fontWeight: '800' },
  meta: { color: tema.colors.textSecondary },
  section: { marginTop: 12 },
  sectionTitle: { color: tema.colors.text, fontWeight: '700', marginBottom: 8 },
  item: { color: tema.colors.textSecondary, marginBottom: 6 },
  editar: { marginTop: 20, backgroundColor: tema.colors.primary, padding: 12, borderRadius: 8, alignItems: 'center' }
});