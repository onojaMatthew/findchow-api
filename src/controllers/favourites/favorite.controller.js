
import { error, success } from '../../config/response';
import { Merchant } from '../merchant/merchant.schema';
import { Favorite } from './favorite.schema';

export const createFavorite = async (req, res) => {
  try {
    const merchant_found = await Merchant.findOne({ _id: req.body.merchant_id });
    if (!merchant_found) return res.status(404).json(error("The Merchant that you are trying to add to favorite doesn't exist", res.statusCode));
    
    const alreadyExists = await Favorite.findOne({ user_id: req.body.user_id, merchant_id: req.body.merchant_id });
    
    if (alreadyExists) return res.status(400).json(error("Merchant already added to favorite", res.statusCode));
    let itExists = await Favorite.findOne({ user_id: req.body.user_id });
    if (itExists) {
      const favorite = await Favorite.findOneAndUpdate({ user_id: req.body.user_id }, { $push: {merchant_id: req.body.merchant_id }}, { new: true });
      return res.json(success("Success", favorite, res.statusCode));
    }
    const merchants = [ req.body.merchant_id ]
    let favorite = new Favorite({ user_id: req.body.user_id, merchant_id: merchants });
    favorite = await favorite.save();

    return res.json(success("Success", favorite, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("An error occurred. Please check your network or contact our customer support", res.statusCode));
  }
}

export const userFavorites = async (req, res) => {
  try {
    let favorites = await Favorite.find({ user_id: req.query.id })
      .populate([
        {
          path: "user_id",
          select: "full_name email phone"
        },
        {
          path: "merchant_id",
          select: "image_url restuarant_name delivery_time_range averageRating totalRating discount_amount location.coordinates",
          populate: {
            path: "merchant_type",
            model: "MerchantType",
            select: "name"
          }
        }
      ]);
    
    return res.json(success("Success", favorites, res.statusCode));
  } catch (err) {
    console.log(err)
    return res.status(500).json(error("An error occurred. Please check your network or contact our customer support", res.statusCode));
  }
}

export const unfavorite = async (req, res) => {
  try {
    const { user_id, merchant_id } = req.body;
    let itExists = await Favorite.findOne({ user_id, merchant_id });
    if (!itExists) return res.status(400).json(error("No favorites found for this account", res.statusCode));
    const filteredFavourites = itExists.merchant_id.filter((merchant) => merchant.toString() !== merchant_id.toString());
    itExists.merchant_id = filteredFavourites;
    await itExists.save();
    return res.json(success("Success", itExists, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("An error occurred. Please check your network or contact our customer support", res.statusCode));
  }
}

export const deleteFavorite = async (req, res) => {
  try {
    let favorite = await Favorite.findByIdAndDelete({ _id: req.query.id });
    if (!favorite) return res.status(404).json(error("No records found for this request", res.statusCode));
    return res.json(success("Success", favorite, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("An error occurred. Please check your network or contact our customer support", res.statusCode));
  }
}