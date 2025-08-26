"use client";

import React, { useEffect, useState } from "react";
import { Inter } from "next/font/google";
import Link from "next/link";
import {
  Users,
  FileText,
  Menu,
  Bell,
  Search,
  Home,
  ChevronDown,
  Settings,
  Plane,
  Calendar,
  MessageSquare,
  X,
  Shield,
  Key,
  LogOut,
  User as UserIcon,
  ChevronRight,
  Building,
  BarChart3,
  Globe
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/src/components/ui/dropdown-menu";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/src/components/ui/avatar";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { useAuth } from "@/src/hooks/useAuth";
import { Badge } from "@/src/components/ui/badge";

const inter = Inter({ subsets: ["latin"] });

interface SidebarItem {
  icon: React.ElementType;
  label: string;
  href: string;
  children?: SidebarItem[];
  badge?: string;
  permission?: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, hasPermission, isSuperAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [expandedSections, setExpandedSections] = useState<string[]>(["MAIN", "MANAGEMENT", "SYSTEM"]);

  const mainItems: SidebarItem[] = [
    { icon: Home, label: "Dashboard", href: "/admin/dashboard" },
    { icon: BarChart3, label: "Analytics", href: "/admin/dashboard/analytics" },
    { icon: Globe, label: "Destinations", href: "/admin/dashboard/destinations" },
  ];

  const managementItems: SidebarItem[] = [
    { icon: Users, label: "Clients", href: "/admin/dashboard/clients", permission: "clients.read" },
    { icon: Plane, label: "Réservations", href: "/admin/dashboard/bookings", permission: "bookings.read" },
    { icon: Calendar, label: "Planning", href: "/admin/dashboard/planning" },
    { icon: MessageSquare, label: "Messages", href: "/admin/dashboard/messages" },
    { icon: FileText, label: "Rapports", href: "/admin/dashboard/reports", badge: "NEW" },
  ];

  const systemItems: SidebarItem[] = [
    { icon: Users, label: "Utilisateurs", href: "/admin/dashboard/users", permission: "users.read" },
    { icon: Shield, label: "Rôles", href: "/admin/dashboard/roles", permission: "roles.read" },
    { icon: Key, label: "Permissions", href: "/admin/dashboard/permissions", permission: "permissions.read" },
    { icon: Settings, label: "Paramètres", href: "/admin/dashboard/settings" },
  ];

  useEffect(() => {
    if (sidebarOpen) {
      gsap.fromTo(".sidebar-item",
        { x: -20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.3, stagger: 0.05 }
      );
    }
  }, [sidebarOpen, expandedSections]);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    );
  };

  const handleLogout = async () => {
    await logout();
  };

  function SidebarSection({
    title,
    items,
    sectionKey,
    icon: Icon,
  }: {
    title: string;
    items: SidebarItem[];
    sectionKey: string;
    icon: React.ElementType;
  }) {
    const isExpanded = expandedSections.includes(sectionKey);

    return (
      <div className="mb-6">
        <button
          onClick={() => toggleSection(sectionKey)}
          className="w-full px-3 mb-3 flex items-center justify-between text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-300 transition-colors group"
        >
          <div className="flex items-center gap-2">
            <Icon className="w-3 h-3" />
            {title}
          </div>
          <ChevronRight
            className={`w-3 h-3 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""} group-hover:text-gray-300`}
          />
        </button>

        {isExpanded && (
          <div className="space-y-1">
            {items.map((item) => {
              if (item.permission && !hasPermission(item.permission) && !isSuperAdmin()) {
                return null;
              }

              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

              return (
                <div key={item.label} className="sidebar-item">
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-3 mx-2 rounded-xl text-sm font-medium transition-all duration-200 group relative
                      ${isActive
                        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25 transform scale-[1.02]"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white hover:transform hover:scale-[1.01]"
                      }`}
                  >
                    <item.icon
                      className={`w-5 h-5 ${isActive ? "text-white" : "text-gray-400 group-hover:text-gray-200"}`}
                    />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <Badge className="bg-orange-500 text-white text-xs px-2 py-0.5 shadow-sm">
                        {item.badge}
                      </Badge>
                    )}
                    {isActive && (
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-full opacity-80" />
                    )}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${inter.className}`}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 bg-gray-900 transition-all duration-300 shadow-xl
          ${sidebarOpen ? "translate-x-0 w-72" : "-translate-x-full md:translate-x-0 md:w-72"}`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-800">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Building className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">DNC Group</h1>
              <p className="text-gray-400 text-xs">Admin Panel</p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-gray-400 hover:text-white hover:bg-gray-800"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* User Info */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 ring-2 ring-blue-500/20">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold">
                {user?.nom?.charAt(0)?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user?.nom || "Utilisateur"}</p>
              <p className="text-gray-400 text-sm truncate">{user?.email}</p>
              <Badge
                variant="outline"
                className="mt-1 text-xs border-blue-500/30 text-blue-400 bg-blue-500/10"
              >
                {user?.role || "MEMBRE"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-800">
          <div className="px-3 space-y-2">
            <SidebarSection icon={Home} title="Principal" items={mainItems} sectionKey="MAIN" />
            <SidebarSection icon={Building} title="Gestion" items={managementItems} sectionKey="MANAGEMENT" />
            {(isSuperAdmin() || hasPermission("users.read")) && (
              <SidebarSection icon={Shield} title="Système" items={systemItems} sectionKey="SYSTEM" />
            )}
          </div>
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-800">
          <div className="space-y-2">
            <Link
              href="/admin/dashboard/profile"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-all duration-200"
            >
              <UserIcon className="w-4 h-4" />
              Mon Profil
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? "md:ml-72" : "md:ml-72"}`}>
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className="text-gray-600 hover:text-gray-900 md:hidden"
            >
              <Menu className="w-5 h-5" />
            </Button>

            {/* Breadcrumb */}
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
              <span>DNC group</span>
              <ChevronRight className="w-4 h-4" />
              {(() => {
                const lastSegment = pathname.split("/").pop() || "";
                return (
                  <span className="text-gray-900 font-medium">
                    {lastSegment
                      ? lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1)
                      : "Dashboard"}
                  </span>
                );
              })()}
            </div>

            {/* Search */}
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="search"
                placeholder="Rechercher..."
                className="pl-10 w-80 bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-300 focus:ring-blue-200"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 hover:bg-gray-50 px-3 py-2 rounded-lg">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback className="bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium">
                      {user?.nom?.charAt(0)?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-gray-900">{user?.nom}</p>
                    <p className="text-xs text-gray-500">{user?.role}</p>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <div className="px-3 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={user?.avatar} />
                      <AvatarFallback className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                        {user?.nom?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user?.nom}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                      <Badge variant="outline" className="mt-1 text-xs">
                        {user?.role}
                      </Badge>
                    </div>
                  </div>
                </div>
                <DropdownMenuItem asChild>
                  <Link href="/admin/dashboard/profile" className="flex items-center gap-2">
                    <UserIcon className="w-4 h-4" />
                    Mon Profil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin/settings" className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Paramètres
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-red-600 focus:text-red-600"
                >
                  <LogOut className="w-4 h-4" />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-6 min-h-[calc(100vh-4rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
