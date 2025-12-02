export const authFetch = async (url, options = {}) => {
  // 1. Recuperamos el token del almacenamiento
  const token = localStorage.getItem('jwt_token');

  // 2. Preparamos los headers (si no existen, creamos un objeto vacío)
  const headers = options.headers ? {...options.headers} : {};

  // 3. Si existe el token, lo agregamos con el prefijo estándar "Bearer"
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // 4. Configuramos las opciones finales
  const config = {
    ...options,
    headers: headers,
  };

  // 5. Ejecutamos el fetch normal
  const response = await fetch(url, config);

  // 6. MANEJO AUTOMÁTICO DE SESIÓN EXPIRADA (Opcional pero recomendado)
  if (response.status === 401 || response.status === 403) {
    // Si el backend dice "No autorizado", probablemente el token venció.
    // Aquí podrías cerrar sesión automáticamente:
    // localStorage.removeItem('jwt_token');
    // window.location.href = '/login';
    console.warn('Token inválido o expirado');
  }

  return response;
};
