import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import tema from '../tema';
import servicioUsuarios from '../servicios/servicioUsuarios';

export default function PantallaRegistro({ navigation }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);


  const registrar = async () => {
    if (!username.trim() || !email.trim() || !password) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    try {
      setLoading(true);
      
      const user = await servicioUsuarios.registrarUsuario(email, password, username);


    } catch (e) {
      console.error('Error registrando:', e);
      const code = (e && e.code) || '';
      if (code === 'auth/email-already-in-use') {
        Alert.alert('Error', 'Este email ya está registrado');
      } else {
        Alert.alert('Error', 'No se pudo crear la cuenta');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: tema.colors.background }]}>
      <Text style={styles.title}>Crear cuenta</Text>

      {/* ELIMINAMOS EL BLOQUE DE SELECCIÓN DE AVATAR */}

      <TextInput
        placeholder="Nombre de usuario"
        placeholderTextColor={tema.colors.textSecondary}
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Email"
        placeholderTextColor={tema.colors.textSecondary}
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Contraseña"
        placeholderTextColor={tema.colors.textSecondary}
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TextInput
        placeholder="Confirmar contraseña"
        placeholderTextColor={tema.colors.textSecondary}
        style={styles.input}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={registrar} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Registrarse</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 12 }}>
        <Text style={{ color: tema.colors.textSecondary, textAlign: 'center' }}>¿Ya tienes cuenta? Inicia sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, justifyContent: 'center' }, 
  title: { fontSize: 26, fontWeight: '700', color: tema.colors.text, marginBottom: 18, textAlign: 'center' },
  input: {
    backgroundColor: tema.colors.cardLight,
    padding: 12,
    borderRadius: 10,
    color: tema.colors.text,
    marginBottom: 12
  },
  button: {
    backgroundColor: tema.colors.accent,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6
  },
  buttonText: { color: '#fff', fontWeight: '700' }
});