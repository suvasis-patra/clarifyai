"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { apiRequest } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

export default function FileUpload() {
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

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
    if (!selectedFile) {
      alert("Please select a file");
      return;
    }

    let params;
    try {
      params = await getSignedParams();
    } catch (error) {
      return;
    }

    const { timestamp, signature, url, apiKey, folder } = params;

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("api_key", apiKey);
    formData.append("timestamp", timestamp.toString());
    formData.append("signature", signature);
    formData.append("folder", folder);

    try {
      setIsUploading(true);
      setProgress(0);

      const response = await apiRequest.post(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: false,
        onUploadProgress: (event) => {
          const percent = Math.round((event.loaded * 100) / event.total!);
          setProgress(percent);
        },
      });

      console.log("Upload success:", response.data);
      router.push(`/chat/${response?.data?.asset_id}`);
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto mt-10 p-8 bg-white shadow-xl rounded-2xl">
      <h2 className="text-xl font-semibold text-amber-600 mb-4 text-center">
        Upload a File
      </h2>

      <label
        htmlFor="file-input"
        className={`flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-amber-300 rounded-xl transition 
          ${
            selectedFile
              ? "opacity-50 cursor-not-allowed"
              : "cursor-pointer hover:bg-amber-50"
          }`}
      >
        <Upload className="w-10 h-10 text-amber-500 mb-2" />
        <span className="text-amber-600 font-medium">
          {selectedFile ? selectedFile.name : "Click to choose a file"}
        </span>
      </label>

      <input
        id="file-input"
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0] || null;
          setSelectedFile(file);
        }}
      />

      <button
        type="button"
        onClick={handleUpload}
        disabled={!selectedFile || isUploading}
        className={`w-full mt-4 py-2 text-white rounded-xl cursor-pointer font-semibold shadow-sm transition 
          ${
            isUploading
              ? "bg-amber-300 cursor-not-allowed"
              : "bg-amber-500 hover:bg-amber-600"
          }`}
      >
        {isUploading ? "Uploading..." : "Upload File"}
      </button>

      {isUploading && (
        <div className="mt-4 w-full">
          <p className="text-sm text-amber-700 mb-1">Uploading...</p>
          <div className="w-full bg-amber-100 rounded-full h-4 overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
