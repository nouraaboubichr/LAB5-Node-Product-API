const products = [
  { id: 1, name: 'Laptop Pro', price: 1200.50, stock: 15 },
  { id: 2, name: 'Souris Sans Fil', price: 25.99, stock: 50 },
  { id: 3, name: 'Clavier Mécanique', price: 75.00, stock: 30 }
];
let nextId = 4;

export const productRepository = {
  findAll: async () => products.map(p => ({ ...p })),
  findById: async id => {
    const product = products.find(p => p.id === id);
    return product ? { ...product } : undefined;
  },
  create: async data => {
    const product = { ...data, id: nextId++ };
    products.push(product);
    return { ...product };
  },
  update: async (id, data) => {
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;
    products[index] = { ...data, id };
    return { ...products[index] };
  },
  delete: async id => {
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return false;
    products.splice(index, 1);
    return true;
  }
};
