import React from 'react';
import { View, Text, StyleSheet, Button, Alert } from 'react-native';
import tema, { colores } from '../tema';
import { auth } from '../config/firebaseClient';
import { useAuth } from '../contextos/AuthContext';

export default function PantallaAjustes({ navigation }) {
  const { user, setUser } = useAuth();

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Deseas cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          try {
            await auth().signOut();
            // Ensure local auth state is cleared immediately so UI updates even if onAuthStateChanged
            // is delayed or not available in the current environment.
            try { setUser(null); } catch (e) { /* ignore if not available */ }
          } catch (e) {
            console.error('Error signing out', e);
            Alert.alert('Error', 'No se pudo cerrar sesión. Intenta de nuevo.');
          }
        }
      }
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colores.fondo }]}> 
      <Text style={styles.titulo}>Ajustes</Text>
      <Text style={styles.item}>Notificaciones</Text>
      <Text style={styles.item}>Privacidad</Text>
      <Text style={styles.item}>Cuenta</Text>
      <View style={styles.logoutContainer}>
        <Button title="Cerrar sesión" onPress={handleLogout} color={tema.colors.primary} />
      </View>
      <Text style={styles.userText}>{user?.email ? `Sesión iniciada como: ${user.email}` : 'No hay usuario autenticado'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  titulo: { color: tema.colors.text, fontSize: 20, fontWeight: '700', marginBottom: 12 },
  item: { color: tema.colors.textSecondary, marginVertical: 8 },
  logoutContainer: { marginTop: 24, width: '60%' },
  userText: { color: tema.colors.textSecondary, marginTop: 12 }
});
