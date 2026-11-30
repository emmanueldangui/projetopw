import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Accordion, AccordionTab } from "primereact/accordion";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import type { IOrder, IOrderItem } from "@/commons/types";
import OrderService from "@/services/order-service";
import { formatDate, formatPrice, paymentLabel } from "@/commons/utils";

export const OrderListPage = () => {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const { findAll } = OrderService;
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useRef<Toast>(null);
  const orderCreated = (location.state as { orderCreated?: number } | null)?.orderCreated;

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    const response = await findAll();
    if (response.status === 200) {
      setOrders(Array.isArray(response.data) ? response.data : []);
    } else {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: "Não foi possível carregar os pedidos.",
        life: 3000,
      });
    }
    setLoading(false);
  };

  const orderHeader = (order: IOrder) => (
    <div className="flex flex-wrap align-items-center justify-content-between gap-2 w-full pr-3">
      <span className="font-bold">Pedido #{order.id}</span>
      <span>{formatDate(order.dateTime)}</span>
      <Tag value={paymentLabel(order.paymentMethod)} className="product-badge" />
      <span className="inova-price text-lg">{formatPrice(order.total)}</span>
    </div>
  );

  const subtotalTemplate = (item: IOrderItem) =>
    formatPrice((item.price ?? 0) * item.quantity);

  return (
    <>
      <Toast ref={toast} />
      <h2 className="page-title">Meus pedidos</h2>
      {orderCreated && (
        <Message
          severity="success"
          text={`Pedido #${orderCreated} realizado com sucesso!`}
          className="w-full mb-3 justify-content-start"
        />
      )}
      {!loading && orders.length === 0 ? (
        <div className="empty-state">
          <i className="pi pi-box" />
          <p>Você ainda não fez nenhum pedido.</p>
          <Button label="Ver produtos" icon="pi pi-arrow-left" onClick={() => navigate("/")} />
        </div>
      ) : (
        <Accordion activeIndex={0}>
          {orders.map((order) => (
            <AccordionTab key={order.id} header={orderHeader(order)}>
              <DataTable value={order.orderItems} size="small">
                <Column field="productName" header="Produto" />
                <Column field="quantity" header="Qtd." />
                <Column header="Preço" body={(item: IOrderItem) => formatPrice(item.price)} />
                <Column header="Subtotal" body={subtotalTemplate} />
              </DataTable>
              <div className="flex flex-wrap justify-content-between gap-3 mt-3">
                <div>
                  <div className="font-semibold mb-1">Entrega</div>
                  <small>
                    {order.deliveryAddress?.street}, {order.deliveryAddress?.number} -{" "}
                    {order.deliveryAddress?.city}/{order.deliveryAddress?.state} - CEP{" "}
                    {order.deliveryAddress?.zipCode}
                  </small>
                </div>
                <div className="text-right">
                  <div>Frete: {formatPrice(order.shipping)}</div>
                  <div className="font-bold">Total: {formatPrice(order.total)}</div>
                </div>
              </div>
            </AccordionTab>
          ))}
        </Accordion>
      )}
    </>
  );
};
