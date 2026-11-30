import React, { useState } from "react";
import { Menubar } from "primereact/menubar";
import type { MenuItem } from "primereact/menuitem";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/hooks/use-auth";
import { useCart } from "@/context/hooks/use-cart";

const TopMenu: React.FC = () => {
  const navigate = useNavigate();
  const { authenticated, authenticatedUser, handleLogout } = useAuth();
  const { totalItems } = useCart();
  const [search, setSearch] = useState("");

  const handleLogoutClick = () => {
    handleLogout();
    navigate("/");
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = search.trim();
    navigate(term ? `/?search=${encodeURIComponent(term)}` : "/");
  };

  const items: MenuItem[] = [
    { label: "Home", command: () => navigate("/") },
    { label: "Carrinho", command: () => navigate("/cart") },
    ...(authenticated
      ? [
          { label: "Meus pedidos", command: () => navigate("/orders") },
          { label: "Meus endereços", command: () => navigate("/addresses") },
        ]
      : []),
  ];

  return (
    <header className="inova-header">
      <div className="inova-topbar">
        <img
          src="/assets/images/logo.png"
          alt="InovaTech"
          className="inova-logo"
          onClick={() => navigate("/")}
        />

        <form className="inova-search" onSubmit={handleSearch}>
          <InputText
            value={search}
            placeholder="Pesquisar"
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button type="submit" label="Buscar" />
        </form>

        <div className="inova-icons">
          {authenticated ? (
            <>
              <span className="inova-user">Olá, {authenticatedUser?.displayName}</span>
              <Button
                icon="pi pi-sign-out"
                className="p-button-text p-button-rounded"
                tooltip="Sair"
                tooltipOptions={{ position: "bottom" }}
                onClick={handleLogoutClick}
              />
            </>
          ) : (
            <Button
              icon="pi pi-user"
              className="p-button-text p-button-rounded"
              tooltip="Entrar"
              tooltipOptions={{ position: "bottom" }}
              onClick={() => navigate("/login")}
            />
          )}
          <Button
            icon="pi pi-shopping-cart"
            className="p-button-text p-button-rounded"
            badge={totalItems > 0 ? String(totalItems) : undefined}
            badgeClassName="p-badge-warning"
            tooltip="Carrinho"
            tooltipOptions={{ position: "bottom" }}
            onClick={() => navigate("/cart")}
          />
        </div>
      </div>

      <nav className="inova-nav">
        <Menubar model={items} />
      </nav>
    </header>
  );
};

export default TopMenu;
