import express from 'express';

import auth from '../middleware/auth.js';
import { cancelOrderController, createOrderController, getAllOrdersForAdminController, getOrderDetailsController, getOrdersByUserIdController, getTotalOrdersCountController, getUnreadOrdersCountController,  markOrdersReadController, totalAllSalesAmountController, totalSalesController, totalUsersController, updateOrderController } from '../controllers/order.controller.js';
import AddressModel from "../models/address.model.js";
import deliverySettingsModel from "../models/deliverySettings.model.js";

const orderRoutes=express.Router()

orderRoutes.post('/create',auth,createOrderController);
orderRoutes.post('/cancel', auth, cancelOrderController);
orderRoutes.get('/user-orders/:userId',getOrdersByUserIdController);
orderRoutes.get('/order-list',auth,getOrderDetailsController);
orderRoutes.get('/order-list-admin',auth,getAllOrdersForAdminController);
orderRoutes.put('/order-status/:id',auth,updateOrderController);
orderRoutes.get('/count',auth,getTotalOrdersCountController);
orderRoutes.get('/sales',auth,totalSalesController);
orderRoutes.get('/users',auth,totalUsersController);
orderRoutes.get('/allSales',auth,totalAllSalesAmountController);
orderRoutes.get("/unread-count", auth, getUnreadOrdersCountController);
orderRoutes.put("/mark-read", auth, markOrdersReadController);
export default  orderRoutes;