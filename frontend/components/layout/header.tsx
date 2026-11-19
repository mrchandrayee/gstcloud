"use client"

import { useAppStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Bell, Menu, Search, User, LogOut, Settings as SettingsIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { Button } from "../ui/button"

export function Header() {
  const { environment, setEnvironment, toggleSidebar, user } = useAppStore()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40">
      <div className="h-full px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">IA</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-gray-900">IAPFSAI GST Portal</h1>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {/* Environment Switcher */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setEnvironment("sandbox")}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                environment === "sandbox"
                  ? "bg-amber-500 text-white"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              Sandbox
            </button>
            <button
              onClick={() => setEnvironment("production")}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                environment === "production"
                  ? "bg-green-600 text-white"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              Production
            </button>
          </div>

          {/* Search */}
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <Search className="w-5 h-5 text-gray-600" />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">Notifications</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  <Link
                    href="/notifications"
                    className="block p-4 hover:bg-gray-50 border-b border-gray-100"
                  >
                    <p className="text-sm font-medium text-gray-900">IRN Generated Successfully</p>
                    <p className="text-xs text-gray-600 mt-1">Invoice INV/2024/001 processed</p>
                    <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                  </Link>
                  <Link
                    href="/notifications"
                    className="block p-4 hover:bg-gray-50"
                  >
                    <p className="text-sm font-medium text-gray-900">API Credentials Expiring</p>
                    <p className="text-xs text-gray-600 mt-1">Renew your credentials soon</p>
                    <p className="text-xs text-gray-500 mt-1">1 day ago</p>
                  </Link>
                </div>
                <div className="p-3 border-t border-gray-200">
                  <Link
                    href="/notifications"
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <span className="hidden sm:block text-sm font-medium text-gray-700">
                {user?.name}
              </span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200">
                <div className="p-3 border-b border-gray-200">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-600">{user?.email}</p>
                </div>
                <div className="p-2">
                  <Link
                    href="/settings"
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <SettingsIcon className="w-4 h-4" />
                    Settings
                  </Link>
                  <Link
                    href="/login"
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
