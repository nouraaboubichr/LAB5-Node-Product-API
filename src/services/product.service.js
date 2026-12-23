import { productRepository } from '../repositories/product.repository.js';
import { Product } from '../models/product.model.js';

function validateProduct(data) {
  try {
    return new Product(data.name, data.price, data.stock);
  } catch (error) {
    error.status = 400;
    throw error;
  }
}

function notFound() {
  return Object.assign(new Error('Produit non trouvé'), { status: 404 });
}

export const productService = {
  getAllProducts: async () => productRepository.findAll(),
  getProductById: async id => {
    const product = await productRepository.findById(id);
    if (!product) throw notFound();
    return product;
  },
  createProduct: async data => productRepository.create(validateProduct(data)),
  updateProduct: async (id, data) => {
    await productService.getProductById(id);
    const updated = await productRepository.update(id, validateProduct(data));
    if (!updated) throw notFound();
    return updated;
  },
  deleteProduct: async id => {
    if (!await productRepository.delete(id)) throw notFound();
    return true;
  }
};
