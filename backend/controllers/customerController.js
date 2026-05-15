const Customer = require('../models/Customer');

exports.getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch customers', error });
  }
};

exports.createCustomer = async (customerData) => {
  const customer = new Customer(customerData);
  return await customer.save();
};
