import "@/styles/globals.css";
import { UserProvider } from "../lib/UserContext";
import { useEffect } from "react";
import { ImageProvider } from "@/lib/ImageContext";

export default function App({ Component, pageProps }) {
  const {  ...restPageProps } = pageProps;

  useEffect(() => {
    if (document.requestStorageAccess) {
      document.requestStorageAccess().then(() => {
      }).catch((error) => {
        //console.error("Storage access denied:", error);
      });
    }
  }, []);


  return (

    <UserProvider>

      <Component {...restPageProps} />

    </UserProvider>
  );
}
