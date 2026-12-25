import { useEffect } from 'react';

/** Without a name the page gets the site's own title. */
export function usePageTitle(siteTitle, name) {
  useEffect(() => {
    document.title = name ? `${name} | DrTein Learning` : siteTitle;
  }, [siteTitle, name]);
}
