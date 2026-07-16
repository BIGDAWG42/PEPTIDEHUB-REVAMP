import { Metadata } from "next";
import { AccountContent } from "./account-content";

export const metadata: Metadata = {
  title: "Account",
  description: "Sign in to access your saved peptides, collections, and premium features.",
};

export default function AccountPage() {
  return <AccountContent />;
}
