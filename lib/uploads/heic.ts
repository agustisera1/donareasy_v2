const HEIC_TYPES = ["image/heic", "image/heif"];
const HEIC_EXTENSION = /\.(heic|heif)$/i;

// En Windows el navegador suele entregar un HEIC con `type` vacío: se mira también la extensión.
export const isHeicFile = (file: File) => HEIC_TYPES.includes(file.type) || HEIC_EXTENSION.test(file.name);

// Los navegadores (salvo Safari) no muestran HEIC: se pasa a JPEG antes de previsualizar y subir.
export async function toUploadableImage(file: File): Promise<File> {
  if (!isHeicFile(file)) return file;
  const { heicTo } = await import("heic-to");
  const jpeg = await heicTo({ blob: file, type: "image/jpeg", quality: 0.8 });
  return new File([jpeg], file.name.replace(HEIC_EXTENSION, "") + ".jpg", { type: "image/jpeg" });
}
