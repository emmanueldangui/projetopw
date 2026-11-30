import type { IResponse } from "@/commons/types";
import { api } from "@/lib/axios";

const shippingURL = "/shipping";

const calculate = async (zipCode: string): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get(shippingURL, { params: { zipCode } });
    response = {
      status: 200,
      success: true,
      message: "Frete calculado com sucesso!",
      data: data.data,
    };
  } catch (err: any) {
    response = {
      status: err.response?.status,
      success: false,
      message: "Falha ao calcular o frete",
      data: err.response?.data,
    };
  }
  return response;
};

const ShippingService = {
  calculate,
};

export default ShippingService;
