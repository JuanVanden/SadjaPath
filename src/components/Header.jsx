import TampuraPlayer from './TampuraPlayer';

export default function Header({ currentXP, recordXP }) {
  return (
    <header style={{ 
      background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 50%, #CD853F 100%)',
      padding: '24px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
      borderBottom: '4px solid #6B3410',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Mandala de fondo */}
      <div style={{
        position: 'absolute',
        top: '-50px',
        right: '-50px',
        width: '300px',
        height: '300px',
        backgroundImage: 'url(/mandala.svg)',
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        opacity: 0.6,
        transform: 'rotate(45deg)',
        filter: 'brightness(1.5)'
      }} />

      {/* Segunda mandala a la izquierda */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '-80px',
        width: '250px',
        height: '250px',
        backgroundImage: 'url(/mandala.svg)',
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        opacity: 0.4,
        transform: 'rotate(-30deg)',
        filter: 'brightness(1.5)'
      }} />

      <div style={{ 
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'relative',
        zIndex: 1,
        paddingLeft: '80px',
        paddingRight: '100px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Logo circular - 30% más grande (50px → 65px) */}
          <div style={{
            width: '65px',
            height: '65px',
            borderRadius: '50%',
            background: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
            overflow: 'hidden'
          }}>
            <img 
              src="/logo.png" 
              alt="Sadja Path Logo"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </div>
          <h1 style={{ 
            margin: 0, 
            fontSize: '28px',
            fontWeight: 'bold',
            color: 'white',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
            letterSpacing: '1px'
          }}>
            Sadja Path
          </h1>
        </div>
        
        <div style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center'
        }}>
          {/* Récord */}
          <div style={{
            backgroundColor: 'rgba(255,215,0,0.2)',
            backdropFilter: 'blur(10px)',
            padding: '8px 16px',
            borderRadius: '20px',
            border: '2px solid rgba(255,215,0,0.4)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
          }}>
            <div style={{ 
              fontSize: '10px',
              color: 'rgba(255,255,255,0.9)',
              fontWeight: '500',
              marginBottom: '2px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              🏆 Récord
            </div>
            <div style={{ 
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#FFD700',
              textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
            }}>
              {recordXP}
            </div>
          </div>
          
          {/* XP Total */}
          <div style={{
            backgroundColor: 'rgba(255,255,255,0.25)',
            backdropFilter: 'blur(10px)',
            padding: '12px 24px',
            borderRadius: '24px',
            border: '2px solid rgba(255,255,255,0.3)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
          }}>
            <div style={{ 
              fontSize: '12px',
              color: 'rgba(255,255,255,0.9)',
              fontWeight: '500',
              marginBottom: '4px',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              XP Total
            </div>
            <div style={{ 
              fontSize: '28px',
              fontWeight: 'bold',
              color: 'white',
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
            }}>
              {currentXP}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}