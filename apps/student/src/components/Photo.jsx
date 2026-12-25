import groupLarge from '../assets/photos/group-1280.webp';
import groupSmall from '../assets/photos/group-720.webp';
import phoneLarge from '../assets/photos/phone-1280.webp';
import phoneSmall from '../assets/photos/phone-720.webp';
import lungsLarge from '../assets/photos/lungs-1280.webp';
import lungsSmall from '../assets/photos/lungs-720.webp';
import { useI18n } from '@drtein/i18n';

/** AI-generated scenes, not real doctors. The footer says so; keep that line while these are in use. */
const PHOTOS = {
  group: { large: groupLarge, small: groupSmall, width: 1280, height: 720 },
  phone: { large: phoneLarge, small: phoneSmall, width: 1280, height: 853 },
  lungs: { large: lungsLarge, small: lungsSmall, width: 1280, height: 853 },
};

/** `sizes` is the width the photo is shown at, so phones download the small file. */
export default function Photo({ name, sizes, eager = false }) {
  const { t } = useI18n();
  const { large, small, width, height } = PHOTOS[name];
  return (
    <img
      className="photo"
      src={large}
      srcSet={`${small} 720w, ${large} 1280w`}
      sizes={sizes}
      width={width}
      height={height}
      alt={t(`photos.${name}`)}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
    />
  );
}
