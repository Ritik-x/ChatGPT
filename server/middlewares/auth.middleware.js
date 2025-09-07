import Usermodel from "../models/user.model.js";

import jwt from "jsonwebtoken";

export const authUser = async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) {
    return res.status(401).json({ message: "unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await Usermodel.findById(decoded.id);
    req.user = user;
    next();
  } catch (error) {
    console.log(error.message);
    return res.status(401).json({ message: error.message });
  }
};
