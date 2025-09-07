import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String },
    fullName: {
      firstname: { type: String, required: true },
      lastname: { type: String },
    },
  },
  { timestamps: true } // <-- yaha rakhna h
);

const Usermodel = mongoose.model("User", userSchema);
export default Usermodel;
