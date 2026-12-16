// frontend/src/components/ui/brand-icons.tsx — Logos des plateformes (TikTok, YouTube, Instagram, GitHub) en SVG inline
/*
 * lucide-react ne fournit plus de logos de marques : on prend les tracés officiels du paquet
 * `simple-icons` (licence CC0), importés un par un pour que le reste du paquet ne soit pas embarqué.
 * Les icônes héritent de la couleur du texte (currentColor) : pas de couleurs de marque criardes.
 */
import { siGithub, siInstagram, siTiktok, siYoutube, type SimpleIcon } from "simple-icons";
import type { LinkPlatform } from "@/lib/links";

type IconProps = { className?: string; title?: string };

function BrandIcon({ icon, className, title }: IconProps & { icon: SimpleIcon }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={icon.path} />
    </svg>
  );
}

export const TiktokIcon = (props: IconProps) => <BrandIcon icon={siTiktok} {...props} />;
export const YoutubeIcon = (props: IconProps) => <BrandIcon icon={siYoutube} {...props} />;
export const InstagramIcon = (props: IconProps) => <BrandIcon icon={siInstagram} {...props} />;
export const GithubIcon = (props: IconProps) => <BrandIcon icon={siGithub} {...props} />;

const PLATFORM_ICONS: Record<LinkPlatform, SimpleIcon> = {
  tiktok: siTiktok,
  youtube: siYoutube,
  instagram: siInstagram,
};

/** Icône de la plateforme d'un lien (TikTok, YouTube, Instagram). */
export const PlatformIcon = ({ platform, ...props }: IconProps & { platform: LinkPlatform }) => (
  <BrandIcon icon={PLATFORM_ICONS[platform]} {...props} />
);
