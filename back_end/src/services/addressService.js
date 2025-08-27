const Address = require("../models/Address");

exports.createAddress = async (
  userId,
  name,
  phone,
  addrDsc,
  ward,
  district,
  province
) => {
  const address = new Address({
    userId,
    name,
    phone,
    addrDsc,
    ward,
    district,
    province,
  });
  await address.save();
  return address;
};

exports.getAllAddresses = async (userId) => {
  return await Address.find({ userId });
};

exports.getAddressById = async (addressId) => {
  const address = await Address.findById(addressId);
  if (!address) throw new Error("Address not found");
  return address;
};

exports.updateAddress = async (
  addressId,
  name,
  phone,
  addrDsc,
  ward,
  district,
  province
) => {
  const address = await Address.findById(addressId);
  if (!address) throw new Error("Address not found");

  address.name = name || address.name;
  address.phone = phone || address.phone;
  address.addrDsc = addrDsc || address.addrDsc;
  address.ward = ward || address.ward;
  address.district = district || address.district;
  address.province = province || address.province;
  await address.save();

  return address;
};

exports.deleteAddress = async (addressId) => {
  const address = await Address.findByIdAndDelete(addressId);
  if (!address) throw new Error("Address not found");
  return { message: "Address deleted successfully" };
};
