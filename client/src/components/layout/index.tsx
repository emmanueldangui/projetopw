import { Outlet } from "react-router-dom";
import TopMenu from "@/components/top-menu";
import { Footer } from "@/components/footer";

export function Layout() {
  return (
    <>
      <TopMenu />
      <main className="page-container">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
