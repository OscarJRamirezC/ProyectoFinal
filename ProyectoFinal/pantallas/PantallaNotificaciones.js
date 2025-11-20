import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import tema from '../tema';
import { useAuth } from '../contextos/AuthContext';
import NotificacionesService from '../servicios/ServicioNotificaciones';

export default function PantallaNotificaciones() {
  const { user } = useAuth(); 
  const [notificaciones, setNotificaciones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    
    const unsubscribe = NotificacionesService.suscribirNotificacionesGlobales((lista) => {
      setNotificaciones(lista || []);
      setLoading(false);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={tema.colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: tema.colors.background }]}>
      <Text style={styles.title}>Notificaciones Globales (Feed de Publicaciones)</Text>

      {notificaciones.length === 0 && (
        <Text style={styles.empty}>No hay notificaciones de publicaciones todavía.</Text>
      )}

      {notificaciones.map((n) => (
        <View key={n.id} style={styles.card}> 

          {/* Título de la notificación global */}
          {n.titulo && (
            <Text style={styles.titleText}>{n.titulo}</Text>
          )}

          {/* Mensaje de la publicación */}
          {n.mensaje && (
            <Text style={styles.description}>{n.mensaje}</Text>
          )}
          
          {/* Identificador del autor */}
          {n.autorUid && (
            <Text style={styles.smallText}>Autor ID: {n.autorUid.substring(0, 8)}...</Text>
          )}

          <Text style={styles.time}>
            {n.fecha ? new Date(n.fecha).toLocaleString() : 'Fecha desconocida'}
          </Text>

        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: tema.colors.text,
    marginBottom: 12
  },

  empty: {
    marginTop: 20,
    color: tema.colors.textSecondary,
    textAlign: 'center'
  },

  card: {
    backgroundColor: tema.colors.cardLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 14
  },

  titleText: {
    fontSize: 16,
    fontWeight: '700',
    color: tema.colors.text,
    marginBottom: 4
  },

  description: {
    color: tema.colors.textSecondary,
    fontSize: 14
  },

  time: {
    color: tema.colors.textSecondary,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'right'
  },
  smallText: {
    color: tema.colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  }
});