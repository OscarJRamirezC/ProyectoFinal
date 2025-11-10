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
import { auth, firestore } from '../config/firebaseClient';
import { colores } from '../tema';

const PantallaRegistro = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegistro = async () => {
    if (!username || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      // Crear usuario en Authentication
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      
      // Actualizar perfil del usuario
      await userCredential.user.updateProfile({
        displayName: username
      });

      // Crear documento de usuario en Firestore con campos específicos para gamers
      await firestore().collection('usuarios').doc(userCredential.user.uid).set({
        username,
        email,
        fechaCreacion: firestore.FieldValue.serverTimestamp(),
        // Campos específicos para red social de gaming
        juegosFavoritos: [],
        comunidades: [],
        plataformasPreferidas: [],
        generosFavoritos: [],
        nivelExperiencia: 'Novato',
        biografia: '',
        discordUsername: '',
        steamId: '',
        xboxGamertag: '',
        psnId: '',
        nintendoFriendCode: '',
        seguidores: [],
        siguiendo: [],
        logrosDesbloqueados: [],
        reputacion: 0,
        ultimaConexion: firestore.FieldValue.serverTimestamp()
      });

      // La navegación se manejará automáticamente por el AuthContext
    } catch (error) {
      console.error(error);
      Alert.alert(
        'Error',
        error.code === 'auth/email-already-in-use'
          ? 'Este email ya está registrado'
          : 'Error al crear la cuenta'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Crear Cuenta</Text>

      <TextInput
        style={styles.input}
        placeholder="Nombre de usuario"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TextInput
        style={styles.input}
        placeholder="Confirmar contraseña"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />

      <TouchableOpacity 
        style={styles.boton}
        onPress={handleRegistro}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.textoBoton}>Registrarse</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={() => navigation.navigate('Login')}
        style={styles.botonSecundario}
      >
        <Text style={styles.textoSecundario}>¿Ya tienes cuenta? Inicia sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: colores.fondo,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colores.texto,
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    backgroundColor: colores.fondoClaro,
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    color: colores.texto,
  },
  boton: {
    backgroundColor: colores.primario,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  textoBoton: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botonSecundario: {
    marginTop: 20,
    padding: 10,
  },
  textoSecundario: {
    color: colores.primario,
    textAlign: 'center',
  },
});

export default PantallaRegistro;