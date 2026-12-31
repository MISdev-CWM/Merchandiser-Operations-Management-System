export function toSafeCustomer(customer) {
  return {
    id: String(customer._id),
    customerId: customer.customerId,
    name: customer.name,
    address: customer.address,
    latitude: customer.latitude,
    longitude: customer.longitude,
    phoneNumber: customer.phoneNumber,
    mobileNumber: customer.mobileNumber,
    routeId: customer.routeId,
    categoryId: customer.categoryId,
    classId: customer.classId,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  };
}
