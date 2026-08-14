import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import ScrollToTop from "../router/ScrollToTop.jsx";

function Main() {
  const location = useLocation();
  const hideFooterRoutes = ["/login", "/register"];
  const showFooter = !hideFooterRoutes.includes(location.pathname);

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  );
}

export default Main;