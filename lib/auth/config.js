import CredentialsProvider from "next-auth/providers/credentials"
import axios from "axios"

export const authOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          const API_URL = process.env.API_URL || 'http://localhost:8081'
          const response = await axios.post(`${API_URL}/api/auth/login`, {
            email: credentials.email,
            senha: credentials.password
          }, {
            headers: { 'Content-Type': 'application/json' },
            timeout: 10000,
          })

          if (response.data && response.data.token) {
            const d = response.data
            // Mapeamento explícito para o seu backend
            if (typeof d.userId !== 'undefined' || typeof d.nome !== 'undefined' || typeof d.cargo !== 'undefined') {
              return {
                id: (d.userId ?? d.id ?? 1).toString(),
                name: d.nome ?? d.name ?? 'Usuário',
                email: d.email,
                role: d.cargo ?? d.role ?? d.tipoUsuario ?? 'user',
                cargo: d.cargo,
                tipoUsuario: d.tipoUsuario,
                fotoUrl: d.fotoUrl,
                visivel: d.visivel,
                token: d.token,
              }
            }

            // Fallback para outros formatos: { user: { ... }, token }
            const userData = d.user || d.usuario || d
            return {
              id: userData.id?.toString() || "1",
              name: userData.name || userData.nome,
              email: userData.email,
              role: userData.role || userData.cargo || userData.tipoUsuario || "user",
              cargo: userData.cargo,
              tipoUsuario: userData.tipoUsuario,
              fotoUrl: userData.fotoUrl,
              visivel: userData.visivel,
              token: d.token,
            }
          }

          if (response.data?.success === true) {
            const userData = response.data.user || response.data.usuario
            return {
              id: userData.id?.toString() || "1",
              name: userData.name || userData.nome,
              email: userData.email,
              role: userData.role || userData.cargo || "user",
              token: response.data.token || response.data.accessToken,
            }
          }

          return null
        } catch (error) {
          return null
        }
      }
    })
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.cargo = user.cargo
        token.tipoUsuario = user.tipoUsuario
        token.fotoUrl = user.fotoUrl
        token.visivel = user.visivel
        token.accessToken = user.token
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id
        session.user.role = token.role
        session.user.cargo = token.cargo
        session.user.tipoUsuario = token.tipoUsuario
        session.user.fotoUrl = token.fotoUrl
        session.user.visivel = token.visivel
        session.accessToken = token.accessToken
      }
      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET || "seu-segredo-temporario-muito-seguro-2024",
  debug: process.env.NODE_ENV === "development",
  trustHost: true,
  // Evita cookies "secure" em ambiente http de desenvolvimento
  useSecureCookies: false,
}
