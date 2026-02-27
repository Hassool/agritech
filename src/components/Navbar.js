"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Home, Scan, History, LayoutDashboard, Search, LogOut, User as UserIcon } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";


// Nav items removed for dynamic role-based rendering


export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { t } = useLanguage();

  const dynamicNavItems = [
    { name: t("home"), href: "/", icon: Home },
    { name: t("search"), href: "/trees", icon: Search },
    { name: t("scan"), href: "/scan", icon: Scan },
    { name: t("history"), href: "/history", icon: History },
  ];

  // Add role-based link
  if (session?.user?.role === "admin") {
    dynamicNavItems.push({ name: t("admin"), href: "/dashboard", icon: LayoutDashboard });
  } else {
    dynamicNavItems.push({ name: t("account"), href: "/account", icon: UserIcon });

  }

  return (
    <>
      {/* Top Bar */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-forest-100 z-50 h-14 flex items-center justify-between px-4">
        <Link href="/" className="text-forest-600 font-bold text-xl tracking-tight">
          Agri<span className="text-forest-900">Tech</span>
        </Link>
        
        {session && (
          <button 
            onClick={() => signOut()}
            className="flex items-center gap-2 text-forest-600 hover:text-red-600 transition-colors"
          >
            <LogOut size={20} />
            <span className="text-xs font-bold uppercase hidden sm:inline">{t("signOut")}</span>
          </button>
        )}
      </nav>


      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-forest-100 z-50 h-20 safe-area-pb-none">
        <div className="flex justify-around items-center h-full max-w-lg mx-auto">
          {dynamicNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors relative ${
                  isActive ? "text-forest-600" : "text-gray-400 hover:text-forest-400"
                }`}
              >
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  {item.name}
                </span>
                {isActive && (
                  <div className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-forest-600" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>


    </>
  );
}
