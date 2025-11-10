import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import tema from '../tema';

export default function PantallaDescubrir() {
  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}> 
      <Text style={styles.titulo}>Descubrir comunidades</Text>
      <Text style={styles.item}>Explora nuevas comunidades y juegos</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  titulo: { color: tema.colors.text, fontSize: 20, fontWeight: '700', marginBottom: 12 },
  item: { color: tema.colors.textSecondary }
});