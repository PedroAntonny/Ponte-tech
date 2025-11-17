'use client'

import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/Button'
import { LogOut, User } from 'lucide-react'

export default function Navbar() {
  const { user, signOut } = useAuth()

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-blue-600">PonteTech</h1>
          </div>

          {user && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-gray-700">
                <User className="w-5 h-5" />
                <span className="hidden sm:inline">{user.nome}</span>
              </div>
              <Button
                onClick={signOut}
                variant="ghost"
                size="sm"
                className="flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Sair</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
