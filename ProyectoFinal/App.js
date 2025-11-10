import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, Image, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import miTema from './tema';
import { AuthProvider, useAuth } from './contextos/AuthContext';

// Pantallas (archivos en /screens)
import PantallaInicio from './pantallas/PantallaInicio';
import PantallaComunidades from './pantallas/PantallaComunidades';
import PantallaBuscar from './pantallas/PantallaBuscar';
import PantallaPerfil from './pantallas/PantallaPerfil';
import PantallaConfiguraciones from './pantallas/PantallaConfiguraciones';
import PantallaCrearPublicacion from './pantallas/PantallaCrearPublicacion';
import PantallaLogin from './pantallas/PantallaLogin';
import PantallaRegistro from './pantallas/PantallaRegistro';
import PantallaDescubrir from './pantallas/PantallaDescubrir';
import PantallaComunidad from './pantallas/PantallaComunidad';
import PantallaPublicacionDetalle from './pantallas/PantallaPublicacionDetalle';
import PantallaCrearComunidad from './pantallas/PantallaCrearComunidad';
import PantallaEditarPerfil from './pantallas/PantallaEditarPerfil';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: miTema.colors.tabBarBackground,
          borderTopWidth: 0,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          elevation: 0,
          borderTopColor: 'transparent',
        },
        tabBarActiveTintColor: miTema.colors.accent,
        tabBarInactiveTintColor: miTema.colors.textSecondary,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          if (route.name === 'Comunidades') {
            return <MaterialCommunityIcons name="account-group-outline" size={24} color={color} />;
          } else if (route.name === 'Buscar') {
            return <Ionicons name="search" size={24} color={color} />;
          } else if (route.name === 'Inicio') {
            return <Ionicons name="home-outline" size={24} color={color} />;
          } else if (route.name === 'Perfil') {
            return <Ionicons name="person-outline" size={24} color={color} />;
          } else if (route.name === 'Ajustes') {
            return <Ionicons name="settings-outline" size={24} color={color} />;
          }
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        }
      })}
    >
      <Tab.Screen name="Comunidades" component={PantallaComunidades} />
      <Tab.Screen name="Buscar" component={PantallaBuscar} />
      <Tab.Screen name="Inicio" component={PantallaInicio} />
      <Tab.Screen name="Perfil" component={PantallaPerfil} />
  <Tab.Screen name="Ajustes" component={PantallaConfiguraciones} />
    </Tab.Navigator>
  );
}

function Navigation() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={miTema.colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!user ? (
          // Rutas de autenticación
          <>
            <Stack.Screen name="Login" component={PantallaLogin} options={{ headerShown: false }} />
            <Stack.Screen name="Registro" component={PantallaRegistro} options={{ headerShown: false }} />
          </>
        ) : (
          // Rutas de la aplicación
          <>
            <Stack.Screen
              name="MainTabs"
              component={Tabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen name="Descubrir" component={PantallaDescubrir} options={{ title: 'Descubrir comunidades' }} />
            <Stack.Screen name="Comunidad" component={PantallaComunidad} options={{ title: 'Comunidad' }} />
            <Stack.Screen name="PublicacionDetalle" component={PantallaPublicacionDetalle} options={{ title: 'Publicación' }} />
            <Stack.Screen name="CrearComunidad" component={PantallaCrearComunidad} options={{ title: 'Crear comunidad' }} />
            <Stack.Screen name="EditarPerfil" component={PantallaEditarPerfil} options={{ title: 'Editar perfil' }} />
            <Stack.Screen
              name="CrearPublicacion"
              component={PantallaCrearPublicacion}
              options={{ title: 'Crear publicación' }}
            />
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

const styles = StyleSheet.create({});
