import type { Barber, Product, Service } from "@/types";

const photo = (path: string) => `/images/${path}`;
export const services: Service[] = [
  { id: "classic", name: "Corte clásico", description: "Un corte limpio y atemporal, trabajado a tu medida.", price: 25, duration: 30, category: "Corte", image: photo("gallery/barber-space.webp") },
  { id: "fade", name: "Fade / Degradado", description: "Transiciones precisas y acabado definido.", price: 35, duration: 45, category: "Corte", image: photo("gallery/fade-detail.webp") },
  { id: "premium", name: "Corte Premium", description: "Asesoría de estilo, corte y acabado completo.", price: 45, duration: 60, category: "Experiencia", image: photo("hero/barber-working.webp") },
  { id: "beard", name: "Perfilado de barba", description: "Forma, simetría y cuidado para un perfil impecable.", price: 20, duration: 20, category: "Barba" },
  { id: "combo", name: "Corte + Barba", description: "Una puesta a punto completa en una sola visita.", price: 50, duration: 60, category: "Experiencia" },
  { id: "wash", name: "Corte + Lavado + Styling", description: "Corte personalizado con lavado y styling final.", price: 55, duration: 60, category: "Experiencia" },
  { id: "brows", name: "Diseño de cejas", description: "Detalle sutil para enmarcar tu expresión.", price: 15, duration: 15, category: "Detalle" },
  { id: "treatment", name: "Tratamiento capilar", description: "Un momento de cuidado para cuero cabelludo y cabello.", price: 40, duration: 30, category: "Cuidado" },
];
export const barbers: Barber[] = [
  { id: "alex", name: "Alex", specialty: "Especialista en fades", description: "Precisión en cada transición y atención al detalle.", image: photo("barbers/alex.webp") },
  { id: "marco", name: "Marco", specialty: "Cortes clásicos y barba", description: "Equilibrio entre técnica tradicional y estilo actual.", image: photo("barbers/marco.webp") },
  { id: "diego", name: "Diego", specialty: "Estilos modernos y diseños", description: "Ideas frescas con acabados hechos a tu medida.", image: photo("barbers/diego.webp") },
];
export const products: Product[] = [
  { id: "matte", name: "Cera Matte Finish", description: "Textura flexible y acabado natural sin brillo.", price: 35, category: "Styling", image: photo("products/matte-finish.webp") },
  { id: "pomade", name: "Pomada Strong Hold", description: "Fijación firme para estilos con estructura.", price: 40, category: "Styling", image: photo("products/pomade.webp") },
  { id: "gel", name: "Gel Styling Pro", description: "Definición ligera para el uso diario.", price: 25, category: "Styling", image: photo("products/styling-gel.webp") },
  { id: "oil", name: "Aceite para barba", description: "Suavidad y cuidado en tu rutina diaria.", price: 30, category: "Barba", image: photo("products/beard-oil.webp") },
  { id: "shampoo", name: "Shampoo fortalecedor", description: "Limpieza refrescante para cabello y cuero cabelludo.", price: 38, category: "Cuidado", image: photo("products/care-kit.webp") },
  { id: "kit", name: "Kit de cuidado masculino", description: "Una selección esencial para tu cuidado personal.", price: 85, category: "Sets", image: photo("products/care-kit.webp") },
];
export const gallery = [
  { src: photo("gallery/fade-detail.webp"), alt: "Herramientas profesionales de barbería", label: "Precisión" },
  { src: photo("gallery/barber-space.webp"), alt: "Barbero trabajando en un espacio de barbería", label: "El espacio" },
  { src: photo("gallery/barber-working.webp"), alt: "Barbero trabajando en un corte", label: "El oficio" },
  { src: photo("barbers/alex.webp"), alt: "Barbero demostrativo en sesión de trabajo", label: "Los detalles" },
  { src: photo("products/matte-finish.webp"), alt: "Productos de cuidado masculino sin marca", label: "Cuidado diario" },
];
