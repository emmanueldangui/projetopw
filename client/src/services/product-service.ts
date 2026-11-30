import type { IPage, IProduct, IResponse } from "@/commons/types";
import { api } from "@/lib/axios";

const productURL = "/products";

const findAll = async (categoryId?: number): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get(productURL, { params: { categoryId } });
    response = {
      status: 200,
      success: true,
      message: "Lista de produtos carregada com sucesso!",
      data: data.data,
    };
  } catch (err: any) {
    response = {
      status: err.response?.status,
      success: false,
      message: "Falha ao carregar a lista de produtos",
      data: err.response?.data,
    };
  }
  return response;
};

const findPage = async (
  page: number,
  size: number,
  categoryId?: number
): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get(`${productURL}/page`, {
      params: { page, size, categoryId, order: "name", asc: true },
    });
    const body = data.data;
    const productPage: IPage<IProduct> = {
      content: body.content ?? [],
      totalElements: body.page?.totalElements ?? body.totalElements ?? 0,
      totalPages: body.page?.totalPages ?? body.totalPages ?? 0,
      number: body.page?.number ?? body.number ?? page,
      size: body.page?.size ?? body.size ?? size,
    };
    response = {
      status: 200,
      success: true,
      message: "Página de produtos carregada com sucesso!",
      data: productPage,
    };
  } catch (err: any) {
    response = {
      status: err.response?.status,
      success: false,
      message: "Falha ao carregar os produtos",
      data: err.response?.data,
    };
  }
  return response;
};

const findById = async (id: number): Promise<IResponse> => {
  let response = {} as IResponse;
  try {
    const data = await api.get(`${productURL}/${id}`);
    response = {
      status: 200,
      success: true,
      message: "Produto carregado com sucesso!",
      data: data.data,
    };
  } catch (err: any) {
    response = {
      status: err.response?.status,
      success: false,
      message: "Falha ao carregar o produto",
      data: err.response?.data,
    };
  }
  return response;
};

const ProductService = {
  findAll,
  findPage,
  findById,
};

export default ProductService;
