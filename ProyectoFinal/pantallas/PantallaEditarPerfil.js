import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, Image } from 'react-native';
import UserService from '../servicios/servicioUsuarios';
import { useAuth } from '../contextos/AuthContext';

export default function PantallaEditarPerfil() {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState(null);

  const guardar = async () => {
    try {
      await UserService.actualizarPerfil(user.uid, { displayName, bio });
      if (avatar) {
        await UserService.subirAvatar(user.uid, avatar);
      }
      Alert.alert('Perfil actualizado');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo actualizar el perfil');
    }
  };

  // Note: for picking an image you'd integrate react-native-image-picker or Expo ImagePicker.
  // Here we keep a placeholder for a future integration.

  return (
    <View style={styles.container}>
      <Text>Editar perfil</Text>
      <Text>Nombre</Text>
      <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} />
      <Text>Bio</Text>
      <TextInput style={[styles.input, { height: 80 }]} value={bio} onChangeText={setBio} multiline />
      {avatar && <Image source={{ uri: avatar.uri }} style={{ width: 100, height: 100 }} />}
      <Button title="Guardar" onPress={guardar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  input: { backgroundColor: '#111', color: '#fff', padding: 8, borderRadius: 6, marginBottom: 12 }
});
