import { useEffect, useRef, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import type { IAddress } from "@/commons/types";
import AddressService from "@/services/address-service";
import { AddressForm } from "@/components/address-form";

export const AddressListPage = () => {
  const [addresses, setAddresses] = useState<IAddress[]>([]);
  const [showForm, setShowForm] = useState(false);
  const { findAll } = AddressService;
  const toast = useRef<Toast>(null);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    const response = await findAll();
    if (response.status === 200) {
      setAddresses(Array.isArray(response.data) ? response.data : []);
    } else {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: "Não foi possível carregar os endereços.",
        life: 3000,
      });
    }
  };

  const handleSaved = (address: IAddress) => {
    setAddresses((prev) => [...prev, address]);
    setShowForm(false);
    toast.current?.show({
      severity: "success",
      summary: "Sucesso",
      detail: "Endereço cadastrado.",
      life: 3000,
    });
  };

  const streetTemplate = (address: IAddress) =>
    `${address.street}, ${address.number}${address.complement ? ` - ${address.complement}` : ""}`;

  const cityTemplate = (address: IAddress) =>
    `${address.neighborhood ? `${address.neighborhood}, ` : ""}${address.city}/${address.state}`;

  return (
    <>
      <Toast ref={toast} />
      <div className="flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <h2 className="page-title m-0">Meus endereços</h2>
        <Button label="Novo endereço" icon="pi pi-plus" onClick={() => setShowForm(true)} />
      </div>
      <DataTable value={addresses} className="inova-dark-table" emptyMessage="Nenhum endereço cadastrado.">
        <Column header="Endereço" body={streetTemplate} />
        <Column header="Bairro / Cidade" body={cityTemplate} />
        <Column field="zipCode" header="CEP" />
      </DataTable>
      <AddressForm
        visible={showForm}
        onHide={() => setShowForm(false)}
        onSaved={handleSaved}
      />
    </>
  );
};
