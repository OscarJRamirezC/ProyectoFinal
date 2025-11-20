import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, ActivityIndicator, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import miTema from './tema';
import { AuthProvider, useAuth } from './contextos/AuthContext';

// Pantallas
import PantallaInicio from './pantallas/PantallaInicio';
import PantallaComunidades from './pantallas/PantallaComunidades';
import PantallaBuscar from './pantallas/PantallaBuscar';
import PantallaPerfil from './pantallas/PantallaPerfil';
import PantallaConfiguraciones from './pantallas/PantallaConfiguraciones';
import PantallaCrearPublicacion from './pantallas/PantallaCrearPublicacion';
import PantallaLogin from './pantallas/PantallaLogin';
import PantallaRegistro from './pantallas/PantallaRegistro';
import PantallaComunidad from './pantallas/PantallaComunidad';
import PantallaNotificaciones from './pantallas/PantallaNotificaciones';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        // Estilo de la barra de pestañas (Tab Bar)
        tabBarStyle: Platform.OS === "web"
          ? {
            backgroundColor: miTema.colors.tabBarBackground,
            borderTopWidth: 1,
            borderTopColor: miTema.colors.border,
            height: 70,
            paddingBottom: 8,
            paddingTop: 8,
            // Estilos fijos para la web
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 10,
            elevation: 5,
          }
          : {
            backgroundColor: miTema.colors.tabBarBackground,
            borderTopWidth: 0,
            height: 70,
            paddingBottom: 8,
            paddingTop: 8,
            elevation: 5,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.2,
            shadowRadius: 3,
          },

        tabBarActiveTintColor: miTema.colors.accent,
        tabBarInactiveTintColor: miTema.colors.textSecondary,
        tabBarLabelStyle: { fontSize: 11 },

        tabBarIcon: ({ color, focused, size }) => {
          let iconName;
          let IconComponent = Ionicons;

          switch (route.name) {
            case 'Inicio':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Comunidades':
              iconName = focused ? 'account-group' : 'account-group-outline';
              IconComponent = MaterialCommunityIcons;
              break;
            case 'Buscar':
              iconName = focused ? 'search' : 'search-outline';
              break;
            case 'Perfil':
              iconName = focused ? 'person' : 'person-outline';
              break;
            case 'Ajustes':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
            default:
              return null;
          }

          return <IconComponent name={iconName} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Inicio" component={PantallaInicio} />
      <Tab.Screen name="Comunidades" component={PantallaComunidades} />
      <Tab.Screen name="Buscar" component={PantallaBuscar} />
      <Tab.Screen name="Perfil" component={PantallaPerfil} />
      <Tab.Screen name="Ajustes" component={PantallaConfiguraciones} />
    </Tab.Navigator>
  );
}

function Navigation() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={[styles.center, { flex: 1, backgroundColor: miTema.colors.background }]}>
        <ActivityIndicator size="large" color={miTema.colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={PantallaLogin} options={{ headerShown: false }} />
            <Stack.Screen name="Registro" component={PantallaRegistro} options={{ headerShown: false }} />
          </>
        ) : (
          <>
            {/* Tabs principales */}
            <Stack.Screen name="MainTabs" component={Tabs} options={{ headerShown: false }} />

            {/* Corregido el nombre de la ruta para 'DetallePublicacion' */}

            <Stack.Screen name="Comunidad" component={PantallaComunidad} options={{ title: 'Comunidad' }} />
            <Stack.Screen name="CrearPublicacion" component={PantallaCrearPublicacion} options={{ title: 'Nueva Publicación' }} />
            <Stack.Screen name="Notificaciones" component={PantallaNotificaciones} options={{ title: 'Notificaciones' }} />
          </>
        )}
      </Stack.Navigator>

      <StatusBar style="light" />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Navigation />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center', alignItems: 'center' },
});