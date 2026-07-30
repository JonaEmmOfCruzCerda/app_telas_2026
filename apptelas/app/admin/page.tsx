'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Icon } from "@iconify/react"

export default function AdminLoginPage() {
    const [codigo, setCodigo] = useState('')
    const [error, setError] = useState(false)
    const router = useRouter()

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault()
        if (codigo === '0810') {
            router.push('/admin/dashboard')
        } else {
            setError(true)
        }
    }

    return (
        <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm max-w-md w-full border border-slate-200">
                <div className="text-center mb-6">
                    <div className="bg-slate-50 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 text-slate-600">
                        <Icon icon="solar:lock-keyhole-bold-duotone" className="text-3xl"/>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Panel de Administración</h1>
                    <p className="text-sm text-slate-500 mt-1">Ingresa el código de acceso</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <input type="password" placeholder="Código de acceso" value={codigo} onChange={(e) => {setCodigo(e.target.value); setError(false)}} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:right-2 focus:ring-slate-500 text-center tracking-widest text-lg text-slate-800"/>
                        {error && <p className="text-rose-500 text-xs mt-2 text-center font-medium">Código incorrecto</p>}
                    </div>

                    <button type="submit" className="w-full bg-slate-600 text-white py-3 rounded-2xl font-medium shadow-sm hover:bg-slate-700 transition">Ingresar al Dashboard</button>
                </form>

                <div className="mt-6 text-center">
                    <a href="/" className="text-sm text-slate-500 hover:text-slate-600 font-medium inline-flex items-center gap-1">
                        <Icon icon="solar:arrow-left-linear"/> Volver al buscador
                    </a>
                </div>
            </div>
        </main>
    )
}