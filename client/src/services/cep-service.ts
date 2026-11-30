import axios from "axios";
import type { IResponse, IViaCep } from "@/commons/types";

const findByCep = async (cep: string): Promise<IResponse> => {
  let response = {} as IResponse;
  const onlyNumbers = cep.replace(/\D/g, "");
  try {
    const data = await axios.get<IViaCep>(
      `https://viacep.com.br/ws/${onlyNumbers}/json/`
    );
    if (data.data.erro) {
      response = {
        status: 404,
        success: false,
        message: "CEP não encontrado",
      };
    } else {
      response = {
        status: 200,
        success: true,
        message: "CEP encontrado",
        data: data.data,
      };
    }
  } catch {
    response = {
      status: 400,
      success: false,
      message: "CEP inválido",
    };
  }
  return response;
};

const CepService = {
  findByCep,
};

export default CepService;
