// Íconos vectoriales minimalistas (estilo Wonder Blocks / Khan Academy) por unidad
export default function UnitIllustration({ unitId, size = 40 }) {
  const renderGlyph = () => {
    switch (unitId) {
      case 'b1': // Tonos, Semitonos y 12 Notas (saltos entre trastes)
        return (
          <>
            <line x1="8" y1="26" x2="32" y2="26" stroke="currentColor" strokeWidth="1.6" opacity="0.45" />
            <line x1="14" y1="16" x2="14" y2="30" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
            <line x1="26" y1="16" x2="26" y2="30" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
            <circle cx="11" cy="26" r="3" fill="var(--primary-color)" />
            <circle cx="29" cy="26" r="3" fill="currentColor" />
            <path d="M11 21 C15 11, 25 11, 29 21" fill="none" stroke="var(--primary-color)" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )
      case 'b2': // El Mapa del Mástil
        return (
          <>
            <rect x="8" y="10" width="24" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
            <line x1="16" y1="10" x2="16" y2="30" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
            <line x1="24" y1="10" x2="24" y2="30" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
            <line x1="8" y1="17" x2="32" y2="17" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
            <line x1="8" y1="23" x2="32" y2="23" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
            <circle cx="12" cy="23" r="2.6" fill="var(--primary-color)" />
            <circle cx="28" cy="17" r="2.6" fill="var(--primary-color)" />
          </>
        )
      case 'b3': // Pulso, BPM y Compás (metrónomo)
        return (
          <>
            <path d="M12 31 L17 10 L23 10 L28 31 Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" opacity="0.65" />
            <line x1="20" y1="28" x2="27" y2="13" stroke="var(--primary-color)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="25" cy="17" r="2.4" fill="var(--primary-color)" />
            <line x1="14" y1="25" x2="26" y2="25" stroke="currentColor" strokeWidth="1.3" opacity="0.4" />
          </>
        )
      case 'b4': // Figuras Rítmicas
        return (
          <>
            <path d="M16 26 V12 L28 10 V24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="16" y1="16" x2="28" y2="14" stroke="var(--primary-color)" strokeWidth="1.8" />
            <ellipse cx="13.5" cy="26.5" rx="3.2" ry="2.4" fill="var(--primary-color)" />
            <ellipse cx="25.5" cy="24.5" rx="3.2" ry="2.4" fill="currentColor" />
          </>
        )
      case 'b5': // Intervalos Esenciales
        return (
          <>
            <circle cx="12" cy="25" r="3" fill="var(--primary-color)" />
            <circle cx="28" cy="15" r="3" fill="var(--primary-color)" />
            <line x1="14.5" y1="23.5" x2="25.5" y2="16.5" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2.5 2.5" />
            <path d="M12 13 H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
            <path d="M20 27 H28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
          </>
        )
      case 'b6': // Geometría en la Guitarra
        return (
          <>
            <polygon points="12,26 20,12 28,26" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
            <circle cx="12" cy="26" r="2.6" fill="var(--primary-color)" />
            <circle cx="20" cy="12" r="2.6" fill="currentColor" />
            <circle cx="28" cy="26" r="2.6" fill="var(--primary-color)" />
          </>
        )
      case 'b7': // Tríadas y Power Chords
        return (
          <>
            <rect x="10" y="24" width="20" height="4.5" rx="2" fill="var(--primary-color)" />
            <rect x="10" y="17.5" width="20" height="4.5" rx="2" fill="currentColor" opacity="0.6" />
            <rect x="10" y="11" width="20" height="4.5" rx="2" fill="currentColor" opacity="0.3" />
          </>
        )
      case 'b8': // Séptimas y Cejillas
        return (
          <>
            <rect x="10" y="11" width="4" height="18" rx="2" fill="var(--primary-color)" />
            <circle cx="21" cy="15" r="2.4" fill="currentColor" />
            <circle cx="27" cy="20" r="2.4" fill="currentColor" />
            <circle cx="21" cy="25" r="2.4" fill="currentColor" opacity="0.6" />
          </>
        )
      case 'b9': // La Escala Mayor (escalera ascendente)
        return (
          <>
            <path d="M9 28 H15 V23 H21 V18 H27 V12 H31" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="28" r="2.3" fill="var(--primary-color)" />
            <circle cx="29" cy="12" r="2.3" fill="var(--primary-color)" />
          </>
        )
      case 'b10': // Escala Menor y Relativa
        return (
          <>
            <path d="M9 15 C14 15, 16 25, 22 25 C26 25, 28 20, 31 20" fill="none" stroke="var(--primary-color)" strokeWidth="1.9" strokeLinecap="round" />
            <path d="M9 23 C14 23, 17 14, 23 14 C27 14, 29 17, 31 17" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
          </>
        )
      case 'b11': // Pentatónica Menor y Cajas
        return (
          <>
            <rect x="10" y="10" width="20" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.4" />
            <circle cx="14" cy="14" r="2.3" fill="var(--primary-color)" />
            <circle cx="26" cy="14" r="2.3" fill="currentColor" />
            <circle cx="14" cy="20" r="2.3" fill="currentColor" />
            <circle cx="26" cy="20" r="2.3" fill="var(--primary-color)" />
            <circle cx="20" cy="26" r="2.3" fill="currentColor" />
          </>
        )
      case 'b12': // Armonía Funcional
        return (
          <>
            <circle cx="11" cy="20" r="3" fill="var(--primary-color)" />
            <circle cx="20" cy="13" r="2.8" fill="currentColor" opacity="0.7" />
            <circle cx="29" cy="20" r="3" fill="var(--primary-color)" />
            <circle cx="20" cy="27" r="2.8" fill="currentColor" opacity="0.45" />
            <path d="M13.5 18 L17.5 14.8 M22.5 14.8 L26.5 18 M26.5 22 L22.5 25.2 M17.5 25.2 L13.5 22" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
          </>
        )
      default: // Lectura: Tablaturas y Pentagrama
        return (
          <>
            {[12, 16, 20, 24, 28].map(y => (
              <line key={y} x1="9" y1={y} x2="31" y2={y} stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
            ))}
            <circle cx="16" cy="24" r="2.6" fill="var(--primary-color)" />
            <circle cx="24" cy="16" r="2.6" fill="var(--primary-color)" />
          </>
        )
    }
  }

  return (
    <div className="unit-icon-box" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 40 40">
        {renderGlyph()}
      </svg>
    </div>
  )
}
