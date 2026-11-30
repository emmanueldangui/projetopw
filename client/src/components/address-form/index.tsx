import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputMask } from "primereact/inputmask";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { classNames } from "primereact/utils";
import type { IAddress, IViaCep } from "@/commons/types";
import AddressService from "@/services/address-service";
import CepService from "@/services/cep-service";
import { errorMessage } from "@/commons/utils";

interface AddressFormProps {
  visible: boolean;
  onHide: () => void;
  onSaved: (address: IAddress) => void;
}

const emptyAddress: IAddress = {
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
};

export const AddressForm = ({ visible, onHide, onSaved }: AddressFormProps) => {
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IAddress>({ defaultValues: emptyAddress });
  const [searchingCep, setSearchingCep] = useState(false);
  const { save } = AddressService;
  const { findByCep } = CepService;
  const toast = useRef<Toast>(null);

  const handleCepComplete = async (cep: string) => {
    setSearchingCep(true);
    const response = await findByCep(cep);
    if (response.status === 200) {
      const data = response.data as IViaCep;
      setValue("street", data.logradouro);
      setValue("neighborhood", data.bairro);
      setValue("city", data.localidade);
      setValue("state", data.uf);
    } else {
      toast.current?.show({
        severity: "warn",
        summary: "CEP",
        detail: response.message,
        life: 3000,
      });
    }
    setSearchingCep(false);
  };

  const onSubmit = async (address: IAddress) => {
    const response = await save(address);
    if (response.status === 200) {
      reset(emptyAddress);
      onSaved(response.data as IAddress);
    } else {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: errorMessage(response.data, "Não foi possível salvar o endereço."),
        life: 4000,
      });
    }
  };

  const handleHide = () => {
    reset(emptyAddress);
    onHide();
  };

  return (
    <Dialog
      header="Novo endereço"
      visible={visible}
      onHide={handleHide}
      style={{ width: "36rem" }}
      breakpoints={{ "640px": "95vw" }}
    >
      <Toast ref={toast} />
      <form onSubmit={handleSubmit(onSubmit)} className="grid p-fluid">
        <div className="col-12 md:col-5">
          <label htmlFor="zipCode" className="block mb-2">CEP</label>
          <Controller
            name="zipCode"
            control={control}
            rules={{ required: "Informe o CEP" }}
            render={({ field }) => (
              <InputMask
                id="zipCode"
                mask="99999-999"
                value={field.value}
                onChange={(e) => field.onChange(e.value ?? "")}
                onComplete={(e) => handleCepComplete(e.value ?? "")}
                className={classNames({ "p-invalid": errors.zipCode })}
              />
            )}
          />
          {searchingCep && <small>Buscando CEP...</small>}
          {errors.zipCode && <small className="p-error">{errors.zipCode.message}</small>}
        </div>
        <div className="col-12 md:col-7">
          <label htmlFor="street" className="block mb-2">Rua</label>
          <Controller
            name="street"
            control={control}
            rules={{ required: "Informe a rua" }}
            render={({ field }) => (
              <InputText id="street" {...field} className={classNames({ "p-invalid": errors.street })} />
            )}
          />
          {errors.street && <small className="p-error">{errors.street.message}</small>}
        </div>
        <div className="col-12 md:col-4">
          <label htmlFor="number" className="block mb-2">Número</label>
          <Controller
            name="number"
            control={control}
            rules={{ required: "Informe o número" }}
            render={({ field }) => (
              <InputText id="number" {...field} className={classNames({ "p-invalid": errors.number })} />
            )}
          />
          {errors.number && <small className="p-error">{errors.number.message}</small>}
        </div>
        <div className="col-12 md:col-8">
          <label htmlFor="complement" className="block mb-2">Complemento</label>
          <Controller
            name="complement"
            control={control}
            render={({ field }) => <InputText id="complement" {...field} />}
          />
        </div>
        <div className="col-12 md:col-5">
          <label htmlFor="neighborhood" className="block mb-2">Bairro</label>
          <Controller
            name="neighborhood"
            control={control}
            render={({ field }) => <InputText id="neighborhood" {...field} />}
          />
        </div>
        <div className="col-12 md:col-5">
          <label htmlFor="city" className="block mb-2">Cidade</label>
          <Controller
            name="city"
            control={control}
            rules={{ required: "Informe a cidade" }}
            render={({ field }) => (
              <InputText id="city" {...field} className={classNames({ "p-invalid": errors.city })} />
            )}
          />
          {errors.city && <small className="p-error">{errors.city.message}</small>}
        </div>
        <div className="col-12 md:col-2">
          <label htmlFor="state" className="block mb-2">UF</label>
          <Controller
            name="state"
            control={control}
            rules={{
              required: "UF",
              minLength: { value: 2, message: "2 letras" },
              maxLength: { value: 2, message: "2 letras" },
            }}
            render={({ field }) => (
              <InputText
                id="state"
                {...field}
                maxLength={2}
                onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                className={classNames({ "p-invalid": errors.state })}
              />
            )}
          />
          {errors.state && <small className="p-error">{errors.state.message}</small>}
        </div>
        <div className="col-12 flex justify-content-end gap-2">
          <Button
            type="button"
            label="Cancelar"
            className="p-button-text w-auto"
            onClick={handleHide}
          />
          <Button
            type="submit"
            label="Salvar endereço"
            icon="pi pi-check"
            className="w-auto"
            loading={isSubmitting}
            disabled={isSubmitting}
          />
        </div>
      </form>
    </Dialog>
  );
};
