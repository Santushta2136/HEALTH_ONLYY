const Order = require('../models/Order');
const Customer = require('../models/Customer');

exports.createOrder = async (req, res) => {
  try {
    const { products, total, customer } = req.body;
    if (!products || products.length === 0) {
      return res.status(400).json({ message: 'Add at least one product to place an order.' });
    }

    const newCustomer = new Customer(customer);
    await newCustomer.save();

    const order = new Order({ products, total, customer, customerId: newCustomer._id });
    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Unable to place order', error });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch orders', error });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch order', error });
  }
};
