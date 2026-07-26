import { useRef, useState, useEffect } from 'react';
import { UploadCloud, X } from 'lucide-react';

/**
 * Single or multiple file upload with image preview.
 * `value` may be an existing image URL (string) to preview before any new file is chosen.
 */
const FileUpload = ({ label, multiple = false, accept = 'image/*', onChange, value, hint }) => {
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState(value ? [value] : []);

  useEffect(() => {
    if (value && !multiple) setPreviews([value]);
  }, [value, multiple]);

  const handleFiles = (fileList) => {
    const files = Array.from(fileList);
    if (!files.length) return;

    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(multiple ? urls : urls.slice(0, 1));
    onChange(multiple ? files : files[0]);
  };

  const clear = () => {
    setPreviews([]);
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="mb-4">
      {label && <label className="label">{label}</label>}

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary-200 bg-primary-50/40 px-4 py-6 text-center transition-colors hover:border-primary-300"
      >
        <UploadCloud className="h-6 w-6 text-primary-400" />
        <p className="text-sm text-ink-soft">
          <span className="font-semibold text-primary-600">Click to upload</span> or drag and drop
        </p>
        {hint && <p className="text-xs text-ink-faint">{hint}</p>}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {previews.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {previews.map((src, i) => (
            <div key={i} className="relative h-16 w-16 overflow-hidden rounded-xl border border-primary-100">
              <img src={src} alt="preview" className="h-full w-full object-cover" />
              {i === previews.length - 1 && (
                <button
                  type="button"
                  onClick={clear}
                  className="absolute right-0.5 top-0.5 rounded-full bg-ink/70 p-0.5 text-white"
                  aria-label="Remove file"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
