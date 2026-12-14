import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function PageTheme() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.body.dataset.page = pathname.slice(1);
    return () => {
      delete document.body.dataset.page;
    };
  }, [pathname]);

  return null;
}