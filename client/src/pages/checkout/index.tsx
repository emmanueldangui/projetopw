import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { RadioButton } from "primereact/radiobutton";
import { Divider } from "primereact/divider";
import { Toast } from "primereact/toast";
import type { IAddress, IOrder, IShipping } from "@/commons/types";
import AddressService from "@/services/address-service";
import ShippingService from "@/services/shipping-service";
import OrderService from "@/services/order-service";
import { AddressForm } from "@/components/address-form";
import { useCart } from "@/context/hooks/use-cart";
import { errorMessage, formatPrice, paymentMethods } from "@/commons/utils";

export const CheckoutPage = () => {
  const { items, subtotal, clearCart } = useCart();
  const [addresses, setAddresses] = useState<IAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<IAddress | undefined>(undefined);
  const [shipping, setShipping] = useState<IShipping | undefined>(undefined);
  const [paymentMethod, setPaymentMethod] = useState<string>("PIX");
  const [showForm, setShowForm] = useState(false);
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [saving, setSaving] = useState(false);
  const { findAll } = AddressService;
  const { calculate } = ShippingService;
  const { save } = OrderService;
  const navigate = useNavigate();
  const toast = useRef<Toast>(null);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    const response = await findAll();
    if (response.status === 200) {
      const list = Array.isArray(response.data) ? (response.data as IAddress[]) : [];
      setAddresses(list);
      if (list.length > 0) {
        handleSelectAddress(list[0]);
      }
    }
  };

  const handleSelectAddress = async (address: IAddress) => {
    setSelectedAddress(address);
    setShipping(undefined);
    setLoadingShipping(true);
    const response = await calculate(address.zipCode);
    if (response.status === 200) {
      setShipping(response.data as IShipping);
    } else {
      toast.current?.show({
        severity: "warn",
        summary: "Frete",
        detail: errorMessage(response.data, "Não foi possível calcular o frete."),
        life: 4000,
      });
    }
    setLoadingShipping(false);
  };

  const handleAddressSaved = (address: IAddress) => {
    setAddresses((prev) => [...prev, address]);
    setShowForm(false);
    handleSelectAddress(address);
  };

  const handleConfirm = async () => {
    if (!selectedAddress?.id) {
      toast.current?.show({
        severity: "warn",
        summary: "Endereço",
        detail: "Selecione um endereço de entrega.",
        life: 3000,
      });
      return;
    }
    setSaving(true);
    const order: IOrder = {
      paymentMethod,
      addressId: selectedAddress.id,
      orderItems: items.map((item) => ({
        productId: item.product.id!,
        quantity: item.quantity,
      })),
    };
    const response = await save(order);
    if (response.status === 200) {
      clearCart();
      navigate("/orders", { state: { orderCreated: (response.data as IOrder).id } });
    } else {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: errorMessage(response.data, "Não foi possível finalizar o pedido."),
        life: 4000,
      });
      setSaving(false);
    }
  };

  if (items.length === 0 && !saving) {
    return <Navigate to="/cart" replace />;
  }

  const total = subtotal + (shipping?.value ?? 0);

  return (
    <>
      <Toast ref={toast} />
      <h2 className="page-title">Finalizar compra</h2>
      <div className="grid">
        <div className="col-12 lg:col-8 flex flex-column gap-3">
          <Card title="1. Endereço de entrega">
            <div className="flex flex-column gap-2">
              {addresses.length === 0 && <p className="m-0">Nenhum endereço cadastrado.</p>}
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className={`address-option flex align-items-center gap-3 ${
                    selectedAddress?.id === address.id ? "selected" : ""
                  }`}
                  onClick={() => handleSelectAddress(address)}
                >
                  <RadioButton checked={selectedAddress?.id === address.id} />
                  <div>
                    <div className="font-semibold">
                      {address.street}, {address.number}
                      {address.complement ? ` - ${address.complement}` : ""}
                    </div>
                    <small>
                      {address.neighborhood ? `${address.neighborhood}, ` : ""}
                      {address.city}/{address.state} - CEP {address.zipCode}
                    </small>
                  </div>
                </div>
              ))}
              <Button
                label="Cadastrar novo endereço"
                icon="pi pi-plus"
                className="p-button-outlined align-self-start mt-2"
                onClick={() => setShowForm(true)}
              />
            </div>
          </Card>

          <Card title="2. Forma de pagamento">
            <div className="flex flex-wrap gap-4">
              {paymentMethods.map((method) => (
                <div key={method.value} className="flex align-items-center gap-2">
                  <RadioButton
                    inputId={method.value}
                    value={method.value}
                    checked={paymentMethod === method.value}
                    onChange={(e) => setPaymentMethod(e.value)}
                  />
                  <label htmlFor={method.value}>{method.label}</label>
                </div>
              ))}
            </div>
          </Card>

          <Card title="3. Itens do pedido">
            {items.map((item) => (
              <div
                key={item.product.id}
                className="flex justify-content-between align-items-center py-2"
              >
                <div className="flex align-items-center gap-3">
                  <img
                    src={item.product.urlImage || "/assets/images/logo.png"}
                    alt={item.product.name}
                    className="cart-thumb"
                  />
                  <span>
                    {item.quantity}x {item.product.name}
                  </span>
                </div>
                <span className="font-semibold">
                  {formatPrice(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </Card>
        </div>

        <div className="col-12 lg:col-4">
          <div className="inova-dark-card summary-card">
            <h3>Resumo</h3>
            <div className="flex justify-content-between mb-2">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-content-between mb-1">
              <span>Frete</span>
              <span>
                {loadingShipping
                  ? "Calculando..."
                  : shipping
                  ? formatPrice(shipping.value)
                  : "-"}
              </span>
            </div>
            {shipping && (
              <small className="text-400">
                Entrega em até {shipping.deliveryDays} dias úteis para {shipping.city}/{shipping.state}
              </small>
            )}
            <Divider />
            <div className="flex justify-content-between align-items-center mb-3">
              <span className="text-xl">Total</span>
              <span className="inova-price">{formatPrice(total)}</span>
            </div>
            <Button
              label="Confirmar pedido"
              icon="pi pi-check"
              className="w-full"
              loading={saving}
              disabled={saving || !selectedAddress || !shipping}
              onClick={handleConfirm}
            />
            <Button
              label="Voltar ao carrinho"
              className="p-button-outlined w-full mt-2"
              onClick={() => navigate("/cart")}
            />
          </div>
        </div>
      </div>
      <AddressForm
        visible={showForm}
        onHide={() => setShowForm(false)}
        onSaved={handleAddressSaved}
      />
    </>
  );
};
