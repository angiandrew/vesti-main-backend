const image = document.getElementById("base")
window.addEventListener('message', e => {
  if (e.data["id"] === "cutoutAction") {
    switch (e.data["content"]["action"]) {
      case "showTop":
        image.style.maskImage = "url(placeholder-mask-top.png)"
        break;
      case "showBottom":
        image.style.maskImage = "url(placeholder-mask-bottom.png)"
        break;
    }
  }
});
