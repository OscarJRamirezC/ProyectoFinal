import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import ComunidadService from '../servicios/servicioComunidad';
import { useAuth } from '../contextos/AuthContext';

export default function PantallaCrearComunidad({ navigation }) {
  const { user } = useAuth();
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const crear = async () => {
    if (!user) return Alert.alert('Debes iniciar sesión');
    if (!nombre) return Alert.alert('Ingrese un nombre de comunidad');
    try {
      const id = await ComunidadService.crearComunidad({ nombre, descripcion, creadorId: user.uid });
      Alert.alert('Comunidad creada', 'ID: ' + id);
      navigation.goBack();
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo crear la comunidad');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nombre</Text>
      <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />
      <Text style={styles.label}>Descripción</Text>
      <TextInput style={[styles.input, { height: 100 }]} value={descripcion} onChangeText={setDescripcion} multiline />
      <Button title="Crear comunidad" onPress={crear} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  label: { marginTop: 8, marginBottom: 4 },
  input: { backgroundColor: '#111', color: '#fff', padding: 8, borderRadius: 6 }
});
