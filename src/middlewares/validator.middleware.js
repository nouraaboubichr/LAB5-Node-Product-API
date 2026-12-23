import { body, param, validationResult } from 'express-validator';

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};
const field = (name, optional) => {
  const rule = body(name);
  return optional ? rule.optional() : rule.exists().withMessage(`Le champ ${name} est obligatoire`).bail();
};
const productRules = (optional = false) => [
  field('name', optional).isString().withMessage('Le nom doit être une chaîne de caractères')
    .bail().trim().notEmpty().withMessage('Le nom est obligatoire'),
  field('price', optional).isFloat({ min: 0 }).withMessage('Le prix doit être un nombre positif ou nul')
    .bail().toFloat(),
  field('stock', optional).isInt({ min: 0 }).withMessage('Le stock doit être un entier positif ou nul')
    .bail().toInt()
];
const objectBody = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ success: false, errors: [{ msg: 'Un objet JSON est requis' }] });
  }
  next();
};
export const validateId = [param('id').isInt({ min: 1, max: Number.MAX_SAFE_INTEGER }).withMessage('Identifiant invalide').toInt(), handleValidation];
export const validateProduct = [objectBody, ...productRules(), handleValidation];
export const validateProductPatch = [objectBody, ...productRules(true), handleValidation];
