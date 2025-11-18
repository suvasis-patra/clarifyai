"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { apiRequest } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

const FileUpload = () => {
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session?.session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const getSignedParams = async () => {
    try {
      const response = await apiRequest.get("/cloudinary/signed-url");

      const { timestamp, signature, url, apiKey, folder } = response.data.data;

      return { timestamp, signature, url, apiKey, folder };
    } catch (error) {
      console.error("Signed URL error:", error);
      throw new Error("Failed to get Cloudinary signed parameters");
    }
  };

  const handleUpload = async () => {
    const fileInput = fileInputRef.current;
    if (!fileInput?.files?.length) {
      alert("Please select a file");
      return;
    }

    const file = fileInput.files[0];

    let params;
    try {
      params = await getSignedParams();
    } catch (error) {
      return;
    }

    const { timestamp, signature, url, apiKey, folder } = params;

    console.log(timestamp, signature, url, apiKey, folder);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", timestamp.toString());
    formData.append("signature", signature);
    formData.append("folder", folder);

    try {
      const response = await apiRequest.post(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: false,
        onUploadProgress: (event) => {
          const percent = Math.round((event.loaded * 100) / event.total!);
          setProgress(percent);
        },
      });

      console.log("Upload success:", response.data);
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  return (
    <div>
      <input type="file" ref={fileInputRef} />
      <button type="button" onClick={handleUpload}>
        Upload file
      </button>
      <br />
      Upload progress: <progress value={progress} max={100} />
    </div>
  );
};

export default FileUpload;
