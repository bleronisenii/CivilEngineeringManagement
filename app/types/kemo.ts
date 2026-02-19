export type Material = {
  id: number;
  name: string;
  unit: string;
  imagePath: string; // e.g. "armature8.jpg" (stored in public/assets)
};

export type DocRow = {
  id: string; // uuid
  createdAt: string; // ISO
  dateText: string; // "en-GB" locale string
  delivery: string | null;

  materialId: number;
  materialName: string;
  unit: string;

  quantity: number;
  price: number;
  sum: number;
};