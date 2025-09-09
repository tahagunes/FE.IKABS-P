'use client'
import { useRouter } from "next/navigation";
import { AuthService } from "@/services/authService";

export default function Home() {
  const router = useRouter();

  const handleLoginClick = () => {
    router.push('/login');
  };

  const handleAdminClick = () => {
    const accessToken = AuthService.getAccessToken();
    if (accessToken) {
      router.push('/admin/home');
    } else {
      router.push('/login');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background decorations */}
      <div style={{
        position: 'absolute',
        top: '-20%',
        right: '-10%',
        width: '400px',
        height: '400px',
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '50%',
        filter: 'blur(40px)'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-20%',
        left: '-10%',
        width: '300px',
        height: '300px',
        background: 'rgba(255, 255, 255, 0.08)',
        borderRadius: '50%',
        filter: 'blur(30px)'
      }} />

      <div style={{
        maxWidth: '700px',
        padding: '50px',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
        textAlign: 'center',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        zIndex: 10,
        position: 'relative'
      }}>
        <div style={{
          fontSize: '60px',
          marginBottom: '20px'
        }}>
          🏛️
        </div>

        <h1 style={{
          fontSize: '42px',
          fontWeight: '700',
          color: '#2d3748',
          marginBottom: '20px',
          letterSpacing: '-1px'
        }}>
          IKABS
        </h1>

        <p style={{
          fontSize: '20px',
          color: '#4a5568',
          marginBottom: '15px',
          fontWeight: '500'
        }}>
          İhale Karar Arama Bulma Sistemi
        </p>

        <p style={{
          fontSize: '16px',
          color: '#718096',
          marginBottom: '40px',
          lineHeight: '1.6',
          maxWidth: '500px',
          margin: '0 auto 40px auto'
        }}>
          Resmi karar dosyalarınızı güvenli bir şekilde yönetebileceğiniz
          modern ve kullanıcı dostu yönetim platformuna hoş geldiniz.
        </p>

        <div style={{
          display: 'flex',
          gap: '20px',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={handleAdminClick}
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              padding: '16px 32px',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
            onMouseEnter={(e) => {
              const target = e.target as HTMLButtonElement;
              target.style.transform = 'translateY(-2px)';
              target.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.4)';
            }}
            onMouseLeave={(e) => {
              const target = e.target as HTMLButtonElement;
              target.style.transform = 'translateY(0)';
              target.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.3)';
            }}
          >
            <span>🔐</span>
            Yönetim Paneli
          </button>

          <button
            onClick={handleLoginClick}
            style={{
              background: 'transparent',
              color: '#667eea',
              border: '2px solid #667eea',
              padding: '14px 28px',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
            onMouseEnter={(e) => {
              const target = e.target as HTMLButtonElement;
              target.style.background = '#667eea';
              target.style.color = 'white';
              target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              const target = e.target as HTMLButtonElement;
              target.style.background = 'transparent';
              target.style.color = '#667eea';
              target.style.transform = 'translateY(0)';
            }}
          >
            <span>📝</span>
            Giriş Yap
          </button>
        </div>

        <div style={{
          marginTop: '40px',
          padding: '20px',
          background: 'rgba(102, 126, 234, 0.05)',
          borderRadius: '12px',
          border: '1px solid rgba(102, 126, 234, 0.1)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '30px',
            flexWrap: 'wrap'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📊</div>
              <div style={{ fontSize: '14px', color: '#4a5568', fontWeight: '500' }}>
                Raporlama
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔒</div>
              <div style={{ fontSize: '14px', color: '#4a5568', fontWeight: '500' }}>
                Güvenli
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>⚡</div>
              <div style={{ fontSize: '14px', color: '#4a5568', fontWeight: '500' }}>
                Hızlı
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
