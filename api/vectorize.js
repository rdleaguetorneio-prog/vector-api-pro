const { trace } = require("potrace");
const ImageTracer = require("imagetracerjs");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { image, mode = "bw", colors = 8, detail = "medium", smooth = false } = req.body;

    if (!image) {
      return res.status(400).json({ error: "No image provided" });
    }

    // Convert base64 -> buffer
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    if (mode === "bw") {
      // Preto & Branco com Potrace
      trace(buffer, { color: "black", optTolerance: detail === "high" ? 0.2 : detail === "medium" ? 0.4 : 0.8 }, (err, svg) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ svg });
      });
    } else {
      // Colorido com ImageTracerJS
      const imgdata = ImageTracer.getImgdata(buffer, "image/png");
      const svg = ImageTracer.imagedataToSVG(imgdata, {
        numberofcolors: colors,
        scale: 1,
        strokewidth: 1,
        lcpr: detail === "high" ? 0 : detail === "medium" ? 1 : 3,
        qlin: detail === "high" ? 0 : detail === "medium" ? 1 : 3,
        blur: smooth ? 2 : 0
      });
      return res.json({ svg });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
