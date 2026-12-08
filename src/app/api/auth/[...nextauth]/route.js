import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import { getFriendlyAuthErrorMessage } from "@/utils/authErrorMessages";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const ACCESS_TOKEN_REFRESH_BUFFER_MS = 60 * 1000;

function getJwtExpirationMs(jwtToken) {
  if (!jwtToken || typeof jwtToken !== "string") return 0;
  try {
    const payloadSegment = jwtToken.split(".")[1];
    if (!payloadSegment) return 0;
    const normalized = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(Buffer.from(normalized, "base64").toString("utf8"));
    if (typeof decoded?.exp === "number") {
      return decoded.exp * 1000;
    }
  } catch {
    // Fallback abajo si el token no es un JWT estándar
  }
  return Date.now() + 23 * 60 * 60 * 1000;
}

async function refreshAccessToken(token) {
  if (!token?.refreshToken) {
    return { ...token, accessToken: null, error: "RefreshAccessTokenError" };
  }

  try {
    const response = await fetch(`${API_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token.refreshToken }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.accessToken) {
      return {
        ...token,
        accessToken: null,
        error: "RefreshAccessTokenError",
      };
    }

    return {
      ...token,
      accessToken: data.accessToken,
      accessTokenExpires: getJwtExpirationMs(data.accessToken),
      error: undefined,
    };
  } catch (err) {
    console.error("[AUTH] Error al renovar accessToken con backend:", err?.message || err);
    return {
      ...token,
      accessToken: null,
      error: "RefreshAccessTokenError",
    };
  }
}

const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        let response;
        try {
          response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });
        } catch (err) {
          throw new Error(
            getFriendlyAuthErrorMessage(
              err,
              'No pudimos conectarnos con el servidor. Intentá nuevamente en unos instantes.'
            )
          );
        }

        let data = {};
        try {
          data = await response.json();
        } catch {
          if (!response.ok) {
            throw new Error(
              getFriendlyAuthErrorMessage(
                { response: { status: response.status } },
                'El servidor devolvió una respuesta inesperada. Intentá nuevamente.'
              )
            );
          }
          throw new Error('El servidor devolvió una respuesta inesperada. Intentá nuevamente.');
        }

        if (!response.ok) {
          throw new Error(
            getFriendlyAuthErrorMessage(
              { response: { status: response.status, data } },
              'Correo electrónico o contraseña incorrectos.'
            )
          );
        }

        if (!data?.user) {
          throw new Error('No se pudo completar el inicio de sesión. Intentá nuevamente.');
        }

        return {
          id: String(data.user.id),
          email: data.user.email,
          role: data.user.role,
          name: data.user.nombre || data.user.email,
          foto: data.user.foto || null,
          institucionVerificada: data.user.institucion_verificada ?? null,
          institucionStatus: data.user.institucion_status ?? null,
          ciudadActiva: data.user.ciudad_activa ?? null,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        };
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "mock-google-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "mock-google-secret",
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID || "mock-facebook-id",
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET || "mock-facebook-secret",
      authorization: {
        params: {
          scope: "public_profile",
        },
      },
    })
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (!account || account.provider === 'credentials') {
        return true;
      }

      const resolvedEmail = user.email || `${account.provider}-${account.providerAccountId}@reportarg.social`;
      const providerToken = account.id_token || account.access_token;

      if (!providerToken) {
        throw new Error('No se recibió un token válido del proveedor de identidad');
      }

      const response = await fetch(`${API_URL}/api/auth/social-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resolvedEmail,
          name: user.name,
          provider: account.provider,
          providerToken,
          idToken: account.id_token || null,
          accessToken: account.access_token || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo iniciar sesión con el proveedor externo');
      }

      user.id = String(data.user.id);
      user.email = data.user.email || resolvedEmail;
      user.role = data.user.role;
      user.foto = data.user.foto || null;
      user.institucionVerificada = data.user.institucion_verificada ?? null;
      user.institucionStatus = data.user.institucion_status ?? null;
      user.accessToken = data.accessToken;
      user.refreshToken = data.refreshToken;

      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.accessTokenExpires = getJwtExpirationMs(user.accessToken);
        token.refreshToken = user.refreshToken;
        token.error = undefined;
        token.role = user.role;
        token.userId = user.id;
        token.name = user.name || token.name;
        token.email = user.email || token.email;
        token.foto = user.foto || token.foto || null;
        token.institucionVerificada = user.institucionVerificada ?? token.institucionVerificada ?? null;
        token.institucionStatus = user.institucionStatus ?? token.institucionStatus ?? null;
        token.ciudadActiva = user.ciudadActiva ?? token.ciudadActiva ?? null;
        return token;
      }

      if (trigger === "update" && session) {
        token.name = session.name ?? token.name;
        token.email = session.email ?? token.email;
        token.foto = session.foto ?? token.foto;
        token.role = session.role ?? token.role;
        if (session.accessToken) {
          token.accessToken = session.accessToken;
          token.accessTokenExpires = getJwtExpirationMs(session.accessToken);
          token.error = undefined;
        }
        token.refreshToken = session.refreshToken ?? token.refreshToken;
        if (session.institucionVerificada !== undefined) {
          token.institucionVerificada = session.institucionVerificada;
        }
        if (session.institucionStatus !== undefined) {
          token.institucionStatus = session.institucionStatus;
        }
        if (session.ciudadActiva !== undefined) {
          token.ciudadActiva = session.ciudadActiva;
        }
        return token;
      }

      if (token.error === "RefreshAccessTokenError") {
        return token;
      }

      if (
        token.accessToken &&
        token.accessTokenExpires &&
        Date.now() < token.accessTokenExpires - ACCESS_TOKEN_REFRESH_BUFFER_MS
      ) {
        return token;
      }

      if (token.refreshToken) {
        return await refreshAccessToken(token);
      }

      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken || null;
      if (token.error) {
        session.error = token.error;
      }
      session.user.id = token.userId;
      session.user.role = token.role;
      session.user.name = token.name || session.user.name;
      session.user.email = token.email || session.user.email;
      session.user.foto = token.foto || null;
      session.user.institucionVerificada = token.institucionVerificada ?? null;
      session.user.institucionStatus = token.institucionStatus ?? null;
      session.user.ciudadActiva = token.ciudadActiva ?? null;
      return session;
    }
  },
  events: {
    async signOut({ token }) {
      if (!token?.refreshToken) return;
      try {
        await fetch(`${API_URL}/api/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: token.refreshToken }),
        });
      } catch (err) {
        console.error("[AUTH] Error al revocar refreshToken en backend:", err?.message || err);
      }
    },
  },
  pages: {
    signIn: '/login', // Indicamos cuál es nuestra pantalla visual de login
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

if (process.env.NODE_ENV === "production" && !process.env.NEXTAUTH_SECRET) {
  console.error("[SEGURIDAD CRÍTICA] NEXTAUTH_SECRET es obligatoria en entornos de producción.");
}

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
