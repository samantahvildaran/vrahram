import { useState } from "react";
import { PackageSearch } from "lucide-react";
import { assetUrl } from "@/api/client";
import { shimmer } from "@/components/ui/ui.styles";

type OptimizedImageProps = {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
};

export function OptimizedImage({
  src,
  alt,
  className = "",
  eager = false,
}: OptimizedImageProps) {
  const resolvedSrc = assetUrl(src);

  return (
    <ImageLoader
      key={resolvedSrc}
      src={resolvedSrc}
      alt={alt}
      className={className}
      eager={eager}
    />
  );
}

function ImageLoader({
  src,
  alt,
  className,
  eager,
}: Required<OptimizedImageProps>) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#F1E6D5]">
        <PackageSearch size={42} className="text-[#8A641B]" />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {!loaded && (
        <div className={`${shimmer} absolute inset-0 rounded-none`} />
      )}

      <img
        ref={(image) => {
          if (image?.complete && image.naturalWidth > 0) {
            setLoaded(true);
          }
        }}
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
