const addressService = require("../services/addressService");

exports.createAddress = async (req, res) => {
  try {
    const { userId, name, phone, addrDsc, ward, district, province } = req.body;
    console.log(req.body);
    const address = await addressService.createAddress(
      userId,
      name,
      phone,
      addrDsc,
      ward,
      district,
      province
    );
    res.status(201).json(address);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getAllAddresses = async (req, res) => {
  try {
    const addresses = await addressService.getAllAddresses(req.user.id);
    res.status(200).json(addresses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAddressById = async (req, res) => {
  try {
    const address = await addressService.getAddressById(req.params.id);
    res.status(200).json(address);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

exports.updateAddress = async (req, res) => {
  try {
    const { name, phone, addrDsc, ward, district, province } = req.body;
    const address = await addressService.updateAddress(
      req.params.id,
      name,
      phone,
      addrDsc,
      ward,
      district,
      province
    );
    res.status(200).json(address);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const result = await addressService.deleteAddress(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};
