'use client'
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AdminAuthProvider, useAdminAuth } from '@/contexts/AdminAuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { colors } from "@/lib/colors";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AdminAuthProvider>
          <AdminAuthGuard>
            {children}
          </AdminAuthGuard>
        </AdminAuthProvider>
      </body>
    </html>
  );
}

function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading, logout, user } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    // Admin routes require authentication
    if (pathname.startsWith('/admin') && !isAuthenticated) {
      router.replace('/login');
      return;
    }

    // If authenticated and trying to access login, redirect to admin
    if (isAuthenticated && pathname === '/login') {
      router.replace('/admin/home');
      return;
    }
  }, [isAuthenticated, loading, pathname, router]);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8fafc'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #e2e8f0',
            borderTop: '4px solid #667eea',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{ color: '#64748b', fontSize: '14px' }}>Yükleniyor...</p>
        </div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Always allow access to login page
  if (pathname === '/login') {
    return <>{children}</>;
  }

  // Allow access to main app page without authentication
  if (pathname === '/') {
    return <>{children}</>;
  }

  // Protect admin routes - require authentication
  if (pathname.startsWith('/admin') && !isAuthenticated) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        color: '#666'
      }}>
        Giriş sayfasına yönlendiriliyor...
      </div>
    );
  }

  // Show header/footer only for authenticated admin pages
  if (pathname.startsWith('/admin') && isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Beautiful Header Banner */}
        <header style={{
          background: `linear-gradient(135deg, ${colors.primary.dark} 0%, ${colors.primary.light} 100%)`,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
        }}>
          {/* Background Pattern */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            opacity: 0.3
          }} />

          {/* Decorative Elements */}
          <div style={{
            position: 'absolute',
            top: '-20px',
            right: '-20px',
            width: '100px',
            height: '100px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            filter: 'blur(20px)'
          }} />

          {/* Content Container */}
          <div style={{
            position: 'relative',
            zIndex: 10,
            padding: '20px 30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: '80px'
          }}>
            {/* Left Side - Logo and Title */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px'
            }}>
              <div style={{
                background: 'rgba(255, 255, 255, 0.15)',
                borderRadius: '12px',
                padding: '12px',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{
                  fontSize: '24px',
                  filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
                }}>
                  🏛️
                </div>
              </div>
              <div>
                <h1 style={{
                  color: 'white',
                  fontSize: '24px',
                  fontWeight: '700',
                  margin: '0',
                  textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
                  letterSpacing: '-0.5px'
                }}>
                  IKABS
                </h1>
                <p style={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontSize: '14px',
                  margin: '2px 0 0 0',
                  fontWeight: '400',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
                }}>
                  İhale Karar Arama Bulma Sistemi
                </p>
              </div>
            </div>

            {/* Right Side - User Info and Logout */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px'
            }}>
              {user && (
                <div style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)'
                }}>
                  <div style={{
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: '500',
                    textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)'
                  }}>
                    👤 {user?.userName || 'Kullanıcı'}
                  </div>
                  <div style={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: '10px',
                    marginTop: '2px'
                  }}>
                    {user?.email}
                  </div>
                </div>
              )}
              <button
                onClick={logout}
                style={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '500',
                  transition: 'all 0.2s ease',
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                }}
                onMouseEnter={(e) => {
                  const target = e.target as HTMLButtonElement;
                  target.style.background = 'rgba(255, 255, 255, 0.25)';
                  target.style.transform = 'translateY(-1px)';
                  target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                }}
                onMouseLeave={(e) => {
                  const target = e.target as HTMLButtonElement;
                  target.style.background = 'rgba(255, 255, 255, 0.15)';
                  target.style.transform = 'translateY(0)';
                  target.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
                }}
              >
                <span>🚪</span>
                Çıkış Yap
              </button>
            </div>
          </div>

          {/* Bottom Gradient Line */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent)'
          }} />
        </header>

        {/* Main Content */}
        <main style={{ flex: 1 }}>
          {children}
        </main>

        {/* Beautiful Footer */}
        <footer style={{
          background: `linear-gradient(135deg, ${colors.neutral[800]} 0%, ${colors.neutral[700]} 100%)`,
          position: 'relative',
          overflow: 'hidden',
          borderTop: `3px solid ${colors.primary.light}`
        }}>
          {/* Footer Content */}
          <div style={{
            position: 'relative',
            zIndex: 10,
            padding: '20px 30px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px'
          }}>
            {/* Left Section - Organization Info */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                padding: '8px',
                border: '1px solid rgba(255, 255, 255, 0.15)'
              }}>
                <span style={{ fontSize: '16px' }}>🏛️</span>
              </div>
              <div>
                <h3 style={{
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: '600',
                  margin: '0',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                }}>
                  İhale Karar Arama Bulma Sistemi
                </h3>
                <p style={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontSize: '12px',
                  margin: '2px 0 0 0'
                }}>
                  © {new Date().getFullYear()} Tüm hakları saklıdır.
                </p>
              </div>
            </div>

            {/* Right Section - System Status */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <div style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: colors.success?.[500] || '#10b981',
                animation: 'pulse 2s infinite'
              }} />
              <span style={{
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '12px'
              }}>
                Sistem Aktif
              </span>
            </div>
          </div>

          {/* Pulse Animation for Status Indicator */}
          <style jsx>{`
            @keyframes pulse {
              0% { opacity: 1; transform: scale(1); }
              50% { opacity: 0.5; transform: scale(1.1); }
              100% { opacity: 1; transform: scale(1); }
            }
          `}</style>
        </footer>
      </div>
    );
  }

  // For other pages, return without header/footer
  return <>{children}</>;
}
