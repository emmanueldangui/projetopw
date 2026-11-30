import { useNavigate } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import type { ICartItem } from "@/commons/types";
import { useCart } from "@/context/hooks/use-cart";
import { formatPrice } from "@/commons/utils";

export const CartPage = () => {
  const { items, subtotal, totalItems, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const handleClear = () => {
    if (confirm("Deseja remover todos os produtos do carrinho?")) {
      clearCart();
    }
  };

  const productTemplate = (item: ICartItem) => (
    <div
      className="flex align-items-center gap-3 cursor-pointer"
      onClick={() => navigate(`/products/${item.product.id}`)}
    >
      <img
        src={item.product.urlImage || "/assets/images/logo.png"}
        alt={item.product.name}
        className="cart-thumb"
      />
      <span className="font-semibold">{item.product.name}</span>
    </div>
  );

  const priceTemplate = (item: ICartItem) => formatPrice(item.product.price);

  const quantityTemplate = (item: ICartItem) => (
    <InputNumber
      value={item.quantity}
      onValueChange={(e) => updateQuantity(item.product.id!, e.value ?? 1)}
      showButtons
      buttonLayout="horizontal"
      min={1}
      max={99}
      inputStyle={{ width: "3rem", textAlign: "center" }}
      decrementButtonIcon="pi pi-minus"
      incrementButtonIcon="pi pi-plus"
    />
  );

  const totalTemplate = (item: ICartItem) => (
    <span className="font-semibold">
      {formatPrice(item.product.price * item.quantity)}
    </span>
  );

  const actionTemplate = (item: ICartItem) => (
    <Button
      icon="pi pi-trash"
      className="p-button-text p-button-danger p-button-rounded"
      tooltip="Remover"
      onClick={() => removeItem(item.product.id!)}
    />
  );

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <i className="pi pi-shopping-cart" />
        <h2>Seu carrinho está vazio</h2>
        <Button label="Continue comprando" icon="pi pi-arrow-left" onClick={() => navigate("/")} />
      </div>
    );
  }

  return (
    <>
      <h2 className="page-title">Carrinho de compras</h2>
      <div className="grid">
        <div className="col-12 lg:col-8">
          <DataTable value={items} dataKey="product.id" className="inova-dark-table">
            <Column header="Produto" body={productTemplate} />
            <Column header="Preço" body={priceTemplate} />
            <Column header="Quantidade" body={quantityTemplate} />
            <Column header="Valor" body={totalTemplate} />
            <Column body={actionTemplate} style={{ width: "4rem" }} />
          </DataTable>
          <div className="flex flex-wrap justify-content-between gap-2 mt-3">
            <Button label="Continue comprando" onClick={() => navigate("/")} />
            <Button
              label="Limpar carrinho"
              icon="pi pi-trash"
              className="p-button-outlined p-button-danger"
              onClick={handleClear}
            />
          </div>
        </div>
        <div className="col-12 lg:col-4">
          <div className="inova-dark-card summary-card">
            <h3>Total</h3>
            <div className="flex justify-content-between mb-2">
              <span>Itens</span>
              <span>{totalItems}</span>
            </div>
            <div className="flex justify-content-between mb-2">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <small className="text-400">O frete é calculado na finalização.</small>
            <div className="flex justify-content-between align-items-center my-3">
              <span className="text-xl">Total</span>
              <span className="inova-price">{formatPrice(subtotal)}</span>
            </div>
            <Button
              label="Finalizar compra"
              icon="pi pi-check"
              className="w-full"
              onClick={() => navigate("/checkout")}
            />
          </div>
        </div>
      </div>
    </>
  );
};
