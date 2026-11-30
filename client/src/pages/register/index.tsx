import { useForm, Controller } from "react-hook-form";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { classNames } from "primereact/utils";
import { useRef, useState } from "react";
import type { IUserRegister } from "@/commons/types";
import AuthService from "@/services/auth-service";
import { Toast } from "primereact/toast";
import { errorMessage } from "@/commons/utils";

export const RegisterPage = () => {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<IUserRegister>({
    defaultValues: { displayName: "", username: "", email: "", password: "" },
  });
  const { signup } = AuthService;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useRef<Toast>(null);

  const onSubmit = async (data: IUserRegister) => {
    setLoading(true);
    try {
      const response = await signup(data);
      if (response.status === 200) {
        toast.current?.show({
          severity: "success",
          summary: "Sucesso",
          detail: "Usuário cadastrado com sucesso. Faça o login.",
          life: 3000,
        });
        setTimeout(() => {
          navigate("/login", { state: location.state });
        }, 1000);
      } else {
        toast.current?.show({
          severity: "error",
          summary: "Erro",
          detail: errorMessage(response.data, "Falha ao cadastrar usuário."),
          life: 5000,
        });
      }
    } catch {
      toast.current?.show({
        severity: "error",
        summary: "Erro",
        detail: "Falha ao cadastrar usuário.",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="inova-auth">
      <Toast ref={toast} />
      <img src="/assets/images/login-logo.jpg" alt="InovaTech" className="inova-auth-image" />
      <div className="inova-auth-form">
        <h1>Registrar</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="p-fluid flex flex-column gap-3">
          <div>
            <label>Nome</label>
            <Controller
              name="displayName"
              control={control}
              rules={{
                required: "Campo obrigatório",
                minLength: { value: 4, message: "Mínimo 4 caracteres" },
              }}
              render={({ field }) => (
                <InputText
                  {...field}
                  className={classNames({ "p-invalid": errors.displayName })}
                  placeholder="Ex: João da Silva"
                />
              )}
            />
            {errors.displayName && (
              <small className="p-error">{errors.displayName.message}</small>
            )}
          </div>
          <div>
            <label>Usuário</label>
            <Controller
              name="username"
              control={control}
              rules={{
                required: "Campo obrigatório",
                minLength: { value: 4, message: "Mínimo 4 caracteres" },
              }}
              render={({ field }) => (
                <InputText
                  {...field}
                  className={classNames({ "p-invalid": errors.username })}
                  placeholder="Ex: joaosilva"
                />
              )}
            />
            {errors.username && (
              <small className="p-error">{errors.username.message}</small>
            )}
          </div>
          <div>
            <label>E-mail</label>
            <Controller
              name="email"
              control={control}
              rules={{
                required: "Campo obrigatório",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "E-mail inválido" },
              }}
              render={({ field }) => (
                <InputText
                  {...field}
                  className={classNames({ "p-invalid": errors.email })}
                  placeholder="Ex: joao@email.com"
                />
              )}
            />
            {errors.email && <small className="p-error">{errors.email.message}</small>}
          </div>
          <div>
            <label>Senha</label>
            <Controller
              name="password"
              control={control}
              rules={{
                required: "Campo obrigatório",
                minLength: { value: 6, message: "Mínimo 6 caracteres" },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/,
                  message: "Use letra maiúscula, minúscula e número",
                },
              }}
              render={({ field }) => (
                <Password
                  {...field}
                  toggleMask
                  feedback={false}
                  className={classNames({ "p-invalid": errors.password })}
                />
              )}
            />
            {errors.password && (
              <small className="p-error">{errors.password.message}</small>
            )}
          </div>
          <Button
            type="submit"
            label="Cadastrar"
            loading={loading || isSubmitting}
            disabled={loading || isSubmitting}
            className="w-full mt-2"
          />
          <Link to="/login" state={location.state} className="inova-auth-link">
            Já tem uma conta? Entrar
          </Link>
        </form>
      </div>
    </section>
  );
};
