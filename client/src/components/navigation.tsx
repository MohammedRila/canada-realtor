import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { Home, Search, PlusCircle, BarChart3, Settings, Menu, X } from 'lucide-react';

export default function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    { href: '/browse', label: 'Browse', icon: Search },
    { href: '/list-property', label: 'List Property', icon: PlusCircle },
    { href: '/analysis', label: 'Price Analysis', icon: BarChart3 },
  ];

  if (user?.role === 'admin') {
    navigationItems.push({ href: '/admin', label: 'Admin', icon: Settings });
  }

  return (
    <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-primary-600 flex items-center" data-testid="logo">
                <Home className="mr-2" />
                GTA HomeDirect
              </h1>
            </Link>
            
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link 
                      key={item.href} 
                      href={item.href}
                      className={`flex items-center text-sm font-medium px-3 py-2 rounded-md transition-colors ${
                        location === item.href 
                          ? 'text-primary-600 bg-primary-50' 
                          : 'text-slate-600 hover:text-primary-600 hover:bg-slate-50'
                      }`}
                      data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                    >
                      <Icon className="w-4 h-4 mr-1" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-slate-600 hidden sm:block" data-testid="user-greeting">
                  Hello, {user.firstName}
                </span>
                <Button 
                  variant="outline" 
                  onClick={logout}
                  data-testid="button-logout"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button data-testid="button-signin">Sign In</Button>
              </Link>
            )}
            
            <button 
              className="md:hidden text-slate-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="text-xl" /> : <Menu className="text-xl" />}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200" data-testid="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className={`flex items-center text-base font-medium px-3 py-2 rounded-md transition-colors ${
                      location === item.href 
                        ? 'text-primary-600 bg-primary-50' 
                        : 'text-slate-600 hover:text-primary-600 hover:bg-slate-50'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid={`mobile-nav-${item.label.toLowerCase().replace(' ', '-')}`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
