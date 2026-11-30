import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { InputMask } from "primereact/inputmask";
import { Toast } from "primereact/toast";
import { ProgressSpinner } from "primereact/progressspinner";
import type { IProduct, IShipping } from "@/commons/types";
import ProductService from "@/services/product-service";
import ShippingService from "@/services/shipping-service";
import { useCart } from "@/context/hooks/use-cart";
import { errorMessage, formatPrice } from "@/commons/utils";

export const ProductPage = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<IProduct | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [zipCode, setZipCode] = useState("");
  const [shipping, setShipping] = useState<IShipping | undefined>(undefined);
  const [calculating, setCalculating] = useState(false);
  const { findById } = ProductService;
  const { calculate } = ShippingService;
  const { addItem } = useCart();
  const navigate = useNavigate();
  const toast = useRef<Toast>(null);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setLoading(true);
    const response = await findById(Number(id));
    if (response.status === 200) {
      setProduct(response.data as IProduct);
    } else {
      setProduct(undefined);
    }
    setLoading(false);
  };

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    toast.current?.show({
      severity: "success",
      summary: "Carrinho",
      detail: `${quantity}x ${product.name} adicionado ao carrinho.`,
      life: 2000,
    });
  };

  const handleBuy = () => {
    if (!product) return;
    addItem(product, quantity);
    navigate("/cart");
  };

  const handleCalculateShipping = async () => {
    if (zipCode.replace(/\D/g, "").length !== 8) {
      toast.current?.show({
        severity: "warn",
        summary: "Frete",
        detail: "Informe um CEP válido.",
        life: 3000,
      });
      return;
    }
    setCalculating(true);
    setShipping(undefined);
    const response = await calculate(zipCode);
    if (response.status === 200) {
      setShipping(response.data as IShipping);
    } else {
      toast.current?.show({
        severity: "warn",
        summary: "Frete",
        detail: errorMessage(response.data, "Não foi possível calcular o frete."),
        life: 3000,
      });
    }
    setCalculating(false);
  };

  if (loading) {
    return (
      <div className="flex justify-content-center p-5">
        <ProgressSpinner />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="empty-state">
        <h2>Produto não encontrado</h2>
        <Button label="Voltar para a loja" icon="pi pi-arrow-left" onClick={() => navigate("/")} />
      </div>
    );
  }

  return (
    <>
      <Toast ref={toast} />
      <Button
        label="Voltar"
        icon="pi pi-arrow-left"
        className="btn-black mb-3"
        onClick={() => navigate(-1)}
      />
      <div className="product-detail">
        <div className="product-detail-image-box">
          <img
            src={product.urlImage || "/assets/images/logo.png"}
            alt={product.name}
            className="product-detail-image"
          />
        </div>
        <div className="product-detail-info">
          {product.category && <span className="product-badge align-self-start">{product.category.name}</span>}
          <h1>{product.name}</h1>
          <p className="m-0 text-600 line-height-3">{product.description}</p>
          <span className="text-2xl font-semibold">{formatPrice(product.price)}</span>

          <h4>Consultar frete</h4>
          <div className="flex gap-2">
            <InputMask
              value={zipCode}
              onChange={(e) => setZipCode(e.value ?? "")}
              mask="99999-999"
              placeholder="Digite seu CEP"
              className="flex-1"
            />
            <Button label="Calcular" loading={calculating} onClick={handleCalculateShipping} />
          </div>
          {shipping && (
            <small>
              Frete para {shipping.city}/{shipping.state}: <b>{formatPrice(shipping.value)}</b> - entrega
              em até {shipping.deliveryDays} dias úteis
            </small>
          )}

          <h4>Quantidade</h4>
          <InputNumber
            value={quantity}
            onValueChange={(e) => setQuantity(e.value ?? 1)}
            showButtons
            buttonLayout="horizontal"
            min={1}
            max={99}
            inputStyle={{ width: "3.5rem", textAlign: "center" }}
            decrementButtonIcon="pi pi-minus"
            incrementButtonIcon="pi pi-plus"
            className="align-self-start"
          />

          <div className="product-detail-total">
            <h3 className="mt-0 mb-3 font-medium">Total: {formatPrice(product.price * quantity)}</h3>
            <Button
              label="Adicionar ao carrinho"
              icon="pi pi-shopping-cart"
              className="w-full"
              onClick={handleAddToCart}
            />
            <Button
              label="Comprar"
              icon="pi pi-arrow-right"
              iconPos="right"
              className="btn-black w-full mt-2"
              onClick={handleBuy}
            />
          </div>
        </div>
      </div>
    </>
  );
};
