import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  Dimensions, 
} from 'react-native';
import { useAuth } from '../contextos/AuthContext';
import miTema from '../tema';


export default function PantallaLogin({ navigation }) {
  const { login: loginContext } = useAuth();
    
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!email || !password) {
      Alert.alert("Campos incompletos", "Por favor, complete todos los campos.");
      return;
    }

    try {
      setLoading(true);
      
      await loginContext(email, password); 
      
      console.log("Inicio de sesión exitoso. El cambio de pantalla lo manejará App.js.");
      
    } catch (e) {
      console.error("Error de autenticación:", e);
      const message = e.message || "Credenciales inválidas o error de conexión.";
      Alert.alert("Error iniciando sesión", message);
    } finally {
      setLoading(false);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate("Registro"); 
  }

  // Dimensiones (Ajustadas para mejor legibilidad)
  const CARD_WIDTH = Dimensions.get('window').width > 400 ? 380 : 320; 
  const INPUT_HEIGHT = 48;

  return (
    <View style={styles.outerContainer}>
        {/* Título principal del App (superior) */}
        <Text style={styles.appTitle}>Respawn Chat</Text>

        {/* Tarjeta principal de Login */}
        <View style={[styles.loginCard, { width: CARD_WIDTH }]}>
            
            {/* Título del formulario */}
            <Text style={styles.title}>Iniciar Sesión</Text>

            {/* Campo Correo Electrónico */}
            <Text style={styles.label}>Correo Electrónico</Text>
            <TextInput
              placeholder="ejemplo@correo.com"
              placeholderTextColor={miTema.colors.textSecondary}
              style={[styles.input, { height: INPUT_HEIGHT }]}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            {/* Campo Contraseña */}
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              placeholder="••••••••"
              placeholderTextColor={miTema.colors.textSecondary}
              style={[styles.input, { height: INPUT_HEIGHT }]}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {/* Botón Iniciar Sesión */}
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: miTema.colors.accent }]} 
              onPress={login}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.buttonText}>Iniciar Sesión</Text>
              )}
            </TouchableOpacity>

            {/* ENLACE DE REGISTRO */}
            <TouchableOpacity onPress={navigateToRegister} style={styles.registerLinkContainer}>
              <Text style={styles.createAccountLink}>
                Crear cuenta
              </Text>
            </TouchableOpacity>
            
        </View>

        {/* Contenedor del Logo Inferior */}
        <View style={styles.logoContainer}>
            <Image
                // Esta URL es un placeholder, reemplázala por tu logo real
                source={{ uri: 'https://i.ibb.co/rfyf86CX/imagen-2025-11-20-130429834.png' }}
                style={styles.logoImage}
                resizeMode="contain"
            />
        </View>

        {/* Enlaces de pie de página */}
        <View style={styles.footerContainer}>
            {/* Estas rutas deben existir en tu Stack principal para funcionar */}
            <TouchableOpacity onPress={() => console.log("Navegar a Soporte")}>
                <Text style={styles.footerLink}>Soporte técnico</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => console.log("Navegar a Términos")}>
                <Text style={styles.footerLink}>términos y condiciones</Text>
            </TouchableOpacity>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
    outerContainer: {
        flex: 1, 
        alignItems: 'center', 
        backgroundColor: miTema.colors.background,
        justifyContent: 'center',
    },
    appTitle: {
        color: miTema.colors.text,
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 30,
    },
    loginCard: {
        backgroundColor: miTema.colors.card, 
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
        borderWidth: 1,
        borderColor: miTema.colors.cardLight,
    },
    title: {
        color: miTema.colors.text,
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 20,
        textAlign: 'center',
    },
    label: {
        color: miTema.colors.textSecondary,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 5,
        paddingLeft: 2,
    },
    input: {
        backgroundColor: miTema.colors.cardLight,
        color: miTema.colors.text,
        paddingHorizontal: 15,
        marginBottom: 15,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: miTema.colors.cardLight,
    },
    button: {
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
        shadowColor: miTema.colors.accent,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
        elevation: 6,
    },
    buttonText: { 
        color: "#FFF", 
        fontWeight: "700",
        fontSize: 16,
    },
    registerLinkContainer: {
        marginTop: 15,
        alignItems: 'center',
    },
    createAccountLink: {
        color: miTema.colors.link,
        fontSize: 14,
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
    logoContainer: {
        marginTop: 30,
        backgroundColor: miTema.colors.card,
        borderRadius: 12,
        padding: 8,
    },
    logoImage: {
        width: 150,
        height: 60,
    },
    footerContainer: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
    },
    footerLink: {
        color: miTema.colors.textSecondary,
        fontSize: 11,
        fontWeight: '500',
    }
});