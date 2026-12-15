//Constantes de tamaño y cantidad máxima de archivos
//Esto es para que no se consuman todos los creditos de la API de Cloudinary 
// y para que no se suban archivos demasiado grandes al servidor
export const MAX_IMAGES = 8;
export const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
export const MAX_VIDEO_SIZE = 15 * 1024 * 1024;

//Formatos de imagenes permitidos
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

//Funcion para validar formato y tamaño de imagenes
export const validateImages = (files, maxImages = MAX_IMAGES) => {
  if (files.length > maxImages) {
    return `Se permiten hasta ${maxImages} imágenes.`;
  }
  if (
    files.some(
      (file) =>
        !ALLOWED_IMAGE_TYPES.includes(file.type) ||
        !/\.(jpe?g|png|webp)$/i.test(file.name),
    )
  ) {
    return 'Las imágenes deben estar en formato JPG, PNG o WebP.';
  }
  if (files.some((file) => file.size > MAX_IMAGE_SIZE)) {
    return 'Cada imagen debe pesar como máximo 2 MB.';
  }
  return '';
};

//Funcion para validar formato y tamaño de video
export const validateVideo = (file) => {
  if (!file) return '';
  if (file.type !== 'video/mp4' || !/\.mp4$/i.test(file.name)) {
    return 'El video debe estar en formato MP4.';
  }
  if (file.size > MAX_VIDEO_SIZE) {
    return 'El video debe pesar como máximo 15 MB.';
  }
  return '';
};
