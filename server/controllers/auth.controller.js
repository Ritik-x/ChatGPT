import Usermodel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookie from "cookie";

export const registerController = async (req, res) => {
  try {
    const {
      email,
      password,
      fullName: { firstname, lastname },
    } = req.body;

    // check if user exists
    const isUserExist = await Usermodel.findOne({ email });
    if (isUserExist) {
      return res.status(400).json({ message: "User Already Exist" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = await Usermodel.create({
      fullName: { firstname, lastname },
      email,
      password: hashedPassword,
    });

    // generate JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h", // optional
    });
    // res.cookie(token);
    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
      },
    });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

export const loginController = async (req, res) => {
  const { email, password } = req.body;
  const user = await Usermodel.findOne({ email });
  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }
  // const isPasswordCorrect = await bcrypt.compare(password, user.password);
  // if (!isPasswordCorrect) {
  //   return res.status(400).json({ message: "Invalid password" });
  // }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.cookie("token", token);
  return res.status(200).json({
    message: "Login successful",

    user: {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
    },
  });
};
