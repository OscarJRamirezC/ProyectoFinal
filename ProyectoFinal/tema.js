const miTema = {
  dark: true,
  colors: {
    primary: '#4A4AE4',
    background: '#000000',
    card: '#121214',
    surface: '#18181B',
    text: '#FFFFFF',
    textSecondary: '#71717A',
    border: '#27272A',
    notification: '#EF4444',
    accent: '#4A4AE4',
    cardLight: '#18181B',
    cardDark: '#09090B',
    buttonBackground: '#18181B',
    inputBackground: '#09090B',
    tabBarBackground: '#09090B',
    divider: '#27272A',
    placeholder: '#52525B',
    success: '#10B981',
    link: '#4A4AE4',
  },
};

// Compatibilidad con las pantallas existentes que importan { colores }
export const colores = {
  fondo: miTema.colors.background,
  fondoClaro: miTema.colors.surface,
  texto: miTema.colors.text,
  textoSecundario: miTema.colors.textSecondary,
  primario: miTema.colors.primary,
  borde: miTema.colors.border,
  placeholder: miTema.colors.placeholder,
  exito: miTema.colors.success,
  enlace: miTema.colors.link,
  tarjeta: miTema.colors.card,
  inputFondo: miTema.colors.inputBackground,
};

export default miTema;
