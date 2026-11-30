import type { IApiError } from "@/commons/types";

export const formatPrice = (value?: number) =>
  (value ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleString("pt-BR") : "";

export const paymentMethods = [
  { label: "PIX", value: "PIX" },
  { label: "Cartão de crédito", value: "CARTAO_CREDITO" },
  { label: "Boleto", value: "BOLETO" },
];

export const paymentLabel = (value?: string) =>
  paymentMethods.find((p) => p.value === value)?.label ?? value ?? "";

export const errorMessage = (data: unknown, fallback: string) => {
  const error = data as IApiError | undefined;
  if (error?.validationErrors) {
    return Object.values(error.validationErrors).join(" ");
  }
  return error?.message || fallback;
};
