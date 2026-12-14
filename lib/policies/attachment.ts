// El server arma la key del objeto; una action solo acepta paths bajo el prefijo de su actor.
export const donorAttachmentPrefix = (donorId: string) => `donors/${donorId}/`;
export const guestAttachmentPrefix = (tokenId: string) => `guests/${tokenId}/`;
// Bucket `institutions`: la policy de Storage exige el id del usuario como primera carpeta.
export const institutionImagePrefix = (userId: string) => `${userId}/`;

export function isAttachmentOf(path: string, prefix: string) {
  return path.startsWith(prefix) && !path.slice(prefix.length).includes("/");
}
