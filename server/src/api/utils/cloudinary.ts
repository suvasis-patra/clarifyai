import cloudinary from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

export const cloudinaryv2 = cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const verifySignature = ({
  reqBody,
  timestamp,
  signature,
}: {
  reqBody: string;
  timestamp: number;
  signature: string;
}) => {
  return cloudinary.v2.utils.verifyNotificationSignature(
    reqBody,
    timestamp,
    signature
  );
};
