// Sistema de NÁCAR (skill diseno-interfaces): 2 familias, 3 grosores, 8 tamaños en escala, 1 padding de sección.
export default {
  content: { relative: true, files: ['./index.html', './src/**/*.{ts,tsx}'] },
  theme: {
    extend: {
      colors: {
        grafito: 'var(--grafito)', superficie: 'var(--superficie)', linea: 'var(--linea)',
        perla: 'var(--perla)', niebla: 'var(--niebla)',
        rosa: 'var(--rosa)', azul: 'var(--azul)', amarillo: 'var(--amarillo)',
        papel: 'var(--papel)', tinta: 'var(--tinta)',
      },
      fontFamily: { texto: 'var(--f-texto)', serif: 'var(--f-serif)' },
      fontSize: {
        xs: ['13px', { lineHeight: '1.45' }],
        sm: ['15px', { lineHeight: '1.55' }],
        base: ['17px', { lineHeight: '1.6' }],
        lg: ['clamp(18px, 1.2vw + 14px, 21px)', { lineHeight: '1.5' }],
        xl: ['clamp(20px, 1.4vw + 15px, 26px)', { lineHeight: '1.25' }],
        '2xl': ['clamp(26px, 2.2vw + 16px, 36px)', { lineHeight: '1.15' }],
        '3xl': ['clamp(36px, 4vw + 16px, 64px)', { lineHeight: '1.05' }],
        display: ['clamp(44px, 7vw + 12px, 120px)', { lineHeight: '0.98' }],
      },
      maxWidth: { contenido: '72rem', lectura: '40rem' },
    },
  },
  plugins: [],
}
