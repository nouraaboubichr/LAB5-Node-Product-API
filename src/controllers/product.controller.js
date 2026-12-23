import { productService } from '../services/product.service.js';

export const productController = {
  getAll: async (req, res, next) => {
    try {
      const products = await productService.getAllProducts();
      res.status(200).json({ success: true, count: products.length, data: products });
    } catch (error) { next(error); }
  },
  getById: async (req, res, next) => {
    try {
      const product = await productService.getProductById(Number(req.params.id));
      res.status(200).json({ success: true, data: product });
    } catch (error) { next(error); }
  },
  create: async (req, res, next) => {
    try {
      const { name, price, stock } = req.body;
      const data = await productService.createProduct({ name, price, stock });
      res.status(201).location('/api/products/' + data.id)
        .json({ success: true, message: 'Produit créé avec succès', data });
    } catch (error) { next(error); }
  },
  update: async (req, res, next) => {
    try {
      const { name, price, stock } = req.body;
      const data = await productService.updateProduct(Number(req.params.id), { name, price, stock });
      res.status(200).json({ success: true, message: 'Produit mis à jour avec succès', data });
    } catch (error) { next(error); }
  },
  patch: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const data = await productService.getProductById(id);
      for (const field of ['name', 'price', 'stock']) {
        if (Object.hasOwn(req.body, field)) data[field] = req.body[field];
      }
      const updated = await productService.updateProduct(id, data);
      res.status(200).json({ success: true, message: 'Produit modifié partiellement avec succès', data: updated });
    } catch (error) { next(error); }
  },
  remove: async (req, res, next) => {
    try {
      await productService.deleteProduct(Number(req.params.id));
      res.status(204).send();
    } catch (error) { next(error); }
  }
};
