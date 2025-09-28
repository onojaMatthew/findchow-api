import { Merchant } from '../../controllers/merchant/merchant.schema';
import { Order } from "../../controllers/order/order.schema";

export const dashboardOverviewCachingKey = async (req, cacheURL) => {
    const { orderId } = req.body;
    let order = await Order.findById(orderId);
    if (!order) return null;
    let merchant = await Merchant.findById(order.restaurantId);
    if (!merchant) return null;
    const fullURL = cacheURL + merchant.id;
    return fullURL // using the unique url with id like caching key 
}
