import { Brand } from '../models/Brand.js';
import { HttpError } from '../utils/HttpError.js';

function toBrand(brand) {
  return {
    id: String(brand._id),
    name: brand.name,
    code: brand.code,
    description: brand.description,
    isActive: brand.isActive,
    createdAt: brand.createdAt,
    updatedAt: brand.updatedAt,
  };
}

export async function listBrands(request, response) {
  const brands = await Brand.find().sort({ name: 1 }).lean();
  return response.json({ data: brands.map(toBrand) });
}

export async function createBrand(request, response) {
  const input = request.validated.body;
  if (await Brand.exists({ code: input.code })) {
    throw new HttpError(409, 'BRAND_CODE_EXISTS', 'A brand with that code already exists.');
  }
  const brand = await Brand.create(input);
  return response.status(201).json({ data: toBrand(brand) });
}

export async function updateBrand(request, response) {
  const { brandId } = request.validated.params;
  const input = request.validated.body;
  const brand = await Brand.findById(brandId);
  if (!brand) throw new HttpError(404, 'BRAND_NOT_FOUND', 'No brand with that id was found.');
  if (input.code && input.code !== brand.code && await Brand.exists({ code: input.code })) {
    throw new HttpError(409, 'BRAND_CODE_EXISTS', 'A brand with that code already exists.');
  }
  Object.assign(brand, input);
  await brand.save();
  return response.json({ data: toBrand(brand) });
}