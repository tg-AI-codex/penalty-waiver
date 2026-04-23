/**
 * Session cookie name, kept in a zero-dependency module so both the
 * Node-side auth library and the Edge-runtime middleware can import it
 * without dragging Node built-ins into the Edge bundle.
 */
export const SESSION_COOKIE_NAME = 'pw_session';
