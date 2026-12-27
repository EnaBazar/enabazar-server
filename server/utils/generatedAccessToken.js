
import jwt from "jsonwebtoken";
import usermodel from "../models/User.js";

const generatedAccessToken = async (userId) => {
  const user = await usermodel.findById(userId).select("role");

  if (!user) {
    throw new Error("User not found");
  }

  const token = jwt.sign(
    {
      id: user._id,
      role: user.role || "USER",
    },
    process.env.SECRET_KEY_ACCESS_TOKEN,
    { expiresIn: "5h" }
  );

  return token;
};

export default generatedAccessToken;
