import ImageKit from "imagekit";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || "",
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
});

export async function uploadImageFromUrl(imageUrl: string, fileName: string, folder: string = "/gifts"): Promise<string> {
  try {
    const response = await imagekit.upload({
      file: imageUrl,
      fileName: fileName,
      folder: folder,
    });
    return response.url;
  } catch (error) {
    console.error(`Failed to upload image ${imageUrl}:`, error);
    return imageUrl;
  }
}
