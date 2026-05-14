import midtransService from "../services/midtransService.js";

export const createPayment = async (req, res, next) => {
  try {
    const result = await midtransService.createTransaction(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};
