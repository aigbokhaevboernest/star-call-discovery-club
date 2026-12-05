import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

/** Soft fade/slide when the route pathname changes. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [visible, setVisible] = useState(true);
  const [key, setKey] = useState(pathname);

  useEffect(() => {
    if (pathname === key) return;
    setVisible(false);
    const t = window.setTimeout(() => {
      setKey(pathname);
      setVisible(true);
    }, 120);
    return () => window.clearTimeout(t);
  }, [pathname, key]);

  return (
    <div
      key={key}
      className={`page-transition ${visible ? "page-transition-in" : "page-transition-out"}`}
    >
      {children}
    </div>
  );
}
