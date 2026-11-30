import type { FotoBasica } from "./medios";

type FotoObra = FotoBasica & { alt: string };

export const fotosObra = {
  alzado_tecnico: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050504/evolve/construccion/alzado-tecnico.jpg", width: 1222, height: 275, alt: "Alzado técnico de muros con arcos, puertas y mobiliario" },
  barra_foto: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050504/evolve/construccion/barra-foto.jpg", width: 1120, height: 840, alt: "Fotografía de la barra terminada con repisas en arco iluminadas" },
  barra_render: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050505/evolve/construccion/barra-render.jpg", width: 990, height: 734, alt: "Render de la barra con repisas en arco y butacas verdes" },
  detalle_tecnico_mueble: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050506/evolve/construccion/detalle-tecnico-mueble.jpg", width: 1243, height: 849, alt: "Plano de detalle con medidas de un mueble de repisas en arco" },
  interiores_sala: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050506/evolve/construccion/interiores-sala.jpg", width: 1851, height: 1235, alt: "Sala con sofá curvo en cuero terracota y piso de baldosa hidráulica" },
  interiores_salon_arco: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050507/evolve/construccion/interiores-salon-arco.jpg", width: 1835, height: 1244, alt: "Salón amplio con sofás terracota, piso de baldosa y arco decorativo al fondo" },
  obra_estructura: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050508/evolve/construccion/obra-estructura.jpg", width: 852, height: 1135, alt: "Obra en construcción con columnas de concreto, andamios y estructura metálica de cubierta" },
  planeacion_equipo: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050508/evolve/construccion/planeacion-equipo.jpg", width: 1500, height: 1052, alt: "Equipo revisando planos, paletas de color y documentos sobre una mesa de trabajo" },
  render_restaurante_arco: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050509/evolve/construccion/render-restaurante-arco.jpg", width: 1152, height: 648, alt: "Render de un restaurante con arco de concreto, barra y sillas verdes" },
  restaurante_celosia: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050509/evolve/construccion/restaurante-celosia.jpg", width: 2198, height: 1467, alt: "Restaurante terminado con celosía de piedra, arco de concreto y mesas de madera" },
  restaurante_mesas: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050510/evolve/construccion/restaurante-mesas.jpg", width: 983, height: 1472, alt: "Mesas de madera en fila con sillas tapizadas y lámparas colgantes" },
  restaurante_salon: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050510/evolve/construccion/restaurante-salon.jpg", width: 2100, height: 1402, alt: "Salón de restaurante con mesas de madera, jardín vertical y celosía de piedra" },
  restaurante_terminado_barra: { url: "https://res.cloudinary.com/dvrz5uflr/image/upload/v1796050511/evolve/construccion/restaurante-terminado-barra.jpg", width: 2175, height: 1452, alt: "Restaurante terminado con arco iluminado, barra y sillas tapizadas en cuero" },
} satisfies Record<string, FotoObra>;

export const etapasObra = [
  { titulo: "Conceptualizamos", texto: "Escuchamos la necesidad, revisamos el espacio y definimos el alcance, el presupuesto y los tiempos.", foto: fotosObra.planeacion_equipo },
  { titulo: "Diseñamos", texto: "Convertimos la idea en planos, renders y especificaciones que se pueden construir.", foto: fotosObra.render_restaurante_arco },
  { titulo: "Materializamos", texto: "Construimos y supervisamos la obra hasta entregar el espacio terminado.", foto: fotosObra.restaurante_terminado_barra },
] as const;

export const serviciosDiseno = [
  {
    id: "arquitectonico",
    titulo: "Diseño arquitectónico",
    subtitulo: "Soluciones arquitectónicas a la medida de cada proyecto.",
    items: ["Diseño y distribución de espacios", "Planos arquitectónicos", "Adecuación y remodelación", "Optimización de espacios"],
    fotos: [
      { foto: fotosObra.restaurante_salon },
      { foto: fotosObra.restaurante_mesas },
    ],
  },
  {
    id: "interiores",
    titulo: "Diseño de interiores",
    subtitulo: "Creamos y transformamos espacios.",
    items: ["Diseño y conceptualización de interiores", "Mobiliario a medida", "Selección de materiales y acabados", "Diseño de iluminación y ambientación"],
    fotos: [
      { foto: fotosObra.interiores_sala },
      { foto: fotosObra.interiores_salon_arco },
    ],
  },
  {
    id: "modelado-3d",
    titulo: "Modelado y visualización 3D",
    subtitulo: "Ves el proyecto antes de construirlo.",
    items: ["Modelos tridimensionales de los espacios", "Renders fotorrealistas", "Visualización de propuestas arquitectónicas", "Presentación de alternativas de diseño"],
    fotos: [
      { foto: fotosObra.barra_render, leyenda: "Render: propuesta de diseño" },
      { foto: fotosObra.barra_foto, leyenda: "Fotografía: proyecto ejecutado" },
    ],
  },
  {
    id: "desarrollo-tecnico",
    titulo: "Desarrollo técnico de diseño",
    subtitulo: "Documentación y detalle para la ejecución.",
    items: ["Planos constructivos", "Detalles arquitectónicos", "Especificaciones de materiales y acabados", "Planimetría para la ejecución de proyectos"],
    plano: true,
    fotos: [
      { foto: fotosObra.detalle_tecnico_mueble },
      { foto: fotosObra.alzado_tecnico },
    ],
  },
] as const;

export const ingenieria = [
  "Construcción residencial",
  "Construcción industrial",
  "Edificaciones comerciales",
  "Estructura metálica",
  "Estructura convencional o modular",
  "Redes eléctricas de media y baja tensión, y sistemas de apantallamiento",
  "Sistemas eléctricos AC y DC",
  "Redes hidráulicas y sanitarias",
  "Redes de gas",
  "Redes contra incendio",
  "Infraestructura vial: vías urbanas y rurales, puentes, intersecciones y estacionamientos",
  "Sistemas solares fotovoltaicos",
  "Respaldo de energía",
  "Seguridad electrónica",
  "Interventoría y eficiencia energética",
] as const;

export const gruposApoyo = [
  {
    id: "consultoria",
    titulo: "Consultoría en ingeniería",
    items: ["Diseños estructurales", "Diseños eléctricos", "Diseños hidrosanitarios", "Diseños de redes de gas", "Diseños de redes contra incendio", "Diseños arquitectónicos", "Diseño de vías", "Interventorías"],
  },
  {
    id: "mantenimiento",
    titulo: "Mantenimientos preventivos",
    items: ["Mantenimiento industrial", "Mantenimiento arquitectónico", "Mantenimiento locativo"],
  },
  {
    id: "inversiones",
    titulo: "Inversiones",
    items: ["Fondos de inversión", "Investigación y desarrollo de nuevos negocios", "Administración, compra y venta de bienes inmuebles", "Creación de empresas"],
  },
] as const;
