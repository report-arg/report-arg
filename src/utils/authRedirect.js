/**
 * Devuelve la ruta principal correspondiente al rol del usuario.
 * Compatible con Edge Runtime (middleware) y componentes de cliente.
 *
 * @param {string} [role]
 * @returns {'/admin' | '/institucion' | '/ciudadano'}
 */
export function getHomeByRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'institucion') return '/institucion';
  return '/ciudadano';
}

