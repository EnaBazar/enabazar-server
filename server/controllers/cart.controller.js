

import CartProductModel from "../models/cartproduct.model.js";
import productmodel from "../models/product.model.js";

// Add Cart Item
export async function AddToCartItemController(request, response) {
  try {
    const userId = request.userId;

    const {
      productTitle,
      image,
      rating,
      price,
      oldprice,
      discount,
      size,
      weight,
      Ram,
      color,
      selectedOptions,
      variantId,
      quantity,
      subTotal,
      productId,
      countInStock,
      brand,
    } = request.body;


    if (!productId) {
  return response.status(400).json({
    message: "Please provide productId",
    error: true,
    success: false,
  });
}

// Get trusted product information from database
const product = await productmodel.findById(productId).select(
  "isFreeDelivery"
);

if (!product) {
  return response.status(404).json({
    message: "Product not found",
    error: true,
    success: false,
  });
}


    const qty = Number(quantity);
    const stock = Number(countInStock);

    if (!Number.isInteger(qty) || qty < 1) {
      return response.status(400).json({
        message: "Please provide a valid quantity",
        error: true,
        success: false,
      });
    }

    if (!Number.isFinite(stock) || stock < 0 || qty > stock) {
      return response.status(400).json({
        message: "Requested quantity is not available in stock",
        error: true,
        success: false,
      });
    }

    // Same product with different variants can be added separately
    const checkItemCart = await CartProductModel.findOne({
      userId,
      productId,
      variantId: variantId || null,
    });

    if (checkItemCart) {
      return response.status(409).json({
        message: "This product variant is already in cart",
        error: true,
        success: false,
      });
    }

    const cartItem = new CartProductModel({

      productTitle,
      image,
      rating,
      price,
      oldprice,
      discount,
      size,
      weight,
      Ram,
      color,
      isFreeDelivery: product.isFreeDelivery === true,
      selectedOptions: selectedOptions || {},
      variantId: variantId || null,
      quantity: qty,
      subTotal,
      productId,
      countInStock: stock,
      userId,
      brand,
    });

    const savedItem = await cartItem.save();

    return response.status(200).json({
      data: savedItem,
      message: "Item added successfully",
      error: false,
      success: true,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}


// Get Cart Items
export async function getCartItemController(request, response) {
  try {
    const userId = request.userId;

    const cartItems = await CartProductModel.find({ userId }).sort({
      createdAt: -1,
    });

    // Get current Free Delivery status from Product Database
    const productIds = cartItems
      .map((item) => item.productId)
      .filter(Boolean);

    const products = await productmodel
      .find({ _id: { $in: productIds } })
      .select("_id isFreeDelivery")
      .lean();

    const productFreeDeliveryMap = new Map(
      products.map((product) => [
        String(product._id),
        product.isFreeDelivery === true,
      ])
    );

    // Attach current Free Delivery status to every cart item
    const updatedCartItems = cartItems.map((item) => {
      const cartItem = item.toObject();

      cartItem.isFreeDelivery =
        productFreeDeliveryMap.get(String(item.productId)) === true;

      return cartItem;
    });

    return response.status(200).json({
      data: updatedCartItems,
      error: false,
      success: true,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}


// Update Cart Item
export async function UpadteCartItemController(request, response) {
  try {
    const userId = request.userId;

    const {
      _id,
      qty,
      subTotal,
      size,
      weight,
      Ram,
      color,
      selectedOptions,
    } = request.body;

    if (!_id || qty === undefined || qty === null) {
      return response.status(400).json({
        message: "Please provide cart id and quantity",
        error: true,
        success: false,
      });
    }

    const quantity = Number(qty);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return response.status(400).json({
        message: "Please provide a valid quantity",
        error: true,
        success: false,
      });
    }

    const existingItem = await CartProductModel.findOne({
      _id,
      userId,
    });

    if (!existingItem) {
      return response.status(404).json({
        message: "Cart item not found",
        error: true,
        success: false,
      });
    }

    if (quantity > Number(existingItem.countInStock)) {
      return response.status(400).json({
        message: "Requested quantity is not available in stock",
        error: true,
        success: false,
      });
    }

    const updateData = {
      quantity,
    };

    if (subTotal !== undefined) updateData.subTotal = subTotal;
    if (size !== undefined) updateData.size = size;
    if (weight !== undefined) updateData.weight = weight;
    if (Ram !== undefined) updateData.Ram = Ram;
    if (color !== undefined) updateData.color = color;

    if (selectedOptions !== undefined) {
      updateData.selectedOptions = selectedOptions;
    }

    const updatedItem = await CartProductModel.findOneAndUpdate(
      { _id, userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return response.status(200).json({
      message: "Cart updated successfully",
      error: false,
      success: true,
      data: updatedItem,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}

// Delete Cart Item
export async function DeleteCartItemController(request, response) {
  try {
    const userId = request.userId;
    const { id } = request.params;

    if (!id) {
      return response.status(400).json({
        message: "Please provide cart item id",
        error: true,
        success: false,
      });
    }

    const deletedItem = await CartProductModel.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!deletedItem) {
      return response.status(404).json({
        message: "Cart item not found",
        error: true,
        success: false,
      });
    }

    return response.status(200).json({
      message: "Cart deleted successfully",
      error: false,
      success: true,
      data: deletedItem,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}

// Empty Cart
export async function emptyCartController(request, response) {
  try {
    const userId = request.userId;

    if (!userId) {
      return response.status(401).json({
        message: "User not authenticated",
        error: true,
        success: false,
      });
    }

    const result = await CartProductModel.deleteMany({ userId });

    return response.status(200).json({
      message: "Cart emptied successfully",
      deletedCount: result.deletedCount,
      error: false,
      success: true,
    });
  } catch (error) {
    return response.status(500).json({
      message: error.message || error,
      error: true,
      success: false,
    });
  }
}
