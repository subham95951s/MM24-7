/**
 * Server-side view of what checkout can actually accept right now.
 *
 * The client form must not offer a currency the active provider will reject, so
 * the page asks the server and passes the answer down as a prop.
 */
export function supportedCurrencies(): Array<"INR" | "USD"> {
  const provider = (process.env.PAYMENT_PROVIDER ?? "upi").toLowerCase();

  switch (provider) {
    case "upi":
      return process.env.UPI_ID ? ["INR"] : [];
    case "link":
      return process.env.PAYMENT_LINK_URL ? ["INR", "USD"] : [];
    default:
      return [];
  }
}

export function checkoutReady(): boolean {
  return supportedCurrencies().length > 0;
}
