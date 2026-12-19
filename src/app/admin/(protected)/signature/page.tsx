import type { Metadata } from "next";
import { EmailSignatureGenerator } from "@/components/admin/EmailSignatureGenerator";
import { uploadSignaturePhotoAction } from "../signature-actions";

export const metadata: Metadata = {
  title: "Email Signature",
};

export default function AdminSignaturePage() {
  return <EmailSignatureGenerator uploadPhotoAction={uploadSignaturePhotoAction} />;
}
