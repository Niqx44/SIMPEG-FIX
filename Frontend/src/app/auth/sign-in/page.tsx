import SigninSimpeg from "@/components/Auth/SigninSimpeg";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in - SIMPEG UNM",
};

export default function SignInPage() {
  return (
    <div key="signin-page">
      <SigninSimpeg />
    </div>
  );
}
