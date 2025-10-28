import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth/config"
import { redirect } from "next/navigation"
import ClientList from "@/components/features/clients/client-list"
import UserProfileDropdown from "@/components/common/user-profile-dropdown"
import Logo from "@/components/common/logo"

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export default async function Home() {
  const session = await getServerSession(authOptions)
  console.log('[SSR] session on /:', session)

  const isAuthenticated = !!(session && (session.user || session?.accessToken))
  if (!isAuthenticated) {
    redirect("/login")
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="bg-white shadow-sm py-4 px-6 flex justify-between items-center">
        <Logo className="text-center" />
        <h1 className="text-xl font-semibold">Clientes</h1>
        <UserProfileDropdown />
      </header>

      <main className="flex-1 overflow-hidden p-6 bg-gray-50">
        <ClientList />
      </main>
      <footer className="bg-white py-4 px-6 text-center text-sm text-gray-500">
        &copy; 2025 TribunalHub. Todos os direitos reservados.
      </footer>
    </div>
  )
}
