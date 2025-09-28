import { Router } from "express";
import { verifyUser } from "../../middleware/auth";
//import { cacheMiddleware } from "../../middleware/cache_middleware";
//import { clearDynamicCacheMiddleware } from "../../middleware/clear_cache_with_dynamic_id";
//import { dashboardOverviewCachingKey } from "../../middleware/cacheKeysResolver/dashboard_overview_key_resolver";
import {
  accepted_orders,
  admin_dashboard_monthly_earnings,
  admin_latest_orders,
  cancel_order,
  create,
  dashboard_order_overview,
  merchant_dashboard_overview,
  delivered_orders,
  merchant_latest_orders,
  merchant_order_by_status,
  merchant_revenue,
  new_orders,
  orderList,
  order_overview,
  order_statistics,
  pickedup_orders,
  processed_orders,
  processing_orders,
  rejected_orders,
  restaurantOrderList,
  search_filter,
  singleOrder,
  top_selling_category,
  update_order_status,
  user_delivered_orders,
  user_order,
  user_pickedup_orders,
  user_processed_orders,
  user_processing_orders,
  user_rejected_orders,
  admin_order_list_by_status,
  deliver_order,
  deliveryStatusUpdate,
  getOrderDeliverDetails,
  getOrderSummaryPerStatus,
  serverSideEventHandler,
  singleOrderSSE,
  createPayment,
  updateTrackingId,
  merchantTransaction,
  createFoodBowlOrder,
} from "./order.controller";
import {
  cancel_order_status_validator,
  createValidator,
  update_order_status_validator,
} from "./order.validation";

export const orderRouter = Router();

orderRouter.post("/create/payment", createPayment);
orderRouter.post("/create", verifyUser, create);
orderRouter.get("/all", orderList);
orderRouter.get("/restaurant/orders", restaurantOrderList);
orderRouter.get("/details", verifyUser, singleOrder);
orderRouter.get("/user/orders", verifyUser, user_order);
orderRouter.put("/rider/delivery", deliver_order);
orderRouter.get("/new/list", verifyUser, new_orders);
orderRouter.get("/admin/new", verifyUser, new_orders);
orderRouter.get("/accepted/list", verifyUser, accepted_orders);
orderRouter.get("/admin/latest", verifyUser, admin_latest_orders);
orderRouter.get("/rejected/list", verifyUser, rejected_orders);
orderRouter.get("/user/rejected/list", verifyUser, user_rejected_orders);
orderRouter.get("/processing/list", verifyUser, processing_orders);
orderRouter.get("/user/processing/list", verifyUser, user_processing_orders);
orderRouter.get("/processed/list", verifyUser, processed_orders);
orderRouter.get("/user/processed/list", verifyUser, user_processed_orders);
orderRouter.get("/pickedup/list", verifyUser, pickedup_orders);
orderRouter.get("/user/pickedup/list", verifyUser, user_pickedup_orders);
orderRouter.get("/delivered/list", verifyUser, delivered_orders);
orderRouter.get("/user/delivered/list", verifyUser, user_delivered_orders);
orderRouter.get("/overview", verifyUser, order_overview);
orderRouter.post("/foodbowl/create", verifyUser, createFoodBowlOrder);
orderRouter.put("/delivery/status", deliveryStatusUpdate);
orderRouter.get("/list/status", verifyUser, merchant_order_by_status);
orderRouter.get("/list/latest", verifyUser, merchant_latest_orders),
  orderRouter.put(
    "/cancel",
    verifyUser,
    cancel_order_status_validator,
    cancel_order
  );

// cache overview to avoid multiple recalculation
orderRouter.get(
  "/dashboard/overview",
  verifyUser,
  //cacheMiddleware,
  merchant_dashboard_overview
);

orderRouter.put(
  "/status",
  verifyUser,
  update_order_status_validator,

  // clear cache when order status change to have better statistic calculation
  // clearDynamicCacheMiddleware((req) =>
  //   dashboardOverviewCachingKey(
  //     req,
  //     "/api/order/dashboard/overview/?merchant_id="
  //   )
  // ),

  update_order_status
);

orderRouter.get("/analysis", verifyUser, order_statistics);
orderRouter.get("/merchant/revenue", verifyUser, merchant_revenue);
orderRouter.get("/admin/overview", verifyUser, dashboard_order_overview);
orderRouter.get("/search", search_filter);
orderRouter.get("/dashboard/monthly/earnings", verifyUser, admin_dashboard_monthly_earnings);
orderRouter.get("/top_selling", top_selling_category);
orderRouter.get("/admin/order_by_status", verifyUser, admin_order_list_by_status);
orderRouter.get("/job", verifyUser, getOrderDeliverDetails);
orderRouter.get("/summary", verifyUser, getOrderSummaryPerStatus);
orderRouter.get("/event/orders", serverSideEventHandler);
orderRouter.get("/event/details", singleOrderSSE);
orderRouter.get("/merchant/earning", merchantTransaction);
orderRouter.put("/update/tracker", verifyUser, updateTrackingId);