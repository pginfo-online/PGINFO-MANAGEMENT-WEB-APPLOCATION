import type { Metadata } from "next";
import RentAutopayCheckout from "./RentAutopayCheckout";

export const metadata: Metadata = {
  title: "Authorize rent AutoPay | PGInfo",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function RentAutopayPage() {
  return <RentAutopayCheckout />;
}
