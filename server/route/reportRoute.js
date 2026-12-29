import express from "express";

import {
  getDeliveredSalesList,
  getDashboardReport,
} from "../controllers/report.controller.js";

const reportrouter = express.Router();

reportrouter.get("/saleslist", getDeliveredSalesList);
reportrouter.get("/report", getDashboardReport);

export default reportrouter;