const AppError = require("./apiError");
const Product = require("../model/productModel");

// @desc Make sure that products still exist and have enough quantity
const checkStock = async (cartItems) => {
  // 1) Same product can be in many items (different colors), so sum its quantity
  const quantities = {};
  cartItems.forEach((item) => {
    const productId = item.product.toString();
    quantities[productId] = (quantities[productId] || 0) + item.quantity;
  });

  // 2) Compare needed quantity with product quantity
  const productIds = Object.keys(quantities);
  const products = await Product.find({ _id: { $in: productIds } });

  productIds.forEach((productId) => {
    const product = products.find((item) => item._id.toString() === productId);
    if (!product) {
      throw new AppError(`There is no product for this id: ${productId}`, 404);
    }
    if (quantities[productId] > product.quantity) {
      throw new AppError(
        `Not enough quantity of ${product.title}, available: ${Math.max(product.quantity, 0)}`,
        400,
      );
    }
  });
};

module.exports = checkStock;
