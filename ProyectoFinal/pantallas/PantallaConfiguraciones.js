import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../contextos/AuthContext';
import tema from '../tema';
const ConfirmationModal = ({ visible, title, body, confirmText, onCancel, onConfirm, isDestructive }) => (
  <Modal
    animationType="fade"
    transparent={true}
    visible={visible}
    onRequestClose={onCancel}
  >
    <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
        <Text style={styles.modalTitle}>{title}</Text>
        <Text style={styles.modalBody}>{body}</Text>
        <View style={styles.modalButtonContainer}>
          <TouchableOpacity
            style={[styles.modalButton, styles.cancelButton]}
            onPress={onCancel}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modalButton, isDestructive ? styles.confirmDestructive : styles.confirmButton]}
            onPress={onConfirm}
          >
            <Text style={styles.confirmButtonText}>{confirmText}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

export default function PantallaConfiguraciones({ navigation }) {
  const { user, logout } = useAuth();
  const [modoOscuro, setModoOscuro] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(null); 
  const [loading, setLoading] = useState(false);

  const openModal = (type) => {
    setModalType(type);
    setModalVisible(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    setModalVisible(false);

    if (modalType === 'logout') {
      try {
        await logout();
        navigation.reset({
          index: 0,
          routes: [{ name: "Login" }],
        });
      } catch (error) {
        console.error("Error al cerrar sesión:", error);
      }
    } else if (modalType === 'delete') {
      try {
        console.log("Iniciando eliminación de cuenta para UID:", user.uid);

        await logout();
        navigation.reset({
          index: 0,
          routes: [{ name: "Login" }],
        });
        console.log("Cuenta eliminada exitosamente (simulado/parcial).");
      } catch (error) {
        console.error("Error al eliminar la cuenta (se requiere reautenticación):", error);
      }
    }

    setLoading(false);
    setModalType(null);
  };

  const modalProps = 
    modalType === 'logout'
      ? {
          title: "Cerrar sesión",
          body: "¿Seguro que deseas salir? Tendrás que ingresar tus credenciales nuevamente.",
          confirmText: "Cerrar sesión",
          isDestructive: false,
        }
      : {
          title: "¡Atención! Eliminar cuenta",
          body: "Esta acción es PERMANENTE y eliminará todos tus datos. ¿Deseas continuar?",
          confirmText: "Eliminar",
          isDestructive: true,
        };

  return (
    <View style={[styles.container, { backgroundColor: tema.colors.background }]}>

      <Text style={styles.title}>Configuración</Text>
      
      {/* Sección Cuenta */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Cuenta</Text>
        
        <TouchableOpacity
          style={styles.option}
          onPress={() => navigation.navigate("Perfil")}
        >
          <Ionicons name="person-outline" size={20} color={tema.colors.accent} />
          <Text style={styles.optionText}>Editar Perfil</Text>
          <Ionicons name="chevron-forward" size={20} color={tema.colors.textSecondary} style={styles.iconRight} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.option}
          onPress={() => openModal('delete')}
        >
          <Ionicons name="trash-outline" size={20} color="#FF5252" />
          <Text style={[styles.optionText, { color: '#FF5252' }]}>Eliminar cuenta</Text>
          <Ionicons name="chevron-forward" size={20} color={tema.colors.textSecondary} style={styles.iconRight} />
        </TouchableOpacity>
      </View>
      
      {/* Sección General */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>General</Text>
        
        <TouchableOpacity
          style={styles.option}
          onPress={() => navigation.navigate("Notificaciones")}
        >
          <Ionicons name="notifications-outline" size={20} color={tema.colors.textSecondary} />
          <Text style={styles.optionText}>Notificaciones</Text>
          <Ionicons name="chevron-forward" size={20} color={tema.colors.textSecondary} style={styles.iconRight} />
        </TouchableOpacity>

        <View style={styles.switchRow}>
          <Ionicons name="moon-outline" size={20} color={tema.colors.textSecondary} />
          <Text style={styles.optionText}>Modo oscuro</Text>
          <Switch
            value={modoOscuro}
            onValueChange={(v) => setModoOscuro(v)}
            trackColor={{ false: tema.colors.cardLight, true: tema.colors.accent }}
            thumbColor={modoOscuro ? "#fff" : "#f4f3f4"}
            style={styles.iconRight}
          />
        </View>
      </View>

      {/* Botón de Logout (Fuera de la tarjeta) */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => openModal('logout')}
        disabled={loading}
      >
        {loading ? (
            <ActivityIndicator size="small" color="#FFF" />
        ) : (
            <>
                <Ionicons name="log-out-outline" size={24} color="#FFF" />
                <Text style={styles.logoutText}>Cerrar sesión</Text>
            </>
        )}
      </TouchableOpacity>
      
      {/* Modal de Confirmación */}
      <ConfirmationModal
        visible={modalVisible}
        title={modalProps.title}
        body={modalProps.body}
        confirmText={modalProps.confirmText}
        onCancel={() => setModalVisible(false)}
        onConfirm={handleConfirm}
        isDestructive={modalProps.isDestructive}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: {
    color: tema.colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 25,
    marginTop: 10,
  },
  
  sectionCard: {
    backgroundColor: tema.colors.cardDark,
    borderRadius: 12,
    marginBottom: 20,
    paddingHorizontal: 15,
    paddingBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: tema.colors.accent,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: tema.colors.border,
    marginBottom: 5,
  },
  
  option: {
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    color: tema.colors.text,
    fontSize: 16,
    marginLeft: 15,
    flex: 1,
  },
  switchRow: {
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconRight: {
    marginLeft: 'auto',
  },

  logoutButton: {
    marginTop: 30,
    padding: 16,
    borderRadius: 10,
    backgroundColor: tema.colors.error, 
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  logoutText: { 
    color: "#FFF", 
    fontWeight: '700', 
    fontSize: 16,
    marginLeft: 10,
  },
  
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContainer: {
    width: '85%',
    backgroundColor: tema.colors.card,
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: tema.colors.text,
    marginBottom: 10,
    textAlign: 'center',
  },
  modalBody: {
    fontSize: 14,
    color: tema.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: tema.colors.cardLight,
  },
  cancelButtonText: {
    color: tema.colors.text,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: tema.colors.accent, 
  },
  confirmDestructive: {
    backgroundColor: tema.colors.error, 
  },
  confirmButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
});