import { useRef, useState, DragEvent, ChangeEvent } from "react";
import "./ImageUploader.css";

interface Props {
  onImageSelected: (file: File) => void;
  previewUrl: string | null;
}

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/heic"];

export default function ImageUploader({ onImageSelected, previewUrl }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function pickFile(file: File) {
    if (!ACCEPTED.includes(file.type)) {
      alert("Please upload a JPEG, PNG, WEBP, or HEIC image.");
      return;
    }
    onImageSelected(file);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) pickFile(file);
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) pickFile(file);
  }

  return (
    <div className="card uploader-card">
      <h2 className="uploader-title">Upload your test strip photo</h2>
      <p className="uploader-hint">
        Lay the strip on a white surface in good light. Capture all pads clearly.
      </p>

      <div
        className={`drop-zone ${dragging ? "drop-zone--active" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      >
        {previewUrl ? (
          <img src={previewUrl} alt="Preview" className="drop-preview" />
        ) : (
          <>
            <div className="drop-icon">📷</div>
            <p className="drop-label">Drag & drop or click to upload</p>
            <p className="drop-sub">JPEG · PNG · WEBP · HEIC — max 10 MB</p>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        style={{ display: "none" }}
        onChange={onInputChange}
      />

      {previewUrl && (
        <button
          className="btn btn-primary analyze-btn"
          onClick={() => {
            /* Already triggered by handleImageSelected in App; this is a no-op placeholder
               shown only while the image is staged but before loading kicks in. */
          }}
          disabled
        >
          Analyzing…
        </button>
      )}
    </div>
  );
}
