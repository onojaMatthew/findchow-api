
import { error, success } from '../../config/response';
import { MerchantType } from './merchant.type.schema';

export const createMerchantType = async (req, res) => {
  try {
    const { name, image_url } = req.body;
    const data = name;
    const img_url = image_url;
    let newCategory = new MerchantType({ name: data, image_url: img_url });
    newCategory = await newCategory.save();
    return res.json(success("Success", newCategory, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getMerchantTypeList = async (req, res) => {

  // This method ensure that the array is always sent in the right order
  const reorderArray = (arr) => {
    const order = ["Restaurants", "Grocery", "Food Bowls", "Cakes", "Finger foods"];

    return arr.sort((a, b) => {
      return order.indexOf(a.name) - order.indexOf(b.name);
    });
  }

  try {
    const list = await MerchantType.find({ name: { $nin: [ "Cakes", "Finger foods" ]}});
    if (list.length === 0) return res.status(404).json(error("No records found for Categories", res.statusCode));

    //reorder the array before sending response
    return res.json(success("Success", reorderArray(list), res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const updateMerchantType = async (req, res) => {
  try {
    const updatedData = await MerchantType.findByIdAndUpdate({ _id: req.body.id }, req.body, { new: true });
    if (!updatedData) return res.status(404).json(error("No records found with the ID "+ req.body.id, res.statusCode));
    return res.json(success("Success", updatedData, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const deleteMerchantType = async (req, res) => {
  try {
    const result = await MerchantType.findByIdAndDelete({ _id: req.query.id });
    if (!result) return res.status(404).json(error("No records found with the ID "+ req.query.id, res.statusCode));
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}