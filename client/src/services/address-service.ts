import type { IAddress, IResponse } from "@/commons/types";
import { api } from "@/lib/axios";

const addressURL = "/addresses";

const save = async (address: IAddress): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.post(addressURL, address);
    response = {
      status: 200,
      success: true,
      message: "Endereço salvo com sucesso!",
      data: data.data,
    };
  } catch (err: any) {
    response = {
      status: err.response?.status,
      success: false,
      message: "Falha ao salvar o endereço",
      data: err.response?.data,
    };
  }
  return response;
};

const findAll = async (): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get(addressURL);
    response = {
      status: 200,
      success: true,
      message: "Endereços carregados com sucesso!",
      data: data.data,
    };
  } catch (err: any) {
    response = {
      status: err.response?.status,
      success: false,
      message: "Falha ao carregar os endereços",
      data: err.response?.data,
    };
  }
  return response;
};

const AddressService = {
  save,
  findAll,
};

export default AddressService;
