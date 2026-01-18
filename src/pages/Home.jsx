export default function Home({ onNavigate }) {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: 'calc(100vh - 120px)',
      padding: '32px',
      textAlign: 'center'
    }}>
      <div style={{ 
        fontSize: '80px', 
        marginBottom: '24px',
        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))'
      }}>
        🎵
      </div>
      
      <h1 style={{ 
        fontSize: '48px', 
        marginBottom: '16px',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #8B4513 0%, #CD853F 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        letterSpacing: '-0.5px'
      }}>
        Sadja Path
      </h1>
      
      <p style={{ 
        fontSize: '20px', 
        color: '#666', 
        marginBottom: '48px',
        maxWidth: '500px',
        fontWeight: '400',
        lineHeight: '1.6'
      }}>
        Aprende las swaras de la música clásica de la India de manera interactiva
      </p>
      
      <button
        onClick={() => onNavigate('lessons')}
        style={{
          fontSize: '18px',
          fontWeight: '600',
          padding: '16px 48px',
          backgroundColor: '#8B4513',
          color: 'white',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(139, 69, 19, 0.3)',
          transition: 'all 0.3s ease',
          letterSpacing: '0.5px'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 6px 16px rgba(139, 69, 19, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 69, 19, 0.3)';
        }}
      >
        Comenzar →
      </button>
    </div>
  );
}