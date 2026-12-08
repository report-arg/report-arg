/**
 * Devuelve la ruta principal correspondiente al rol y estado territorial del usuario.
 * Compatible con Edge Runtime (middleware) y componentes de cliente.
 *
 * @param {string} [role]
 * @param {Object} [options]
 * @param {boolean|null} [options.ciudadActiva]
 * @returns {'/admin' | '/institucion' | '/ciudadano' | '/solicitud-activacion'}
 */
export function getHomeByRole(role, { ciudadActiva } = {}) {
  if (role === 'admin') return '/admin';
  if ((role === 'ciudadano' || role === 'institucion') && ciudadActiva === false) {
    return '/solicitud-activacion';
  }
  if (role === 'institucion') return '/institucion';
  return '/ciudadano';
}

