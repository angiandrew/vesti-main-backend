import Image from "next/image";
import logo from "../../public/logo.png";

const handlePickMeClick = () => {

  const message = {
    id: "finishedGeneration",
    content: {
      requsting: false
    },
  };

  window.parent.postMessage(message, "*");
};


export default function extensionActions() {
  return (
    <div className="" >
      <div className="all-[unset]">
        <Image
          onClick={handlePickMeClick}
          src={logo}
          alt="V"
          className="rounded-full h-[53px] w-[53px] absolute z-[100]"
        />
      </div>

    </div>
  );
}