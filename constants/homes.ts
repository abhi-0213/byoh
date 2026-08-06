export type Home = {
  id: string;
  title: string;
  location: string;
  region: string;
  price: number;
  rating: number;
  reviews: number;
  guests: number;
  bedrooms: number;
  baths: number;
  nights: number;
  tag: string;
  description: string;
  host: string;
  hostRole: string;
  amenities: string[];
  image: string;
  gallery: string[];
};

export const destinations = [
  'Tuscany',
  'Kyoto',
  'Mallorca',
  'Lisbon',
  'Bali',
  'Amalfi',
] as const;

export const homes: Home[] = [
  {
    id: '1',
    title: 'Casa di Luce',
    location: 'Val d’Orcia, Tuscany',
    region: 'Tuscany',
    price: 680,
    rating: 4.98,
    reviews: 214,
    guests: 6,
    bedrooms: 3,
    baths: 2,
    nights: 1,
    tag: 'Editor’s pick',
    description:
      'A restored stone farmhouse wrapped in olive groves. Morning light floods the atrium, and evenings settle over the valley with quiet ceremony.',
    host: 'Giulia Moretti',
    hostRole: 'Architect & host',
    amenities: ['Infinity pool', 'Chef kitchen', 'Olive grove', 'Fireplace'],
    image:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80',
    ],
  },
  {
    id: '2',
    title: 'Kumo House',
    location: 'Arashiyama, Kyoto',
    region: 'Kyoto',
    price: 520,
    rating: 4.96,
    reviews: 168,
    guests: 4,
    bedrooms: 2,
    baths: 2,
    nights: 1,
    tag: 'Quiet stay',
    description:
      'A contemporary machiya where cedar, paper, and water meet. Designed for stillness — every corridor frames a garden vignette.',
    host: 'Haruto Saito',
    hostRole: 'Design steward',
    amenities: ['Private onsen', 'Tea room', 'Garden path', 'Tatami suite'],
    image:
      'https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cd00?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80',
    ],
  },
  {
    id: '3',
    title: 'Casa Brava',
    location: 'Deià, Mallorca',
    region: 'Mallorca',
    price: 740,
    rating: 4.99,
    reviews: 97,
    guests: 8,
    bedrooms: 4,
    baths: 3,
    nights: 1,
    tag: 'Sea cliff',
    description:
      'Whitewashed volumes perched above the Mediterranean. Open-air living rooms, salt-washed linen, and a pool that disappears into the horizon.',
    host: 'Elena Vidal',
    hostRole: 'Collector host',
    amenities: ['Cliff pool', 'Outdoor kitchen', 'Sea terrace', 'Wine cellar'],
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80',
    ],
  },
  {
    id: '4',
    title: 'Miradouro Loft',
    location: 'Alfama, Lisbon',
    region: 'Lisbon',
    price: 310,
    rating: 4.94,
    reviews: 312,
    guests: 3,
    bedrooms: 1,
    baths: 1,
    nights: 1,
    tag: 'City gem',
    description:
      'A sculpted loft overlooking terracotta rooftops. Soft plaster walls, Portuguese tile accents, and golden-hour light that stays for dinner.',
    host: 'Rui Almeida',
    hostRole: 'Local curator',
    amenities: ['City view', 'Record library', 'Espresso bar', 'Balcony'],
    image:
      'https://images.unsplash.com/photo-1600047509782-20d39509f26d?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1600585154084-4e5fe7c39198?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1400&q=80',
    ],
  },
  {
    id: '5',
    title: 'Sawah Pavilion',
    location: 'Ubud, Bali',
    region: 'Bali',
    price: 450,
    rating: 4.97,
    reviews: 189,
    guests: 5,
    bedrooms: 2,
    baths: 2,
    nights: 1,
    tag: 'Rice terrace',
    description:
      'Open-air pavilions floating above emerald paddies. Hand-carved teak, outdoor baths, and a soundtrack of water and wind.',
    host: 'Maya Wijaya',
    hostRole: 'Estate host',
    amenities: ['Outdoor bath', 'Yoga deck', 'Butler service', 'Jungle pool'],
    image:
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
    ],
  },
  {
    id: '6',
    title: 'Villa Sole',
    location: 'Positano, Amalfi',
    region: 'Amalfi',
    price: 890,
    rating: 5.0,
    reviews: 76,
    guests: 7,
    bedrooms: 4,
    baths: 3,
    nights: 1,
    tag: 'Coastal icon',
    description:
      'Cascading terraces carved into the cliffside. Lemon trees, linen canopies, and a private path down to turquoise water.',
    host: 'Sofia Romano',
    hostRole: 'Heritage host',
    amenities: ['Private beach path', 'Lemon garden', 'Chef on request', 'Sunset deck'],
    image:
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1600607687644-c7171b42498b?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?auto=format&fit=crop&w=1400&q=80',
    ],
  },
];

export function getHomeById(id: string) {
  return homes.find((home) => home.id === id);
}
