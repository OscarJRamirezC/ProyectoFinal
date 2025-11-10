import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert, ScrollView } from 'react-native';
import tema from '../tema';
import PublicacionesService from '../servicios/servicioPublicaciones';

export default function PantallaCrearPublicacion({ navigation }) {
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [media, setMedia] = useState([]); // array of { uri, name }

  // dynamic image picker import so app won't crash if not installed
  const pickImage = async () => {
    let ImagePicker = null;
    try {
      ImagePicker = require('expo-image-picker');
    } catch (e) {
      console.warn('expo-image-picker no disponible, pasa URLs remotas en datos.media');
    }

    if (!ImagePicker) return Alert.alert('No hay selector de imágenes instalado.');

    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.All, quality: 0.8 });
      if (!res.cancelled) {
        setMedia(prev => [...prev, { uri: res.uri, name: `media_${Date.now()}` }]);
      }
    } catch (e) {
      console.error('Error picking image', e);
    }
  };

  const handleCrear = async () => {
    if (!titulo && !contenido && media.length === 0) {
      Alert.alert('Completa los campos o añade media');
      return;
    }

    try {
      await PublicacionesService.crearPublicacion({
        titulo,
        contenido,
        media
      });

      Alert.alert('Listo', 'Publicación creada');
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', error.message || 'No se pudo crear la publicación');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: tema.colors.background }]}> 
      <Text style={styles.titulo}>Crear Publicación</Text>
      <TextInput style={styles.input} placeholder="Título" value={titulo} onChangeText={setTitulo} />
      <TextInput style={[styles.input, { height: 140 }]} placeholder="Contenido" value={contenido} onChangeText={setContenido} multiline />

      <View style={{ marginVertical: 8 }}>
        {media.map((m, idx) => (
          <Image key={idx} source={{ uri: m.uri }} style={{ width: 120, height: 120, marginRight: 8, marginTop: 8 }} />
        ))}
      </View>

      <TouchableOpacity style={[styles.boton, { marginBottom: 8 }]} onPress={pickImage}>
        <Text style={{ color: '#fff' }}>Agregar imagen/video</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.boton} onPress={handleCrear}>
        <Text style={{ color: '#fff' }}>Crear</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  titulo: { color: tema.colors.text, fontSize: 20, fontWeight: '700', marginBottom: 12 },
  input: { backgroundColor: tema.colors.surface, padding: 12, borderRadius: 8, color: tema.colors.text, marginBottom: 12 },
  boton: { backgroundColor: tema.colors.primary, padding: 12, borderRadius: 8, alignItems: 'center' }
});