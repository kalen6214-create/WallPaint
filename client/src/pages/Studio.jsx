import { useRef, useState } from "react";
import api from "../api";

const colours = [
  { name: "Warm White", hex: "#F2E9D8" },
  { name: "Sky Blue", hex: "#91BDE0" },
  { name: "Sage Green", hex: "#A8B99A" },
  { name: "Terracotta", hex: "#C8795A" },
  { name: "Blush Pink", hex: "#E7AEB6" },
  { name: "Lavender", hex: "#B7A5D5" },
  { name: "Mustard", hex: "#D9B64C" },
  { name: "Charcoal", hex: "#55565A" },
  { name: "Mint", hex: "#A8D5C2" },
  { name: "Peach", hex: "#F0B99B" },
  { name: "Olive", hex: "#8D9662" },
  { name: "Navy", hex: "#344C6B" },
];

export default function Studio() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [colour, setColour] = useState(colours[0]);
  const [opacity, setOpacity] = useState(55);
  const [overlay, setOverlay] = useState({
    x: 12,
    y: 15,
    width: 76,
    height: 55,
  });
  const [title, setTitle] = useState("My room design");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const inputRef = useRef(null);

  const user = JSON.parse(
    localStorage.getItem("wallpaintUser") || "null"
  );

  function chooseFile(e) {
    const selected = e.target.files?.[0];

    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (selected.size > 8 * 1024 * 1024) {
      setMessage("Image must be smaller than 8 MB.");
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setMessage("");
  }

  function updateOverlay(key, value) {
    setOverlay((old) => ({
      ...old,
      [key]: Number(value),
    }));
  }

  // Create final painted image using Canvas
  async function createPaintedImage() {
    const image = new Image();

    image.src = preview;

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () =>
        reject(new Error("Could not load room image."));
    });

    const canvas = document.createElement("canvas");

    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Canvas is not supported.");
    }

    // Draw original room image
    ctx.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    // Apply selected wall colour permanently
    ctx.globalAlpha = opacity / 100;
    ctx.fillStyle = colour.hex;

    ctx.fillRect(
      (overlay.x / 100) * canvas.width,
      (overlay.y / 100) * canvas.height,
      (overlay.width / 100) * canvas.width,
      (overlay.height / 100) * canvas.height
    );

    ctx.globalAlpha = 1;

    // Convert painted canvas into PNG
    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/png");
    });

    if (!blob) {
      throw new Error("Could not create painted image.");
    }

    return blob;
  }

  async function save() {
    if (!file || !preview) {
      setMessage("First upload a room photo.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      // Step 1: Create painted image
      const paintedBlob = await createPaintedImage();

      // Step 2: Upload painted image instead of original
      const body = new FormData();

      body.append(
        "roomImage",
        paintedBlob,
        "painted-room.png"
      );

      const uploaded = await api.post("/upload", body, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Step 3: Save painted image URL in projects
      await api.post("/projects", {
        userId: user?.id || "guest",
        title,
        imageUrl: uploaded.data.imageUrl,
        color: colour.hex,
        overlay,
      });

      setMessage("Your painted design has been saved!");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          err.message ||
          "Could not save. Please check the backend."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container py-5">
      <div className="mb-4">
        <span className="eyebrow">COLOUR STUDIO</span>
        <h1 className="fw-bold mt-2">Design your wall</h1>
        <p className="text-secondary">
          Upload a room image, select a colour and adjust the preview area.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="studio-panel">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h5 className="fw-bold mb-0">Room preview</h5>

              <button
                className="btn btn-outline-primary btn-sm"
                onClick={() => inputRef.current?.click()}
              >
                ＋ Upload room photo
              </button>

              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={chooseFile}
              />
            </div>

            <div className="preview-stage">
              {preview ? (
                <>
                  <img
                    src={preview}
                    alt="Uploaded room"
                    className="room-photo"
                  />

                  <div
                    className="wall-overlay"
                    style={{
                      left: `${overlay.x}%`,
                      top: `${overlay.y}%`,
                      width: `${overlay.width}%`,
                      height: `${overlay.height}%`,
                      backgroundColor: colour.hex,
                      opacity: opacity / 100,
                    }}
                  />
                </>
              ) : (
                <div
                  className="upload-placeholder"
                  onClick={() => inputRef.current?.click()}
                >
                  <div className="upload-symbol">↑</div>
                  <h5 className="fw-bold">Upload room photo</h5>
                  <p className="text-secondary mb-0">
                    Click here or use the upload button above
                  </p>
                  <small className="text-secondary">
                    JPG, PNG or WEBP · Max 8 MB
                  </small>
                </div>
              )}
            </div>

            <div className="small text-secondary mt-2">
              Preview tip: this demo uses a movable rectangular colour overlay.
              Adjust its position and size to cover the wall.
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="studio-panel mb-4">
            <h5 className="fw-bold mb-3">Choose a colour</h5>

            <div className="colour-grid">
              {colours.map((c) => (
                <button
                  key={c.hex}
                  title={c.name}
                  aria-label={c.name}
                  onClick={() => setColour(c)}
                  className={`colour-swatch ${
                    colour.hex === c.hex ? "active" : ""
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            <div className="d-flex align-items-center gap-2 mt-3">
              <span
                className="colour-preview"
                style={{ backgroundColor: colour.hex }}
              />
              <div>
                <strong>{colour.name}</strong>
                <div className="small text-secondary">
                  {colour.hex}
                </div>
              </div>
            </div>

            <hr />

            <label className="form-label fw-semibold">
              Colour opacity: {opacity}%
            </label>

            <input
              className="form-range"
              type="range"
              min="10"
              max="90"
              value={opacity}
              onChange={(e) =>
                setOpacity(Number(e.target.value))
              }
            />
          </div>

          <div className="studio-panel">
            <h5 className="fw-bold mb-3">Adjust wall area</h5>

            {[
              ["Horizontal position", "x", 0, 80],
              ["Vertical position", "y", 0, 80],
              ["Width", "width", 10, 100],
              ["Height", "height", 10, 100],
            ].map(([label, key, min, max]) => (
              <div className="mb-3" key={key}>
                <div className="d-flex justify-content-between">
                  <label className="form-label">{label}</label>
                  <small>{overlay[key]}%</small>
                </div>

                <input
                  className="form-range"
                  type="range"
                  min={min}
                  max={max}
                  value={overlay[key]}
                  onChange={(e) =>
                    updateOverlay(key, e.target.value)
                  }
                />
              </div>
            ))}

            <label className="form-label fw-semibold">
              Project name
            </label>

            <input
              className="form-control mb-3"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <button
              className="btn btn-primary w-100"
              onClick={save}
              disabled={busy}
            >
              {busy ? "Saving..." : "Save my design"}
            </button>

            {message && (
              <div
                className={`alert ${
                  message.includes("saved")
                    ? "alert-success"
                    : "alert-info"
                } mt-3 mb-0 py-2`}
              >
                {message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}