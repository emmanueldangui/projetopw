import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Paginator } from "primereact/paginator";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import type { ICategory, IPage, IProduct } from "@/commons/types";
import ProductService from "@/services/product-service";
import CategoryService from "@/services/category-service";
import { useCart } from "@/context/hooks/use-cart";
import { formatPrice } from "@/commons/utils";

export const HomePage = () => {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(8);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const { findAll: findAllProducts, findPage } = ProductService;
  const { findAll } = CategoryService;
  const { addItem } = useCart();
  const navigate = useNavigate();
  const toast = useRef<Toast>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    setFirst(0);
  }, [search]);

  useEffect(() => {
    loadProducts();
  }, [first, rows, categoryId, search]);

  const loadCategories = async () => {
    const response = await findAll();
    if (response.status === 200) {
      setCategories(Array.isArray(response.data) ? response.data : []);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    if (search) {
      const response = await findAllProducts(categoryId);
      if (response.status === 200) {
        const list = (Array.isArray(response.data) ? response.data : []) as IProduct[];
        const filtered = list.filter((product) =>
          product.name.toLowerCase().includes(search.toLowerCase())
        );
        setProducts(filtered.slice(first, first + rows));
        setTotalRecords(filtered.length);
      } else {
        showLoadError();
      }
    } else {
      const response = await findPage(first / rows, rows, categoryId);
      if (response.status === 200) {
        const page = response.data as IPage<IProduct>;
        setProducts(page.content);
        setTotalRecords(page.totalElements);
      } else {
        showLoadError();
      }
    }
    setLoading(false);
  };

  const showLoadError = () => {
    toast.current?.show({
      severity: "error",
      summary: "Erro",
      detail: "Não foi possível carregar os produtos.",
      life: 3000,
    });
  };

  const handleCategoryChange = (value?: number) => {
    setCategoryId(value ?? undefined);
    setFirst(0);
  };

  const handleAddToCart = (product: IProduct) => {
    addItem(product);
    toast.current?.show({
      severity: "success",
      summary: "Carrinho",
      detail: `${product.name} adicionado ao carrinho.`,
      life: 2000,
    });
  };

  const handlePromoClick = () => {
    const notebooks = categories.find((category) =>
      category.name.toLowerCase().includes("notebook")
    );
    handleCategoryChange(notebooks?.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openProduct = (product: IProduct) => navigate(`/products/${product.id}`);

  return (
    <>
      <Toast ref={toast} />
      <section className="inova-banner">
        <div>
          <h1>InovaTech</h1>
          <p>Onde a tecnologia e a conveniência se encontram</p>
        </div>
        <img src="/assets/images/banner-ps5.png" alt="Destaque" />
      </section>

      <div className="flex flex-wrap align-items-center justify-content-between gap-3">
        <h2 className="section-title">
          {search ? `Resultados para "${search}"` : "Para você"}
        </h2>
        <div className="flex align-items-center gap-2">
          {search && (
            <Button
              label="Limpar busca"
              icon="pi pi-times"
              className="btn-black"
              onClick={() => navigate("/")}
            />
          )}
          <Dropdown
            value={categoryId}
            options={categories}
            optionLabel="name"
            optionValue="id"
            placeholder="Todas as categorias"
            showClear
            onChange={(e) => handleCategoryChange(e.value)}
            className="w-full sm:w-16rem"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-content-center p-5">
          <ProgressSpinner />
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <i className="pi pi-search" />
          <p>Nenhum produto encontrado.</p>
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div key={product.id} className="product-card">
              <div className="product-card-top">
                <span className="product-badge">{product.category?.name}</span>
                <i
                  className="pi pi-eye product-eye"
                  title="Ver produto"
                  onClick={() => openProduct(product)}
                />
              </div>
              <img
                src={product.urlImage || "/assets/images/logo.png"}
                alt={product.name}
                className="product-image"
                onClick={() => openProduct(product)}
              />
              <h5 className="product-name" onClick={() => openProduct(product)}>
                {product.name}
              </h5>
              <p className="product-price">{formatPrice(product.price)}</p>
              <Button
                label="Adicionar ao carrinho"
                icon="pi pi-shopping-cart"
                className="btn-black w-full mt-auto"
                onClick={() => handleAddToCart(product)}
              />
              <img src="/assets/images/stars.png" alt="Avaliação" className="product-stars" />
            </div>
          ))}
        </div>
      )}

      <Paginator
        first={first}
        rows={rows}
        totalRecords={totalRecords}
        rowsPerPageOptions={[4, 8, 12]}
        onPageChange={(e) => {
          setFirst(e.first);
          setRows(e.rows);
        }}
      />

      <section className="inova-promo">
        <img src="/assets/images/promo-notebook.png" alt="Notebooks" />
        <div>
          <h2>Notebooks</h2>
          <Button label="Comprar agora" onClick={handlePromoClick} />
        </div>
      </section>
    </>
  );
};
