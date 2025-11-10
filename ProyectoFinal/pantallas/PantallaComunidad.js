import React, { useEffect, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import ComunidadService from '../servicios/servicioComunidad';
import PublicacionesService from '../servicios/servicioPublicaciones';
import PublicacionItem from '../components/PublicacionItem';
import { useAuth } from '../contextos/AuthContext';

export default function PantallaComunidad({ route }) {
  const { comunidadId } = route.params || {};
  const [comunidad, setComunidad] = useState(null);
  const [publicaciones, setPublicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const c = await ComunidadService.obtenerComunidad(comunidadId);
        if (mounted) setComunidad(c);
        const pubs = await ComunidadService.obtenerPublicacionesComunidad(comunidadId);
        if (mounted) setPublicaciones(pubs);
      } catch (e) {
        console.error(e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [comunidadId]);

  const handleJoin = async () => {
    if (!user) return alert('Debes iniciar sesión');
    try {
      await ComunidadService.unirseComunidad(comunidadId, user.uid);
      alert('Te uniste a la comunidad');
    } catch (e) { console.error(e); alert('Error'); }
  };

  if (loading) return <ActivityIndicator />;

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>{comunidad?.nombre}</Text>
      <Text style={styles.descripcion}>{comunidad?.descripcion}</Text>
      {!comunidad?.miembros?.includes(user?.uid) ? (
        <Button title="Unirse" onPress={handleJoin} />
      ) : (
        <Text>Ya eres miembro</Text>
      )}

      <Text style={styles.subtitulo}>Publicaciones</Text>
      <FlatList
        data={publicaciones}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <PublicacionItem publicacion={item} onOpenComments={(id) => console.log('open', id)} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  titulo: { fontSize: 20, fontWeight: '700' },
  descripcion: { marginTop: 8, color: '#aaa' },
  subtitulo: { marginTop: 12, fontSize: 16, fontWeight: '600' }
});