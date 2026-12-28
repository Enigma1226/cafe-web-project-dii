export type MenuCategory = "Kopi" | "Non-Kopi" | "Makanan";

export type MenuVariantOption = {
  label: string;
  priceDelta: number;
};

export type MenuVariantGroup = {
  name: string;
  options: MenuVariantOption[];
};

export type MenuProduct = {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description?: string;
  available: boolean;
  /** Opsional: path/URL gambar produk, akan diisi nanti */
  imageUrl?: string;
  variants?: MenuVariantGroup[];
};

export const DUMMY_MENU: MenuProduct[] = [
  {
    id: "menu-1",
    name: "Kopi Susu Gula Aren",
    category: "Kopi",
    price: 22000,
    description: "Espresso dengan susu segar dan gula aren asli.",
    available: true,
    variants: [
      {
        name: "Suhu",
        options: [
          { label: "Ice", priceDelta: 0 },
          { label: "Hot", priceDelta: 0 },
        ],
      },
      {
        name: "Ukuran",
        options: [
          { label: "Regular", priceDelta: 0 },
          { label: "Large", priceDelta: 5000 },
        ],
      },
      {
        name: "Gula",
        options: [
          { label: "Normal", priceDelta: 0 },
          { label: "Less Sugar", priceDelta: 0 },
          { label: "No Sugar", priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: "menu-2",
    name: "Americano",
    category: "Kopi",
    price: 18000,
    description: "Double shot espresso dengan karakter bold dan bersih.",
    available: true,
    variants: [
      {
        name: "Suhu",
        options: [
          { label: "Ice", priceDelta: 0 },
          { label: "Hot", priceDelta: 0 },
        ],
      },
      {
        name: "Ukuran",
        options: [
          { label: "Regular", priceDelta: 0 },
          { label: "Large", priceDelta: 4000 },
        ],
      },
    ],
  },
  {
    id: "menu-3",
    name: "Matcha Latte",
    category: "Non-Kopi",
    price: 25000,
    description: "Bubuk matcha premium dengan susu creamy.",
    available: true,
    variants: [
      {
        name: "Suhu",
        options: [
          { label: "Ice", priceDelta: 0 },
          { label: "Hot", priceDelta: 0 },
        ],
      },
      {
        name: "Gula",
        options: [
          { label: "Normal", priceDelta: 0 },
          { label: "Less Sugar", priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: "menu-4",
    name: "Chocolate Signature",
    category: "Non-Kopi",
    price: 24000,
    description: "Cokelat pekat yang lembut, cocok dinikmati hangat atau dingin.",
    available: true,
    variants: [
      {
        name: "Suhu",
        options: [
          { label: "Ice", priceDelta: 0 },
          { label: "Hot", priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: "menu-5",
    name: "Nasi Goreng Kampung",
    category: "Makanan",
    price: 28000,
    description: "Nasi goreng spesial dengan telur mata sapi dan kerupuk.",
    available: true,
    variants: [
      {
        name: "Level Pedas",
        options: [
          { label: "Tidak Pedas", priceDelta: 0 },
          { label: "Sedang", priceDelta: 0 },
          { label: "Pedas", priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: "menu-6",
    name: "Rice Bowl Chicken Katsu",
    category: "Makanan",
    price: 32000,
    description: "Nasi hangat dengan ayam katsu renyah dan saus pilihan.",
    available: true,
    variants: [
      {
        name: "Saus",
        options: [
          { label: "Teriyaki", priceDelta: 0 },
          { label: "Blackpepper", priceDelta: 2000 },
          { label: "Sambal Matah", priceDelta: 3000 },
        ],
      },
    ],
  },
  {
    id: "menu-7",
    name: "Kentang Goreng",
    category: "Makanan",
    price: 16000,
    description: "Kentang goreng renyah dengan saus sambal dan mayones.",
    available: true,
  },
  {
    id: "menu-8",
    name: "Croissant Butter",
    category: "Makanan",
    price: 20000,
    description: "Pastry berlapis lembut dengan aroma butter wangi.",
    available: true,
  },
];
