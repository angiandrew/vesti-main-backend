import { useEffect, useState } from "react";
import { Wand2 } from "lucide-react";
import { getAuth } from "firebase/auth";
import { app } from "../../lib/firebase";
import { getFirestore } from "firebase/firestore";

const db = getFirestore(app);
const auth = getAuth(app);

export default function PickerMode() {
  const [imgdata, setImgData] = useState(null);
  const [productData, setProductData] = useState(null); // Fix: Use state instead of a local variable
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    const handleMessage = (event) => {
      const { id, content } = event.data;

      if (id && content && content.imageUrl) {
        setImgData(content.imageUrl);
        setProductData(content); // Fix: Store data in state


        // Send response to extension
        const response = {
          id: "responseFromFrontend",
          status: "success",
          message: "Image URL received successfully",
        };
        window.parent.postMessage(response, "*");
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  const handleextensionExpand = () => {
    setClicked(true);
    const message = { id: "selectOptions" };
    window.parent.postMessage(message, "*");
  };

  const handlePickMeClick = (category) => {

    const message = {
      id: "finishedGeneration",
      content: {
        message: "PickMe button was clicked",
        image: imgdata,
        productData, // Fix: This now correctly holds the updated state
        category,
        requsting : true
      },
    };

    window.parent.postMessage(message, "*");
    setClicked(false);
  };

  return (
    <div className="flex flex-row-reverse bg-white">
      {clicked ? (
        <div onMouseLeave={() => setClicked(false)} className="bg-zinc-900 text-white p-3 rounded-lg w-40 h-32">
          <h2 className="font-semibold text-xs mb-2">Select item category:</h2>
          <button
            onClick={() => {
              setSelectedCategory("Tops");
              handlePickMeClick("Tops");
            }}
            className="w-full bg-zinc-800 p-1 text-xs rounded-md hover:bg-gray-700 transition-colors duration-200"
          >
            Tops
          </button>
          <button
            onClick={() => {
              setSelectedCategory("Bottoms");
              handlePickMeClick("Bottoms");
            }}
            className="w-full bg-zinc-800 p-1 text-xs rounded-md hover:bg-gray-700 transition-colors duration-200 mt-1"
          >
            Bottoms
          </button>
          <button
            onClick={() => {
              setSelectedCategory("Full Body");
              handlePickMeClick("Full Body");
            }}
            className="w-full bg-zinc-800 p-1 text-xs rounded-md hover:bg-gray-700 transition-colors duration-200 mt-1"
          >
            Full Body
          </button>
        </div>
      ) : (
        <div
          className="w-24 h-7 bg-black/80 rounded-lg px-[6px] py-1 flex items-center justify-center gap-[2px]"
          onClick={handleextensionExpand}
        >
          <Wand2 className="size-4 stroke-white" />
          <h1 className="text-white text-xs">Try on</h1>
        </div>
      )}
    </div>
  );
}
