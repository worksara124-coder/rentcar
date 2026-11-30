import Image from "next/image";

/** Véhicule détouré posé sur le fond du site, avec une ombre douce au sol. */
export function CarCutout({ src, alt, sizes, priority = false, className = "" }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <span
        aria-hidden="true"
        className="absolute inset-x-[8%] bottom-[2%] h-[14%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.38),rgba(0,0,0,0.12)_55%,transparent)] blur-[6px]"
      />
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-contain object-bottom" />
    </div>
  );
}
