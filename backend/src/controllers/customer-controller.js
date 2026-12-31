import { randomUUID } from 'node:crypto';
import { Customer } from '../models/Customer.js';
import { HttpError } from '../utils/HttpError.js';
import { addMonths } from '../utils/add-months.js';
import { toSafeCustomer } from '../utils/safe-customer.js';

const DELETE_AFTER_MONTHS = 2;

function generateCustomerId() {
  return `CUS-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

export async function createCustomer(request, response) {
  const customer = await Customer.create({
    ...request.validated.body,
    customerId: generateCustomerId(),
  });
  return response.status(201).json({ data: toSafeCustomer(customer) });
}

export async function updateCustomer(request, response) {
  const customer = await Customer.findOneAndUpdate(
    { customerId: request.validated.params.customerId },
    { $set: request.validated.body },
    { returnDocument: 'after', runValidators: true },
  );
  if (!customer) throw new HttpError(404, 'CUSTOMER_NOT_FOUND', 'Customer not found.');
  return response.json({ data: toSafeCustomer(customer) });
}

export async function deleteCustomer(request, response) {
  const customer = await Customer.findOne({ customerId: request.validated.params.customerId });
  if (!customer) throw new HttpError(404, 'CUSTOMER_NOT_FOUND', 'Customer not found.');
  if (!customer.createdAt) {
    throw new HttpError(409, 'CUSTOMER_AGE_UNKNOWN', 'This customer has no creation date, so it cannot be deleted.');
  }

  const deletableFrom = addMonths(customer.createdAt, DELETE_AFTER_MONTHS);
  if (new Date() < deletableFrom) {
    throw new HttpError(
      409,
      'CUSTOMER_TOO_RECENT',
      `Customers can only be deleted 2 months after creation. This customer can be deleted from ${deletableFrom.toISOString()}.`,
    );
  }

  await Customer.deleteOne({ _id: customer._id });
  return response.status(204).send();
}
