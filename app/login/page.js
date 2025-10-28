"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { useAuth } from "@/hooks/useAuth"
import Logo from "@/components/common/logo"
import Link from "next/link"
import { toast } from "react-hot-toast"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const { login } = useAuth()

  const callbackUrl = searchParams.get('callbackUrl') || '/'

  // Redirecionamento acontece somente após login bem-sucedido

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await login({ email, password })
      if (result?.success) {
        toast.success("Login realizado com sucesso!")
        // Garantir que a sessão esteja visível no SSR antes de navegar
        try {
          // Forçar atualização do cache do app router
          router.refresh()
          // Aguardar até a sessão aparecer
          for (let i = 0; i < 5; i++) {
            const r = await fetch('/api/auth/session', { cache: 'no-store' })
            const s = r.ok ? await r.json() : null
            if (s && s.user) break
            await new Promise(res => setTimeout(res, 150))
          }
        } catch {}
        router.replace(callbackUrl)
      } else {
        toast.error(result?.message || "Credenciais inválidas")
      }
    } catch (error) {
      console.error("Erro no login:", error)
      toast.error(error.message || "Erro de conexão com o servidor")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#0c0071] to-[#9347ff]">
      <Card className="max-w-2xl w-full scale-105">
        <CardHeader>
          <Logo className="text-center" />
          <CardDescription className="text-center">Gerenciamento Jurídico</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  placeholder="Seu email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  placeholder="Sua senha"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full mt-6" 
              disabled={loading}
            >
              {loading ? "Entrando..." : "Entrar"}
            </Button>
            <p className="text-center text-sm text-gray-500 mt-4">
              Ainda não possui uma conta?{" "}
              <Link href="/signup" className="text-blue-500 hover:underline">
                Cadastre-se
              </Link>
            </p>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-sm text-gray-500">&copy; 2025 TribunalHub. Todos os direitos reservados.</p>
        </CardFooter>
      </Card>
    </div>
  )
}