import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const useScrollToLocation = () => {
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (location.pathname === "/") {
        const allProductsSection = document.getElementById("all-products");
        if (allProductsSection) {
          allProductsSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      } else if (location.pathname === "/shop") {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }
    };

    const timeoutId = setTimeout(handleScroll, 100);

    return () => clearTimeout(timeoutId);
  }, [location]);
};
