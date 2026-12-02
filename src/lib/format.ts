export function formatMoney(value: string | { toString(): string }): string {
  const raw = typeof value === "string" ? value : value.toString();
  const [intPart = "0", decPart = ""] = raw.split(".");
  const sign = intPart.startsWith("-") ? "-" : "";
  const absInt = intPart.replace(/^-/, "") || "0";
  const formattedInt = new Intl.NumberFormat("en-US").format(BigInt(absInt));
  const paddedDec = (decPart + "00").slice(0, 2);
  return `${sign}$${formattedInt}.${paddedDec}`;
}
