import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';
import tema from '../tema';

export default function PantallaBuscar({ navigation }) {
  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}> 
      <Text style={styles.titulo}>Buscar</Text>
      <View style={styles.searchBox}>
        <TextInput placeholder="Buscar comunidades o publicaciones" placeholderTextColor="#7a8694" style={styles.input} />
      </View>
      {/* Resultado de ejemplo */}
      <TouchableOpacity style={styles.resultCard} onPress={() => navigation.navigate('PublicacionDetalle')}>
        <Image source={{ uri: 'https://upload.wikimedia.org/wikipedia/en/8/8e/Overwatch_2_cover_art.jpg' }} style={styles.resultThumb} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.resultTitle}>Torneo semanal - Overwatch 2</Text>
          <Text style={styles.resultMeta}>Comunidad · 120 likes</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Inicio')}>
        <Text style={{ color: '#fff' }}>Volver al inicio</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18 },
  titulo: { color: tema.colors.accent, fontSize: 22, fontWeight: '700', marginBottom: 12 },
  searchBox: { backgroundColor: tema.colors.surface, padding: 10, borderRadius: 12 },
  input: { color: tema.colors.text },
  button: { marginTop: 16, backgroundColor: tema.colors.primary, padding: 12, borderRadius: 10, alignItems: 'center' },
  resultCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: tema.colors.card, padding: 12, borderRadius: 10, marginTop: 14 },
  resultThumb: { width: 72, height: 72, borderRadius: 8 },
  resultTitle: { color: tema.colors.text, fontWeight: '700' },
  resultMeta: { color: tema.colors.textSecondary, marginTop: 4 },
});