export const sitio = {
  nombre: "Evolve Inmobiliaria & Constructora",
  nombreCorto: "Evolve",
  url: "https://evolveinm.com",
  descripcion:
    "Inmobiliaria y constructora en Funza. Casas, bodegas, lotes y edificios en venta y arriendo en la sabana de Bogotá, más interventoría y construcción.",
  whatsapp: { numero: "573115244288", visible: "311 524 4288" },
  correo: "administrativo@evolveinm.com",
  ciudad: "Funza",
  departamento: "Cundinamarca",
  lema: "Soluciones integrales para invertir, construir y crecer.",
} as const;

export const navegacion = [
  { href: "/propiedades", texto: "Propiedades" },
  { href: "/construccion", texto: "Construcción" },
  { href: "/servicios", texto: "Servicios" },
  { href: "/nosotros", texto: "Nosotros" },
  { href: "/contacto", texto: "Contacto" },
] as const;

export const legales = [
  { href: "/privacidad", texto: "Política de privacidad" },
  { href: "/aviso-legal", texto: "Aviso legal" },
] as const;

export const formularioDestino = `https://formsubmit.co/ajax/${sitio.correo}`;
