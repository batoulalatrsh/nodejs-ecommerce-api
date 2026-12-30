const stripe = require("stripe")(process.env.STRIPE_SECRET);
const asyncHandler = require("express-async-handler");
const Order = require("../model/orderModel");
const Cart = require("../model/cartModel");
const Product = require("../model/productModel");
const factory = require("./handlersFactory");
const AppError = require("../utils/apiError");
const checkStock = require("../utils/checkStock");

// @desc   Create cash order
// @route  POST /api/v1/orders/cartId
// @access Protected/user

exports.createCashOrder = asyncHandler(async (req, res, next) => {
  // app settings
  const shippingPrice = 0;
  const taxPrice = 0;

  // 1) Get cart depent on cartId and logged user
  const cart = await Cart.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!cart) {
    return next(new AppError("There is no cart with this id", 404));
  }
  await checkStock(cart.cartItems);

  // 2) Get order price depend on cart price "Check if coupon apply"
  const cartPrice = cart.totalPriceAfterDiscount ?? cart.totalCartPrice;

  const totalOrderPrice = cartPrice + taxPrice + shippingPrice;

  // 3) Create order with default payment method "Cash"
  const order = await Order.create({
    user: req.user._id,
    cartItems: cart.cartItems,
    shippingAddress: req.body.shippingAddress,
    totalOrderPrice,
  });

  // 4) After creating order, decreament product quantity, increment product sold
  if (order) {
    const bulkOption = cart.cartItems.map((item) => ({
      updateOne: {
        filter: { _id: item.product },
        update: { $inc: { quantity: -item.quantity, sold: +item.quantity } },
      },
    }));
    await Product.bulkWrite(bulkOption, {});

    // 5) Clear cart depend on cartId
    await Cart.findByIdAndDelete(req.params.id);
  }

  res.status(200).json({
    status: "success",
    data: order,
  });
});

exports.filterOrderForLoggedUser = asyncHandler(async (req, res, next) => {
  if (req.user.role === "user") {
    req.filterObj = { user: req.user._id };
  }
  next();
});

// @desc   Get all orders
// @route  GET /api/v1/orders
// @access Protected/User-Manger-Admin
exports.getAllOrders = factory.getAll(Order);

// @desc   Get specific order
// @route  GET /api/v1/orders/:orderId
// @access Protected/User-Manger-Admin
exports.findSpecificOrder = asyncHandler(async (req, res, next) => {
  // User can get only his orders
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!order) {
    return next(
      new AppError(`There is no such a order id: ${req.params.id}`, 404),
    );
  }
  res.status(200).json({ data: order });
});

// @desc   Update order paid status to paid
// @route  PUT /api/v1/orders/:id/pay
// @access Protected/Manger-Admin
exports.updateOrderToPaid = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(
      new AppError(`There is no such a order id: ${req.params.id}`, 404),
    );
  }

  // Update order to paid
  order.isPaid = true;
  order.paidAt = Date.now();

  const updatedOrder = await order.save();

  res.status(200).json({
    status: "success",
    data: updatedOrder,
  });
});

// @desc   Update order delivered status to delivered
// @route  PUT /api/v1/orders/:id/delivered
// @access Protected/Manger-Admin
exports.updateOrderToDelivered = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return next(
      new AppError(`There is no such a order id: ${req.params.id}`, 404),
    );
  }

  // Update order to paid
  order.isDelivered = true;
  order.deliverAt = Date.now();

  const updatedOrder = await order.save();

  res.status(200).json({
    status: "success",
    data: updatedOrder,
  });
});

// @desc   Get check session from stripe and send it as a response
// @route  GET /api/v1/orders/checkout-session/cartId
// @access Protected/user
exports.checkoutSession = asyncHandler(async (req, res, next) => {
  // app settings
  const shippingPrice = 0;
  const taxPrice = 0;

  // 1) Get cart depent on cartId and logged user
  const cart = await Cart.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!cart) {
    return next(new AppError("There is no cart with this id", 404));
  }
  await checkStock(cart.cartItems);

  // 2) Get order price depend on cart price "Check if coupon apply"
  const cartPrice = cart.totalPriceAfterDiscount ?? cart.totalCartPrice;

  const totalOrderPrice = cartPrice + taxPrice + shippingPrice;

  // 3) Create stripe checkout session
  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        price_data: {
          product_data: {
            name: `Order for ${req.user.name}`,
          },
          unit_amount: Math.round(totalOrderPrice * 100),
          currency: "egp",
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `${req.protocol}://${req.get("host")}/orders`,
    cancel_url: `${req.protocol}://${req.get("host")}/cart`,

    customer_email: req.user.email,
    client_reference_id: req.params.id,
    metadata: req.body.shippingAddress,
  });

  // 4) Send session to response
  res.status(200).json({ status: "success", session });
});

const createCardOrder = async (session) => {
  const cartId = session.client_reference_id;
  const shippingAddress = session.metadata;
  const orderPrice = session.amount_total / 100;

  const cart = await Cart.findById(cartId);

  // Cart is deleted after creating order, so this event was handled before
  if (!cart) {
    console.log(`There is no cart for this session: ${session.id}`);
    return;
  }

  // Create order
  const order = await Order.create({
    user: cart.user,
    cartItems: cart.cartItems,
    shippingAddress,
    totalOrderPrice: orderPrice,
    isPaid: true,
    paidAt: Date.now(),
    paymentMethodType: "card",
  });
  if (order) {
    const bulkOption = cart.cartItems.map((item) => ({
      updateOne: {
        filter: { _id: item.product },
        update: { $inc: { quantity: -item.quantity, sold: +item.quantity } },
      },
    }));
    await Product.bulkWrite(bulkOption, {});

    // 5) Clear cart depend on cartId
    await Cart.findByIdAndDelete(cartId);
  }
};

exports.webhookCheckout = asyncHandler(async (req, res, next) => {
  let event;
  if (process.env.STRIPE_WEBHOOK_SECRET) {
    // Get the signature sent by Stripe
    const signature = req.headers["stripe-signature"];
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET,
      );
    } catch (err) {
      console.log(`⚠️ Webhook signature verification failed.`, err.message);
      return res.sendStatus(400);
    }
  }
  if (event.type === "checkout.session.completed") {
    // Create order
    await createCardOrder(event.data.object);
  }

  res.status(200).json({ received: true });
});
